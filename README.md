<div align="center">

<h1>⚡ SmartAPI</h1>
<h3>Professional API Automation Framework</h3>
<p><em>Playwright JS · REST API · Token Auth · Schema Validation · Allure · HTML Reports</em></p>

[![Playwright](https://img.shields.io/badge/Playwright-1.48-45ba4b?logo=playwright&logoColor=white)](https://playwright.dev)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![AJV](https://img.shields.io/badge/AJV-Schema%20Validation-ff6600)](https://ajv.js.org)
[![Allure](https://img.shields.io/badge/Allure-Reports-orange?logo=allure)](https://allurereport.org)
[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=github-actions&logoColor=white)](https://github.com/features/actions)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

</div>

---

## 📌 Overview

**SmartAPI** is a production-grade, end-to-end API automation framework built with **Playwright JS**.  
It covers the full testing pyramid for REST APIs — from schema contracts to multi-user concurrent flows — and ships with **dual reporting** (Allure + Playwright HTML) and a fully automated **GitHub Actions CI pipeline**.

> **Target API:** [Restful-Booker](https://restful-booker.herokuapp.com) — a realistic hotel booking API  
> with token-based authentication, full CRUD, and filtering.

---

## 🏗️ Architecture

```
smartapi-playwright/
│
├── .github/
│   └── workflows/
│       └── playwright.yml          # CI pipeline (GitHub Actions)
│
├── config/
│   └── config.js                   # Central config (URLs, endpoints, timeouts)
│
├── fixtures/
│   └── testData.js                 # Static test fixtures & constants
│
├── helpers/
│   └── bookingHelper.js            # High-level reusable booking operations
│
├── schemas/
│   ├── authSchema.js               # JSON schemas for auth endpoints
│   └── bookingSchema.js            # JSON schemas for booking endpoints
│
├── tests/
│   ├── auth/
│   │   └── auth.spec.js            # Token auth (positive + negative)
│   ├── bookings/
│   │   ├── create-booking.spec.js  # POST /booking
│   │   ├── get-booking.spec.js     # GET /booking & GET /booking/:id
│   │   ├── update-booking.spec.js  # PUT & PATCH /booking/:id
│   │   └── delete-booking.spec.js  # DELETE /booking/:id
│   ├── health/
│   │   └── health.spec.js          # GET /ping (smoke probe)
│   └── users/
│       └── user-flow.spec.js       # End-to-end lifecycle flows
│
├── utils/
│   ├── apiClient.js                # Base HTTP client (GET/POST/PUT/PATCH/DELETE)
│   ├── responseHelper.js           # Assertion helpers for status, headers, body
│   ├── schemaValidator.js          # AJV wrapper with readable error messages
│   ├── testDataGenerator.js        # Faker-powered dynamic test data
│   └── tokenManager.js             # Token acquisition & in-memory caching
│
├── .env.example                    # Environment variable template
├── .gitignore
├── package.json
├── playwright.config.js            # Parallel execution, reporters, projects
└── README.md
```

---

## ✨ Key Features

| Feature | Details |
|---|---|
| 🔐 **Token-Based Auth** | Auto-acquires & caches token per worker via `TokenManager` |
| 📐 **Schema Validation** | AJV v8 validates every response body against JSON-Schema contracts |
| 🎲 **Dynamic Test Data** | `@faker-js/faker` generates unique data per run — no test pollution |
| ⚡ **Parallel Execution** | `fullyParallel: true` with up to 4 configurable workers |
| 🔁 **Smart Retries** | Auto-retry on CI (2x) and local (1x) with Playwright's built-in retry |
| 📊 **Allure Reports** | Rich Allure HTML reports with categories, env info & history |
| 📋 **Playwright HTML** | Built-in Playwright HTML report for quick local review |
| 🏷️ **Test Tagging** | `@smoke` and `@regression` tags for targeted runs |
| 🚀 **CI/CD Ready** | GitHub Actions workflow with artifact uploads on every run |
| 🛡️ **Negative Testing** | Auth failures, missing tokens, invalid IDs, empty payloads |
| ⏱️ **SLA Assertions** | Response-time checks on every critical endpoint |
| ♻️ **Clean State** | `withBooking()` helper ensures test isolation via auto-cleanup |

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 20.x |
| npm | ≥ 9.x |
| Allure CLI | ≥ 2.x (optional, for local reports) |

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/smartapi-playwright.git
cd smartapi-playwright

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env if needed (defaults work out-of-the-box)
```

### Run Tests

```bash
# Run all tests (parallel, 4 workers)
npm test

# Run smoke suite only
npm run test:smoke

# Run regression suite only
npm run test:regression

# Run a specific module
npm run test:auth
npm run test:bookings

# Run with explicit parallelism
npm run test:parallel
```

### View Reports

```bash
# Open Playwright HTML report
npm run report

# Generate + open Allure report
npm run allure:generate
npm run allure:open

# Or serve Allure directly from results
npm run allure:serve

# Clean all report artefacts
npm run clean
```

---

## 🧪 Test Suite Summary

| Suite | File | Tests | Tags |
|---|---|---|---|
| 🏥 Health Check | `health/health.spec.js` | 2 | @smoke |
| 🔐 Authentication | `auth/auth.spec.js` | 6 | @smoke @regression |
| 📝 Create Booking | `bookings/create-booking.spec.js` | 7 | @smoke @regression |
| 🔍 Get Booking | `bookings/get-booking.spec.js` | 7 | @smoke @regression |
| ✏️ Update Booking | `bookings/update-booking.spec.js` | 7 | @regression |
| 🗑️ Delete Booking | `bookings/delete-booking.spec.js` | 6 | @regression |
| 🚀 E2E User Flows | `users/user-flow.spec.js` | 3 | @smoke @regression |
| **Total** | | **38** | |

---

## 🔐 Authentication Flow

```
Test                     TokenManager              API
 │                            │                     │
 │──── getToken(request) ────▶│                     │
 │                            │── POST /auth ───────▶│
 │                            │◀── { token } ────────│
 │                            │ (cached for 1h)      │
 │◀── token ─────────────────│                     │
 │                            │                     │
 │── request with Cookie:     │                     │
 │   token=<value> ──────────────────────────────▶│
 │◀── 200 OK ────────────────────────────────────│
```

- Token is acquired **once per worker** and reused across all tests in that worker  
- Expiry is set to **1 hour** (matching the API's session length)  
- Token is passed via `Cookie: token=<value>` header (Restful-Booker convention)

---

## 📐 Schema Validation

Every response is validated against a strict JSON-Schema before any business assertions run:

```javascript
// Example: validate a create-booking response
validator.validate(body, createBookingResponseSchema, "Create Booking");

// Schema enforces:
// - required fields: bookingid, booking
// - booking.totalprice must be number ≥ 0
// - booking.bookingdates.checkin must be "date" format (YYYY-MM-DD)
// - no unexpected additional properties at root level
```

AJV collects **all** errors (not just the first) and formats them into a readable diff.

---

## 🎲 Dynamic Test Data

```javascript
// Generate a random valid booking
const payload = TestDataGenerator.createBookingPayload();

// Override specific fields while keeping the rest random
const payload = TestDataGenerator.createBookingPayload({
  firstname: "Alice",
  totalprice: 500,
});

// Generate invalid payloads for negative tests
const bad = TestDataGenerator.createInvalidBookingPayload("missingDates");
```

---

## ⚙️ Configuration

All settings live in `config/config.js` and can be overridden via `.env`:

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://restful-booker.herokuapp.com` | API base URL |
| `AUTH_USERNAME` | `admin` | Auth username |
| `AUTH_PASSWORD` | `password123` | Auth password |
| `TEST_ENV` | `staging` | Environment label for reports |

---

## 📊 Allure Report Features

- **Test categorisation** – Auth failures, schema errors, and network timeouts are auto-categorised  
- **Environment info** – Base URL, Node version, framework name shown in the report  
- **History trends** – Track pass/fail rates across runs when using CI artefacts  
- **Step details** – Each test step is logged for easy debugging

---

## 🔧 Tech Stack

| Library | Version | Purpose |
|---|---|---|
| `@playwright/test` | ^1.48 | Test runner & API request context |
| `ajv` | ^8.17 | JSON-Schema validation |
| `ajv-formats` | ^3.0 | Date, email & URI format support |
| `@faker-js/faker` | ^9.3 | Dynamic test data generation |
| `allure-playwright` | ^3.0 | Allure test reporter |
| `dotenv` | ^16.4 | Environment variable loading |

---

## 🤝 Contributing

1. Fork the repository  
2. Create a feature branch: `git checkout -b feature/new-test-suite`  
3. Commit your changes: `git commit -m "feat: add user search tests"`  
4. Push to the branch: `git push origin feature/new-test-suite`  
5. Open a Pull Request  

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">
  <p>Built with ❤️ using <strong>Playwright JS</strong></p>
  <p><em>SmartAPI – Where Quality Meets Automation</em></p>
</div>
