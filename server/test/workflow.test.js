const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const bcrypt = require("bcrypt");
process.env.NODE_ENV = "test";
process.env.CIVIC_LOCAL = "1";
process.env.GROQ_API_KEY = "";
process.env.JWT_SECRET = randomUUID();
// Opt in only for an isolated test database provisioned with schema.sql.
if (process.env.CIVIC_TEST_SOCKET) {
  Object.assign(process.env, {
    CIVIC_LOCAL: "0",
    DB_SOCKET: process.env.CIVIC_TEST_SOCKET,
    DB_USER: "root",
    DB_NAME: "civic_test",
    DATABASE_URL: "",
    DB_PASSWORD: "",
  });
}
const app = require("../server");
const db = require("../config/db");
const { analyzeComplaint } = require("../services/aiAnalysisService");
const draft = {
  title: "Pothole at crossing",
  description: "Deep pothole by the main crossing has caused an accident.",
  location: "Park Road " + randomUUID(),
};

test("Groq output is constrained and receives only the title and description", async () => {
  const data = await analyzeComplaint(draft, async (_, input) => {
    assert.deepEqual(Object.keys(input), ["title", "description"]);
    return {
      summary: "Pothole caused an accident.",
      category: "road_damage",
      priority: "High",
      department: "Invalid",
    };
  });
  assert.equal(data.source, "groq");
  assert.equal(data.department, "Road Maintenance Department");
});
test("invalid model responses fall back to local rules", async () => {
  for (const result of [
    {},
    null,
    { category: "invalid", summary: "Road", priority: "High" },
  ]) {
    const data = await analyzeComplaint(draft, async () => result);
    assert.equal(data.source, "rules");
    assert.equal(data.priority, "High");
  }
});
test("Citizen review, duplicate handling, isolation and admin resolution", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    server.close();
    await db.end?.();
  });
  async function call(route, method = "GET", body, token, status = 200) {
    const form = body instanceof FormData;
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api" + route,
      {
        method,
        headers: {
          ...(!form && { "Content-Type": "application/json" }),
          ...(token && { Authorization: "Bearer " + token }),
        },
        body: form ? body : body ? JSON.stringify(body) : undefined,
      },
    );
    const result = await res.json();
    assert.equal(res.status, status, route + " " + JSON.stringify(result));
    return result;
  }
  await call("/health");
  const user = {
    email: randomUUID() + "@example.org",
    password: randomUUID(),
    name: "Test citizen",
    role: "admin",
  };
  const account = await call("/auth/register", "POST", user, null, 201);
  assert.equal(account.user.role, "citizen");
  const { token } = await call("/auth/login", "POST", user);
  await call("/admin/dashboard", "GET", null, token, 403);
  await call("/ai/categorize", "POST", draft, null, 401);
  const review = await call("/ai/categorize", "POST", draft, token);
  assert.equal(review.duplicate, false);
  await call(
    "/complaints",
    "POST",
    { ...draft, title: "Different title", review: review.review },
    token,
    409,
  );
  const form = new FormData();
  for (const [k, v] of Object.entries({ ...draft, review: review.review }))
    form.append(k, v);
  form.append(
    "image",
    new Blob(
      [
        Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
          "base64",
        ),
      ],
      { type: "image/png" },
    ),
    "photo.png",
  );
  const saved = await call("/complaints", "POST", form, token, 201);
  const path = "/complaints/" + saved.complaintId;
  assert.deepEqual(saved.aiAnalysis, review.data);
  assert.ok((await call(path, "GET", null, token)).complaint.image);
  const image = await fetch(
    "http://127.0.0.1:" + server.address().port + "/api" + path + "/image",
    { headers: { Authorization: "Bearer " + token } },
  );
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/png");
  await call("/complaints", "POST", draft, token, 409);
  assert.equal(
    (
      await call(
        "/ai/categorize",
        "POST",
        { ...draft, location: "Another street" },
        token,
      )
    ).duplicate,
    false,
  );
  const other = await call(
    "/auth/register",
    "POST",
    { ...user, email: randomUUID() + "@example.org" },
    null,
    201,
  );
  await call(path, "GET", null, other.token, 404);
  const denied = await fetch(
    "http://127.0.0.1:" + server.address().port + "/api" + path + "/image",
    { headers: { Authorization: "Bearer " + other.token } },
  );
  assert.equal(denied.status, 404);
  await denied.text();
  await call(path, "PUT", { ...draft, title: "Updated title" }, token);
  const admin = {
    email: randomUUID() + "@example.org",
    password: randomUUID(),
  };
  await db.query("INSERT INTO admins (name,email,password) VALUES (?,?,?)", [
    "Admin",
    admin.email,
    await bcrypt.hash(admin.password, 5),
  ]);
  const auth = await call("/admin/login", "POST", admin);
  await call("/dashboard", "GET", null, auth.token, 403);
  await call("/admin/dashboard", "GET", null, auth.token);
  await call("/admin/complaints", "GET", null, auth.token);
  await call(
    "/admin" + path,
    "PUT",
    { status: "Resolved", priority: "Low", category: "traffic" },
    auth.token,
  );
  const updated = (await call(path, "GET", null, token)).complaint;
  assert.equal(updated.status, "Resolved");
  assert.equal(updated.department, "Traffic Department");
  await call(path, "PUT", draft, token, 409);
  await call(path, "DELETE", null, token);
});
