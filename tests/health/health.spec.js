import { test, expect } from "@playwright/test";
import { ApiClient }      from "../../utils/apiClient.js";
import { ResponseHelper } from "../../utils/responseHelper.js";
import config             from "../../config/config.js";

/**
 * Health Check Suite
 *
 * Verifies the API is reachable before running the main suite.
 * Tags: @smoke
 */
test.describe("🏥 Health Check", () => {
  let client;

  test.beforeEach(({ request }) => {
    client = new ApiClient(request);
  });

  // ── TC-HC-001 ──────────────────────────────────────────────────────────
  test(
    "TC-HC-001 | GET /ping – API is alive and returns 201 @smoke",
    async () => {
      const start    = Date.now();
      const response = await client.get(config.endpoints.healthCheck);
      const duration = Date.now() - start;

      // Status
      ResponseHelper.assertStatus(response, 201);

      // Response time SLA
      ResponseHelper.assertResponseTime(duration, 5_000);

      console.log(`✅  Health check passed in ${duration}ms`);
    }
  );

  // ── TC-HC-002 ──────────────────────────────────────────────────────────
  test(
    "TC-HC-002 | GET /ping – responds within performance SLA @smoke",
    async () => {
      const times = [];

      // Hit the endpoint 3 times to get a stable baseline
      for (let i = 0; i < 3; i++) {
        const start    = Date.now();
        const response = await client.get(config.endpoints.healthCheck);
        times.push(Date.now() - start);
        ResponseHelper.assertStatus(response, 201);
      }

      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      console.log(`📊  Avg health check response time: ${avg}ms (samples: ${times.join("ms, ")}ms)`);

      // Average must be under 5 s
      expect(avg, `Average response time ${avg}ms exceeds 5 000ms SLA`).toBeLessThanOrEqual(5_000);
    }
  );
});
