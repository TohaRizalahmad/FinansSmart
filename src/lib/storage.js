// Semua data disimpan di localStorage browser (tanpa server).
const USERS = "fs_users";
const SESSION = "fs_session";
const THEME = "fs_theme";
const dataKey = (email) => `fs_data_${email.toLowerCase()}`;

const read = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const loadUsers = () => read(USERS, []);
export const saveUsers = (u) => write(USERS, u);
export const findUser = (email) => loadUsers().find((u) => u.email === email.toLowerCase());

export const getSession = () => read(SESSION, null);
export const setSession = (email) => write(SESSION, email);
export const clearSession = () => localStorage.removeItem(SESSION);

export const loadData = (email) => read(dataKey(email), null);
export const saveData = (email, data) => write(dataKey(email), data);
export const removeData = (email) => localStorage.removeItem(dataKey(email));

export const loadTheme = () => read(THEME, null);
export const saveTheme = (t) => write(THEME, t);

export async function hashPassword(pass) {
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("finanssmart:" + pass));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return btoa(unescape(encodeURIComponent(pass)));
}
