import config from "../config/config.js";

/**
 * ApiClient – thin wrapper around Playwright's `request` context.
 *
 * Responsibilities:
 *  - Centralise base-URL and default headers
 *  - Attach Bearer / Cookie token when present
 *  - Log request + response details for every call
 *  - Expose clean GET / POST / PUT / PATCH / DELETE helpers
 */
export class ApiClient {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   * @param {string} [token]
   */
  constructor(request, token = null) {
    this.request = request;
    this.token   = token;
    this.baseURL = config.baseURL;
  }

  /* ── Private helpers ───────────────────────────────────────────────────── */

  /**
   * Build common headers, injecting the auth token when available.
   * @param {object} [extra={}]
   */
  _headers(extra = {}) {
    const headers = {
      "Content-Type": config.headers.contentType,
      Accept:         config.headers.accept,
      ...extra,
    };
    if (this.token) {
      headers["Cookie"] = `token=${this.token}`;
    }
    return headers;
  }

  /**
   * Log a request/response pair to the console (suppressed in CI).
   */
  _log(method, url, status, durationMs) {
    const emoji  = status >= 200 && status < 300 ? "✅" : "❌";
    const envCI  = process.env.CI;
    if (!envCI) {
      console.log(
        `${emoji}  [${method.toUpperCase()}] ${url}  →  ${status}  (${durationMs}ms)`
      );
    }
  }

  /* ── HTTP verbs ────────────────────────────────────────────────────────── */

  /**
   * GET request
   * @param {string} endpoint
   * @param {object} [options={}]
   */
  async get(endpoint, options = {}) {
    const url   = `${this.baseURL}${endpoint}`;
    const start = Date.now();

    const response = await this.request.get(url, {
      headers: this._headers(options.headers),
      params:  options.params,
      timeout: config.timeouts.request,
    });

    this._log("GET", url, response.status(), Date.now() - start);
    return response;
  }

  /**
   * POST request
   * @param {string} endpoint
   * @param {object} body
   * @param {object} [options={}]
   */
  async post(endpoint, body, options = {}) {
    const url   = `${this.baseURL}${endpoint}`;
    const start = Date.now();

    const response = await this.request.post(url, {
      headers: this._headers(options.headers),
      data:    body,
      timeout: config.timeouts.request,
    });

    this._log("POST", url, response.status(), Date.now() - start);
    return response;
  }

  /**
   * PUT request
   * @param {string} endpoint
   * @param {object} body
   * @param {object} [options={}]
   */
  async put(endpoint, body, options = {}) {
    const url   = `${this.baseURL}${endpoint}`;
    const start = Date.now();

    const response = await this.request.put(url, {
      headers: this._headers(options.headers),
      data:    body,
      timeout: config.timeouts.request,
    });

    this._log("PUT", url, response.status(), Date.now() - start);
    return response;
  }

  /**
   * PATCH request
   * @param {string} endpoint
   * @param {object} body
   * @param {object} [options={}]
   */
  async patch(endpoint, body, options = {}) {
    const url   = `${this.baseURL}${endpoint}`;
    const start = Date.now();

    const response = await this.request.patch(url, {
      headers: this._headers(options.headers),
      data:    body,
      timeout: config.timeouts.request,
    });

    this._log("PATCH", url, response.status(), Date.now() - start);
    return response;
  }

  /**
   * DELETE request
   * @param {string} endpoint
   * @param {object} [options={}]
   */
  async delete(endpoint, options = {}) {
    const url   = `${this.baseURL}${endpoint}`;
    const start = Date.now();

    const response = await this.request.delete(url, {
      headers: this._headers(options.headers),
      timeout: config.timeouts.request,
    });

    this._log("DELETE", url, response.status(), Date.now() - start);
    return response;
  }

  /* ── Token management ──────────────────────────────────────────────────── */

  /**
   * Attach an auth token for subsequent requests.
   * @param {string} token
   */
  setToken(token) {
    this.token = token;
  }

  /**
   * Remove the auth token.
   */
  clearToken() {
    this.token = null;
  }
}
