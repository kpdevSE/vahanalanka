import { authMe, authLogout } from "./api";

let currentUser = null;
const listeners = new Set();

export function getUser() {
  return currentUser;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setUser(user) {
  currentUser = user;
  listeners.forEach((fn) => fn(currentUser));
}

export async function refreshMe() {
  try {
    const me = await authMe();
    setUser(me);
    return me;
  } catch {
    setUser(null);
    return null;
  }
}

export async function doLogout() {
  try {
    await authLogout();
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    // Clear user data regardless of API call success
    setUser(null);
    // Clear any stored tokens or session data
    localStorage.removeItem("auth_token");
    sessionStorage.clear();
  }
}
