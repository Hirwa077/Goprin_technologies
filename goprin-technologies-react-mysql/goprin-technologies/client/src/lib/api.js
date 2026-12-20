// Thin fetch wrapper for the Express API. Cookies carry the admin session; the custom header
// is required by the server on every state-changing request (CSRF protection).
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Requested-With": "goprin" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Please try again.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(data?.error ?? "Something went wrong. Please try again.", res.status);
  return data;
}

/* ---- public ---- */
export const readSite = () => request("/site");
export const sendInquiry = (inquiry) => request("/inquiries", { method: "POST", body: inquiry });

/* ---- admin session ---- */
export const me = () => request("/auth/me");
export const login = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } });
export const logout = () => request("/auth/logout", { method: "POST" });

/* ---- admin content ---- */
export const admin = {
  content: () => request("/admin/content"),
  createProject: (v) => request("/admin/projects", { method: "POST", body: v }),
  updateProject: (id, v) => request(`/admin/projects/${id}`, { method: "PUT", body: v }),
  setPublished: (id, published) =>
    request(`/admin/projects/${id}/published`, { method: "PATCH", body: { published } }),
  deleteProject: (id) => request(`/admin/projects/${id}`, { method: "DELETE" }),
  createService: (v) => request("/admin/services", { method: "POST", body: v }),
  updateService: (id, v) => request(`/admin/services/${id}`, { method: "PUT", body: v }),
  setInquiryStatus: (id, status) =>
    request(`/admin/inquiries/${id}`, { method: "PATCH", body: { status } }),
  updateCompany: (v) => request("/admin/company", { method: "PUT", body: v }),
};
