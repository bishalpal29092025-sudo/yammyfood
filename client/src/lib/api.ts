import axios from "axios";

let getAuthToken: (() => Promise<string | null>) | null = null;

export function setAuthTokenGetter(
    getter: (() => Promise<string | null>) | null,
  ) {
    getAuthToken = getter;
  }

  export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001",
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
  });

  api.interceptors.request.use(
    async (config) => {
      if (getAuthToken) {
        const token = await getAuthToken();
  
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
  
      return config;
    },
    (error) => Promise.reject(error),
  );

  
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        console.error(
          "API Error:",
          error.response.status,
          error.response.data,
        );
      } else if (error.request) {
        console.error("API Error: No response received from server.");
      } else {
        console.error("API Error:", error.message);
      }
  
      return Promise.reject(error);
    },
  );