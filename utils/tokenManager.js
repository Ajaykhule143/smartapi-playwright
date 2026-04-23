import config from "../config/config.js";

/**
 * TokenManager
 *
 * Handles token-based authentication against the Restful-Booker API.
 * Caches the token in-memory so each worker acquires it once per run,
 * respecting the token's TTL.
 */
export class TokenManager {
  /**
   * In-process token cache shared across test instances within a worker.
   * Keyed by "<username>@<baseURL>" so multi-environment runs don't collide.
   */
  static #cache = new Map();

  /* ── Public API ──────────────────────────────────────────────────────────── */

  /**
   * Retrieve a valid auth token, re-authenticating only when necessary.
   *
   * @param {import('@playwright/test').APIRequestContext} request  Playwright request context
   * @param {object} [credentials]
   * @param {string} [credentials.username]
   * @param {string} [credentials.password]
   * @returns {Promise<string>} token string
   */
  static async getToken(request, credentials = {}) {
    const username = credentials.username ?? config.auth.username;
    const password = credentials.password ?? config.auth.password;
    const cacheKey = `${username}@${config.baseURL}`;

    const cached = TokenManager.#cache.get(cacheKey);
    if (cached && !TokenManager.#isExpired(cached)) {
      return cached.token;
    }

    const token = await TokenManager.#authenticate(request, username, password);
    TokenManager.#cache.set(cacheKey, {
      token,
      expiresAt: Date.now() + 60 * 60 * 1_000, // 1 hour
    });

    return token;
  }

  /**
   * Force-clear the cached token (useful in negative-auth tests).
   * @param {string} [username]
   */
  static clearCache(username = config.auth.username) {
    const cacheKey = `${username}@${config.baseURL}`;
    TokenManager.#cache.delete(cacheKey);
  }

  /* ── Private helpers ────────────────────────────────────────────────────── */

  /**
   * Perform the POST /auth call and return the raw token string.
   */
  static async #authenticate(request, username, password) {
    const response = await request.post(`${config.baseURL}${config.endpoints.auth}`, {
      headers: {
        "Content-Type": "application/json",
        Accept:         "application/json",
      },
      data: { username, password },
      timeout: config.timeouts.request,
    });

    if (!response.ok()) {
      throw new Error(
        `Authentication failed – HTTP ${response.status()}: ${await response.text()}`
      );
    }

    const body = await response.json();

    if (!body.token) {
      throw new Error(
        `Authentication failed – no token in response: ${JSON.stringify(body)}`
      );
    }

    console.log(`🔐  Token acquired for user "${username}" (expires in 1h)`);
    return body.token;
  }

  /**
   * Check whether a cached entry has expired.
   */
  static #isExpired(entry) {
    return Date.now() >= entry.expiresAt;
  }
}
