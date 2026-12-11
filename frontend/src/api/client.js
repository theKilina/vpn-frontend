const BASE_URL = "/api/v1";

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    throw new Error(data?.error_text || "Что-то пошло не так");
  }

  return data;
};

export const api = {
  login: (email, password) =>
    request("/security/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (username, email, password) =>
    request("/security/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    }),
  me: () => request("/security/me"),

  getXrayClients: (userId) => request(`/xray/clients/by_user_id/${userId}`),
  getXrayLink: (clientId) => request(`/xray/clients/link/${clientId}`),
  deleteXrayClient: (clientId) =>
    request(`/xray/clients/${clientId}`, { method: "DELETE" }),

  getHysteriaClients: (userId) =>
    request(`/hysteria/clients/by_user_id/${userId}`),
  getHysteriaLink: (clientId) => request(`/hysteria/clients/link/${clientId}`),
  deleteHysteriaClient: (clientId) =>
    request(`/hysteria/clients/${clientId}`, { method: "DELETE" }),

  // XRay & Hysteria Aliases
  updateXrayAlias: (clientId, newAlias) =>
    request(`/xray/clients/${clientId}/alias`, {
      method: "PATCH",
      body: JSON.stringify({ new_alias: newAlias }),
    }),
  updateHysteriaAlias: (clientId, newAlias) =>
    request(`/hysteria/clients/${clientId}/alias`, {
      method: "PATCH",
      body: JSON.stringify({ new_alias: newAlias }),
    }),

  // Users (Admin)
  getUserById: (userId) => request(`/security/users/${userId}`),
  setRoleForUser: (userId, roleId) =>
    request(`/security/users/${userId}/set_role/${roleId}`, { method: "POST" }),
  createInvite: (inviteWord, vpnType) =>
    request("/invite/new", {
      method: "POST",
      body: JSON.stringify({ invite_word: inviteWord, vpn_type: vpnType }),
    }),
  activateInvite: (inviteWord, alias) =>
    request("/invite/activate", {
      method: "POST",
      body: JSON.stringify({ invite_word: inviteWord, alias }),
    }),
};
