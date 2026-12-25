import axios from "axios";
export const base = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
).replace(/\/$/, "");
export const tokenKey = (admin) => (admin ? "adminToken" : "token");
export const profileKey = (admin) => (admin ? "admin" : "user");
export function logout(admin) {
  localStorage.removeItem(tokenKey(admin));
  localStorage.removeItem(profileKey(admin));
}
export async function api(path, method = "get", data, admin = false) {
  const token = localStorage.getItem(tokenKey(admin));
  try {
    const response = await axios({
      url: base + "/api" + path,
      method,
      data,
      // Free web services can take a minute to wake up.
      timeout: 90000,
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
    if (!response.data?.success)
      throw Error("CivicPulse API is unavailable. Please try again later.");
    return response.data;
  } catch (error) {
    if (
      token &&
      [401, 403].includes(error.response?.status) &&
      !path.endsWith("/login")
    ) {
      logout(admin);
      window.location.assign(admin ? "/admin/login" : "/login");
    }
    throw Error(
      error.response?.data?.message ||
        (!error.isAxiosError
          ? error.message
          : "Couldn’t reach CivicPulse. Check your connection and try again."),
      { cause: error },
    );
  }
}
export const categories = {
  road_damage: "Road Maintenance",
  water_leakage: "Water Supply",
  garbage: "Sanitation",
  street_light: "Electricity",
  drainage: "Drainage",
  electricity: "Electricity",
  traffic: "Traffic",
  public_property: "Municipal Engineering",
  sanitation: "Sanitation",
  other: "Public Works",
};
export const statuses = ["Pending", "In Progress", "Resolved"];
export const priorities = ["High", "Medium", "Low"];
export const label = (key) =>
  (key || "other").replaceAll("_", " ").replace(/^./, (s) => s.toUpperCase());
export const date = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
