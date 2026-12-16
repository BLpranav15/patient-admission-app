const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function flatten(data) {
  const out = {};
  Object.entries(data || {}).forEach(([key, value]) => {
    out[key] = Array.isArray(value) ? value[0] : String(value);
  });
  return out;
}

async function request(path, options = {}) {
  const init = { ...options };
  if (options.body) init.headers = { "Content-Type": "application/json" };

  let res;
  try {
    res = await fetch(`${BASE}${path}`, init);
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (data && typeof data.detail === "string") throw new ApiError(data.detail, res.status);
    if (res.status === 400 && data) {
      throw new ApiError("Please fix the highlighted fields.", 400, flatten(data));
    }
    throw new ApiError("Something went wrong on the server. Please try again.", res.status);
  }
  return data;
}

export const api = {
  getOptions: () => request("/options/"),
  listPatients: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    const qs = query.toString();
    return request(`/patients/${qs ? `?${qs}` : ""}`);
  },
  createPatient: (body) => request("/patients/", { method: "POST", body: JSON.stringify(body) }),
  updatePatient: (id, body) =>
    request(`/patients/${id}/`, { method: "PUT", body: JSON.stringify(body) }),
  deletePatient: (id) => request(`/patients/${id}/`, { method: "DELETE" }),
  dischargePatient: (id) => request(`/patients/${id}/discharge/`, { method: "PATCH" }),
};
