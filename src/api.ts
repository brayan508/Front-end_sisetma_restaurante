const apiConfigurada = import.meta.env.VITE_API_URL?.trim();
const apiLocal = `${window.location.protocol}//${window.location.hostname || "localhost"}:3000`;
const origemApi = (apiConfigurada || apiLocal).replace(/\/+$/, "");

export const API = origemApi.endsWith("/api") ? origemApi : `${origemApi}/api`;
//dadadas
