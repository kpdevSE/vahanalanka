const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function apiRequest(path, options = {}) {
  const url = `${baseUrl}${path}`;
  console.log(`Making API request to: ${url}`);

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
    console.log(`API response status: ${res.status} for ${url}`);

    if (!res.ok) {
      let message = `Request failed with ${res.status}`;
      try {
        const data = await res.json();
        message = data?.message || message;
      } catch {
        /* ignore */
      }
      throw new Error(message);
    }

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await res.json();
      console.log(`API response data for ${url}:`, data);
      return data;
    }
    return res.text();
  } catch (error) {
    console.error(`API request failed for ${url}:`, error);
    throw error;
  }
}

export function getVehicles(query) {
  const search = query ? `?q=${encodeURIComponent(query)}` : "";
  return apiRequest(`/api/vehicles${search}`);
}

export function getVehicle(id) {
  return apiRequest(`/api/vehicles/${id}`);
}

export function createVehicle(payload) {
  return apiRequest(`/api/vehicles`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateVehicle(id, payload) {
  return apiRequest(`/api/vehicles/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteVehicle(id) {
  return apiRequest(`/api/vehicles/${id}`, { method: "DELETE" });
}

export function authRegister(payload) {
  return apiRequest(`/api/auth/register`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function authLogin(payload) {
  return apiRequest(`/api/auth/login`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function authMe() {
  return apiRequest(`/api/auth/me`);
}

export function updateProfile(payload) {
  return apiRequest(`/api/auth/profile`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function authLogout() {
  return apiRequest(`/api/auth/logout`, { method: "POST" });
}

export function getChats() {
  return apiRequest(`/api/chat`);
}

export function getChatMessages(chatId) {
  return apiRequest(`/api/chat/${chatId}`);
}

export function createOrGetChat(vehicleId, otherUserId) {
  return apiRequest(`/api/chat/create`, {
    method: "POST",
    body: JSON.stringify({ vehicleId, otherUserId }),
  });
}

export function sendMessage(chatId, content) {
  return apiRequest(`/api/chat/message`, {
    method: "POST",
    body: JSON.stringify({ chatId, content }),
  });
}

export function markChatAsRead(chatId) {
  return apiRequest(`/api/chat/${chatId}/read`, { method: "PUT" });
}
