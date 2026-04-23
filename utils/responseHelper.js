import { expect } from "@playwright/test";

/**
 * ResponseHelper
 *
 * Provides reusable, expressive assertion helpers for API responses.
 * Wraps Playwright's `expect` to give better failure messages and
 * reduce boilerplate in test files.
 */
export class ResponseHelper {

  /* ── Status Code Assertions ─────────────────────────────────────────────── */

  static assertStatus(response, expectedStatus) {
    expect(
      response.status(),
      `Expected HTTP ${expectedStatus} but got ${response.status()} for ${response.url()}`
    ).toBe(expectedStatus);
  }

  static assertOk(response) {
    expect(
      response.ok(),
      `Expected a 2xx response but got HTTP ${response.status()} for ${response.url()}`
    ).toBeTruthy();
  }

  static assert200(response) { ResponseHelper.assertStatus(response, 200); }
  static assert201(response) { ResponseHelper.assertStatus(response, 201); }
  static assert204(response) { ResponseHelper.assertStatus(response, 204); }
  static assert400(response) { ResponseHelper.assertStatus(response, 400); }
  static assert401(response) { ResponseHelper.assertStatus(response, 401); }
  static assert403(response) { ResponseHelper.assertStatus(response, 403); }
  static assert404(response) { ResponseHelper.assertStatus(response, 404); }
  static assert500(response) { ResponseHelper.assertStatus(response, 500); }

  /* ── Header Assertions ──────────────────────────────────────────────────── */

  /**
   * Assert that the Content-Type header contains `expectedType`.
   * @param {import('@playwright/test').APIResponse} response
   * @param {string} [expectedType="application/json"]
   */
  static assertContentType(response, expectedType = "application/json") {
    const ct = response.headers()["content-type"] || "";
    expect(
      ct,
      `Expected Content-Type to contain "${expectedType}" but got "${ct}"`
    ).toContain(expectedType);
  }

  /**
   * Assert that a specific header exists with an optional value check.
   */
  static assertHeader(response, headerName, expectedValue = null) {
    const value = response.headers()[headerName.toLowerCase()];
    expect(
      value,
      `Expected header "${headerName}" to exist`
    ).toBeDefined();

    if (expectedValue !== null) {
      expect(value).toContain(expectedValue);
    }
  }

  /* ── Body Assertions ────────────────────────────────────────────────────── */

  /**
   * Assert that the response body contains the specified key-value pairs.
   * @param {object} body  - Parsed response JSON
   * @param {object} expected - Key-value pairs that must be present
   */
  static assertBodyContains(body, expected) {
    for (const [key, value] of Object.entries(expected)) {
      expect(
        body[key],
        `Expected body.${key} to equal ${JSON.stringify(value)} but got ${JSON.stringify(body[key])}`
      ).toEqual(value);
    }
  }

  /**
   * Assert that the body has all required top-level keys.
   * @param {object} body
   * @param {string[]} keys
   */
  static assertBodyHasKeys(body, keys) {
    for (const key of keys) {
      expect(
        Object.prototype.hasOwnProperty.call(body, key),
        `Expected body to have key "${key}"`
      ).toBeTruthy();
    }
  }

  /**
   * Assert that a numeric field is within an expected range.
   */
  static assertInRange(value, min, max, label = "value") {
    expect(
      value,
      `Expected ${label} to be >= ${min}`
    ).toBeGreaterThanOrEqual(min);
    expect(
      value,
      `Expected ${label} to be <= ${max}`
    ).toBeLessThanOrEqual(max);
  }

  /**
   * Assert that an array is non-empty.
   */
  static assertNonEmptyArray(arr, label = "array") {
    expect(Array.isArray(arr), `Expected ${label} to be an array`).toBeTruthy();
    expect(arr.length, `Expected ${label} to be non-empty`).toBeGreaterThan(0);
  }

  /**
   * Assert response time is under a threshold (ms).
   * Requires the caller to pass in the measured duration.
   */
  static assertResponseTime(durationMs, maxMs = 3_000) {
    expect(
      durationMs,
      `Response time ${durationMs}ms exceeded threshold of ${maxMs}ms`
    ).toBeLessThanOrEqual(maxMs);
  }
}
