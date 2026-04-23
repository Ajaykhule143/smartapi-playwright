import dotenv from "dotenv";
dotenv.config();

/**
 * Central configuration file for SmartAPI Framework.
 * All environment-specific values are resolved here so test files
 * never import dotenv directly.
 */
const config = {
  /* ── Base URL ──────────────────────────────────────────────────────────── */
  baseURL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",

  /* ── Auth Credentials ──────────────────────────────────────────────────── */
  auth: {
    username: process.env.AUTH_USERNAME || "admin",
    password: process.env.AUTH_PASSWORD || "password123",
  },

  /* ── Endpoints ─────────────────────────────────────────────────────────── */
  endpoints: {
    auth:         "/auth",
    booking:      "/booking",
    bookingById:  (id) => `/booking/${id}`,
    healthCheck:  "/ping",
  },

  /* ── Timeouts (ms) ─────────────────────────────────────────────────────── */
  timeouts: {
    request:  15_000,
    response: 10_000,
  },

  /* ── Test Environment ──────────────────────────────────────────────────── */
  environment: process.env.TEST_ENV || "staging",

  /* ── Retry Config ──────────────────────────────────────────────────────── */
  retries: {
    maxRetries: process.env.CI ? 2 : 1,
    retryDelay: 1_000,
  },

  /* ── Headers ───────────────────────────────────────────────────────────── */
  headers: {
    contentType: "application/json",
    accept:      "application/json",
  },
};

export default config;
