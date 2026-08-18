import axios from "axios";

function resolveBaseURL() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  if (typeof window !== "undefined") {
    return `http://${window.location.hostname}:4000`;
  }

  return "http://localhost:4000";
}

const axiosInstance = axios.create({
  baseURL: resolveBaseURL(),

  headers: {
    "Content-Type":
      "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem(
            "token",
          )
        : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
);

axiosInstance.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401
    ) {
      // An expired or invalid session is an expected, recoverable
      // situation — not a crash. console.error here used to trip
      // Next.js's dev-mode error overlay, which takes over the
      // whole screen and makes it look like the entire page (every
      // list, every dropdown) has broken, when really it's just
      // this one overlay sitting on top of a perfectly fine page.
      console.warn(
        "Session expired or invalid — redirecting to login.",
      );

      if (typeof window !== "undefined") {
        localStorage.removeItem(
          "token",
        );

        if (
          !window.location.pathname.startsWith(
            "/login",
          )
        ) {
          window.location.href =
            "/login";
        }
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;