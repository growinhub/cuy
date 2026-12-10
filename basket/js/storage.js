export const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem("cistella:" + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("cistella:" + key, JSON.stringify(value));
    } catch {}
  },
};
const formatter = new Intl.NumberFormat("es-ES");
export const number = (n) => formatter.format(n);
