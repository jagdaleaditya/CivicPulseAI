import { categories } from "./api";
const key = "civic-demo-v1";
const examples = [
  [
    "Water leaking onto the footpath",
    "Near the main gate, BMCC Road",
    "A cracked pipe is leaking across the footpath, making the pavement slippery.",
    "water_leakage",
    "High",
    "Pending",
  ],
  [
    "Deep pothole by the bus stop",
    "Bajirao Road, Shaniwar Peth",
    "A large pothole in the left lane is forcing cyclists into traffic near the bus stop.",
    "road_damage",
    "High",
    "In Progress",
  ],
  [
    "Streetlight out near the fort",
    "Shaniwar Wada, Pune",
    "The streetlight at the entrance has been out for three nights.",
    "street_light",
    "Medium",
    "Resolved",
  ],
  [
    "Overflowing bins outside the market",
    "Mandai, Pune",
    "Waste has piled up beside two full bins at the market entrance.",
    "garbage",
    "Medium",
    "Pending",
  ],
  [
    "Blocked drain at the crossing",
    "FC Road, Deccan",
    "Leaves have clogged the drain next to the crossing and rainwater is collecting.",
    "drainage",
    "Medium",
    "In Progress",
  ],
  [
    "Damaged bench in the park",
    "Kamala Nehru Park, Pune",
    "Two planks are loose on the bench near the playground.",
    "public_property",
    "Low",
    "Resolved",
  ],
];
export function getDemo() {
  const stored = sessionStorage.getItem(key);
  if (stored) return JSON.parse(stored);
  const rows = examples.map(
    ([title, location, description, category, priority, status], i) => ({
      id: 1025 - i,
      title,
      description,
      location,
      category,
      priority,
      status,
      summary: description,
      department: categories[category] + " Department",
      created_at: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
      citizen:
        i < 3 ? "Aarav Patil" : ["Anaya S.", "Kabir M.", "Isha R."][i - 3],
      mine: i < 3,
    }),
  );
  sessionStorage.setItem(key, JSON.stringify(rows));
  return rows;
}
export function resetDemo() {
  sessionStorage.removeItem(key);
}
export function reviewDemo(draft) {
  const rules = {
    street_light: /street ?light|lamp/i,
    drainage: /drain|sewer|flood|manhole/i,
    electricity: /electric|wire|transformer/i,
    garbage: /garbage|trash|waste|litter|bin\b/i,
    traffic: /signal|traffic light|parking/i,
    water_leakage: /water|pipe|leak/i,
    road_damage: /road|pothole|pavement|footpath|sidewalk/i,
    sanitation: /toilet|sanitation/i,
    public_property: /park|bench|playground/i,
  };
  const text = draft.title + " " + draft.description;
  const category =
    Object.keys(rules).find((k) => rules[k].test(text)) || "other";
  const priority =
    /danger|injur|exposed|accident|burst|flood|sparking|deep|open manhole/i.test(
      text,
    )
      ? "High"
      : /minor|cosmetic/i.test(text)
        ? "Low"
        : "Medium";
  const duplicate = getDemo().some(
    (r) =>
      r.id !== draft.id &&
      r.status !== "Resolved" &&
      r.location.toLowerCase() === draft.location.toLowerCase() &&
      r.description.toLowerCase() === draft.description.toLowerCase(),
  );
  return {
    data: {
      category,
      priority,
      summary: draft.description.split(/\s+/).slice(0, 20).join(" "),
      department: categories[category] + " Department",
      source: "rules",
    },
    duplicate,
  };
}
async function encodePhoto(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.75);
}
export async function saveDemo(data, id, file) {
  const rows = getDemo();
  const existing = rows.find((r) => r.id === id);
  if (existing && data) Object.assign(existing, data);
  else if (data) {
    id = Math.max(1025, ...rows.map((r) => r.id)) + 1;
    rows.unshift({
      ...data,
      id,
      created_at: new Date().toISOString(),
      citizen: "Aarav Patil",
      mine: true,
      status: "Pending",
    });
  }
  if (file) rows.find((r) => r.id === id).image = await encodePhoto(file);
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify(data ? rows : rows.filter((r) => r.id !== id)),
    );
  } catch {
    throw Error(
      "This demo tab is full. Try a smaller photo or reset the demo.",
    );
  }
  return id;
}
