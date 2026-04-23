import { test, expect }    from "@playwright/test";
import { ApiClient }        from "../../utils/apiClient.js";
import { ResponseHelper }   from "../../utils/responseHelper.js";
import { SchemaValidator }  from "../../utils/schemaValidator.js";
import { TestDataGenerator } from "../../utils/testDataGenerator.js";
import { authSuccessSchema, authFailureSchema } from "../../schemas/authSchema.js";
import { VALID_CREDENTIALS, INVALID_CREDENTIALS } from "../../fixtures/testData.js";
import config from "../../config/config.js";

/**
 * Authentication Suite
 *
 * Covers token generation (happy path) and all negative/edge cases.
 * Tags: @smoke (TC-AUTH-001), @regression (rest)
 */
test.describe("🔐 Authentication", () => {
  const validator = new SchemaValidator();
  let client;

  test.beforeEach(({ request }) => {
    client = new ApiClient(request);
  });

  // ── TC-AUTH-001 ───────────────────────────────────────────────────────
  test(
    "TC-AUTH-001 | POST /auth – valid credentials return token @smoke @regression",
    async () => {
      const response = await client.post(
        config.endpoints.auth,
        VALID_CREDENTIALS
      );

      // Status
      ResponseHelper.assert200(response);

      // Content-Type
      ResponseHelper.assertContentType(response);

      // Parse body
      const body = await response.json();

      // Schema validation
      validator.validate(body, authSuccessSchema, "Auth Success");

      // Token must be a non-empty string
      expect(typeof body.token).toBe("string");
      expect(body.token.length).toBeGreaterThan(0);

      console.log(`🔑  Token received: ${body.token.slice(0, 8)}…`);
    }
  );

  // ── TC-AUTH-002 ───────────────────────────────────────────────────────
  test(
    "TC-AUTH-002 | POST /auth – wrong password returns error reason @regression",
    async () => {
      const response = await client.post(
        config.endpoints.auth,
        INVALID_CREDENTIALS.wrongPassword
      );

      ResponseHelper.assert200(response); // Restful-Booker returns 200 with error body
      const body = await response.json();

      // Schema validation
      validator.validate(body, authFailureSchema, "Auth Failure (wrong password)");

      expect(body.reason).toBe("Bad credentials");
    }
  );

  // ── TC-AUTH-003 ───────────────────────────────────────────────────────
  test(
    "TC-AUTH-003 | POST /auth – wrong username returns error reason @regression",
    async () => {
      const response = await client.post(
        config.endpoints.auth,
        INVALID_CREDENTIALS.wrongUsername
      );

      ResponseHelper.assert200(response);
      const body = await response.json();

      validator.validate(body, authFailureSchema, "Auth Failure (wrong username)");
      expect(body.reason).toBe("Bad credentials");
    }
  );

  // ── TC-AUTH-004 ───────────────────────────────────────────────────────
  test(
    "TC-AUTH-004 | POST /auth – empty credentials return error reason @regression",
    async () => {
      const response = await client.post(
        config.endpoints.auth,
        INVALID_CREDENTIALS.emptyBoth
      );

      ResponseHelper.assert200(response);
      const body = await response.json();

      validator.validate(body, authFailureSchema, "Auth Failure (empty credentials)");
      expect(typeof body.reason).toBe("string");
    }
  );

  // ── TC-AUTH-005 ───────────────────────────────────────────────────────
  test(
    "TC-AUTH-005 | POST /auth – dynamically generated invalid password @regression",
    async () => {
      const creds = TestDataGenerator.invalidCredentials("wrongPassword");

      const response = await client.post(config.endpoints.auth, creds);

      ResponseHelper.assert200(response);
      const body = await response.json();

      expect(body).not.toHaveProperty("token");
      expect(body).toHaveProperty("reason");
    }
  );

  // ── TC-AUTH-006 ───────────────────────────────────────────────────────
  test(
    "TC-AUTH-006 | POST /auth – response time is within SLA @regression",
    async () => {
      const start    = Date.now();
      const response = await client.post(config.endpoints.auth, VALID_CREDENTIALS);
      const duration = Date.now() - start;

      ResponseHelper.assert200(response);
      ResponseHelper.assertResponseTime(duration, 5_000);
    }
  );
});
