const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const bcrypt = require("bcrypt");
process.env.NODE_ENV = "test";
process.env.CIVIC_LOCAL = "1";
process.env.GROQ_API_KEY = "";
process.env.JWT_SECRET = randomUUID();
// Never run write tests against a configured Supabase project.
if (process.env.CIVIC_TEST_DATABASE_URL) {
  const uri = new URL(process.env.CIVIC_TEST_DATABASE_URL);
  assert.ok(
    ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) &&
      uri.pathname === "/civic_test" &&
      !uri.search,
  );
  process.env.CIVIC_LOCAL = "0";
  process.env.DATABASE_URL = uri.href;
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
  const upper = { ...user, email: user.email.toUpperCase() };
  await call("/auth/register", "POST", upper, null, 409);
  const { token } = await call("/auth/login", "POST", upper);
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
          "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAFElEQVQImWP4v5Th/1IGEP6/lAEAMfoGke+6TYoAAAAASUVORK5CYII=",
          "base64",
        ),
      ],
      { type: "image/png" },
    ),
    "photo.png",
  );
  const saved = await call("/complaints", "POST", form, token, 201);
  const path = "/complaints/" + saved.complaintId;
  const dashboard = await call("/dashboard", "GET", null, token);
  assert.deepEqual(dashboard.stats, {
    total: 1,
    pending: 1,
    inProgress: 0,
    resolved: 0,
  });
  assert.equal(dashboard.recentComplaints[0].id, saved.complaintId);
  const mine = await call("/complaints/my", "GET", null, token);
  assert.equal(mine.count, 1);
  assert.deepEqual(saved.aiAnalysis, review.data);
  assert.ok((await call(path, "GET", null, token)).complaint.image);
  const image = await fetch(
    "http://127.0.0.1:" + server.address().port + "/api" + path + "/image",
    { headers: { Authorization: "Bearer " + token } },
  );
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/webp");
  assert.equal(
    Buffer.from(await image.arrayBuffer()).toString("ascii", 8, 12),
    "WEBP",
  );
  assert.equal("image_bytes" in mine.complaints[0], false);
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
  await db.query(
    "INSERT INTO civicpulse.admins (name,email,password) VALUES ($1,$2,$3)",
    ["Admin", admin.email, await bcrypt.hash(admin.password, 5)],
  );
  const auth = await call("/admin/login", "POST", admin);
  await call("/dashboard", "GET", null, auth.token, 403);
  const overview = await call("/admin/dashboard", "GET", null, auth.token);
  assert.equal(typeof overview.totalUsers, "number");
  assert.ok(overview.pendingComplaints >= 1);
  const filtered = await call(
    "/admin/complaints?search=UPDATED&category=road_damage&priority=High&status=Pending",
    "GET",
    null,
    auth.token,
  );
  assert.ok(filtered.complaints.some((c) => c.id === saved.complaintId));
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

test("built-in classifier routes service issues without a provider and abstains on unknown text", async () => {
  for (const [title, category] of [
    ["Asphalt needs resurfacing", "road_damage"],
    ["Stagnant water breeding mosquitoes", "sanitation"],
    ["Power outage after transformer sparks", "electricity"],
    ["Traffic light stuck red", "traffic"],
    ["Missed collection of plastic waste", "garbage"],
    ["Sewage flooding the street", "drainage"],
  ]) {
    const data = await analyzeComplaint({
      title,
      description: "Please inspect this area.",
    });
    assert.equal(data.source, "local", title);
    assert.equal(data.category, category, title);
  }
  assert.equal(
    (
      await analyzeComplaint({
        title: "Uncertain",
        description: "Please inspect this area.",
      })
    ).source,
    "rules",
  );
});
