import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token before every request
api.interceptors.request.use(
  (config) => {
    const savedUser = localStorage.getItem("quickbiteUser");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      if (parsedUser?.token) {
        config.headers.Authorization = `Bearer ${parsedUser.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auto-logout only if the JWT token is expired/invalid (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem("quickbiteUser")
    ) {
      localStorage.removeItem("quickbiteUser");
      window.location.replace("/login");
    }
    return Promise.reject(error);
  }
);

export default api;