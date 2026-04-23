// @ts-check
import { defineConfig } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

/**
 * SmartAPI – Playwright JS API Automation Framework
 * playwright.config.js
 *
 * Features:
 *  - Parallel execution with configurable workers
 *  - Allure + HTML dual reporters
 *  - Retry logic for flaky environments
 *  - Multiple named projects (smoke / regression / full-suite)
 *  - Global setup for token acquisition
 */
export default defineConfig({
  /* Root test directory */
  testDir: "./tests",

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry failed tests – 2 on CI, 1 locally */
  retries: process.env.CI ? 2 : 1,

  /* Workers: 4 parallel threads by default, 1 on CI to avoid rate-limits */
  workers: process.env.CI ? 2 : 4,

  /* Global timeout per test */
  timeout: 30_000,

  /* Expect timeout for assertions */
  expect: {
    timeout: 10_000,
  },

  /* Reporter configuration */
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    [
      "allure-playwright",
      {
        detail: true,
        outputFolder: "allure-results",
        suiteTitle: true,
        categories: [
          {
            name: "Authentication Failures",
            messageRegex: ".*401.*|.*403.*|.*Unauthorized.*",
          },
          {
            name: "Schema Validation Failures",
            messageRegex: ".*schema.*|.*validation.*",
            matchedStatuses: ["failed"],
          },
          {
            name: "Network / Timeout Issues",
            messageRegex: ".*timeout.*|.*ECONNREFUSED.*",
          },
        ],
        environmentInfo: {
          BASE_URL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",
          ENVIRONMENT: process.env.TEST_ENV || "staging",
          NODE_VERSION: process.version,
          FRAMEWORK: "Playwright JS",
          REPORTER: "Allure",
        },
      },
    ],
  ],

  /* Shared settings for all the projects below */
  use: {
    /* Base URL for all API requests */
    baseURL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",

    /* Capture extra artifacts on failure */
    trace: "on-first-retry",

    /* Extra HTTP headers sent with every request */
    extraHTTPHeaders: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },

    /* Ignore HTTPS errors in dev/staging environments */
    ignoreHTTPSErrors: true,
  },

  /* Named test projects ---------------------------------------------------- */
  projects: [
    /* ── 1. Smoke Suite ─────────────────────────────────────────────────── */
    {
      name: "smoke",
      grep: /@smoke/,
      use: {
        baseURL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",
      },
    },

    /* ── 2. Regression Suite ─────────────────────────────────────────────── */
    {
      name: "regression",
      grep: /@regression/,
      use: {
        baseURL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",
      },
    },

    /* ── 3. Full Suite (default) ─────────────────────────────────────────── */
    {
      name: "full-suite",
      use: {
        baseURL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",
      },
    },
  ],

  /* Output folder for test artefacts */
  outputDir: "test-results",
});
