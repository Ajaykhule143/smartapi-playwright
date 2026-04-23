import { ApiClient }         from "../utils/apiClient.js";
import { TokenManager }       from "../utils/tokenManager.js";
import { TestDataGenerator }  from "../utils/testDataGenerator.js";
import config                 from "../config/config.js";

/**
 * BookingHelper
 *
 * High-level helpers that combine ApiClient + TokenManager into
 * reusable operations consumed by multiple test specs.
 * This avoids copy-paste setup code and keeps specs focused on assertions.
 */
export class BookingHelper {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    this.request = request;
    this.client  = null; // initialised after token acquisition
  }

  /* ── Lifecycle ──────────────────────────────────────────────────────────── */

  /**
   * Acquire a token and initialise the authenticated ApiClient.
   * Call this once per test (or beforeEach/beforeAll).
   */
  async init() {
    const token   = await TokenManager.getToken(this.request);
    this.client   = new ApiClient(this.request, token);
    this.token    = token;
    return this;
  }

  /* ── CRUD Wrappers ──────────────────────────────────────────────────────── */

  /**
   * Create a new booking and return the full response.
   * @param {object} [payload] – defaults to a random valid booking
   */
  async createBooking(payload = null) {
    const body = payload ?? TestDataGenerator.createBookingPayload();
    return this.client.post(config.endpoints.booking, body);
  }

  /**
   * Create a booking and return `{ id, booking }` for easy destructuring.
   */
  async createBookingAndGetId(payload = null) {
    const response = await this.createBooking(payload);
    const body     = await response.json();
    return { id: body.bookingid, booking: body.booking, response };
  }

  /**
   * Retrieve a single booking by ID.
   */
  async getBooking(id) {
    return this.client.get(config.endpoints.bookingById(id));
  }

  /**
   * Retrieve the list of all bookings, with optional filters.
   * @param {object} [filters] – e.g. { firstname: "James", checkout: "2025-01-01" }
   */
  async getBookings(filters = {}) {
    return this.client.get(config.endpoints.booking, { params: filters });
  }

  /**
   * Full update (PUT) of a booking.
   */
  async updateBooking(id, payload) {
    return this.client.put(config.endpoints.bookingById(id), payload);
  }

  /**
   * Partial update (PATCH) of a booking.
   */
  async partialUpdateBooking(id, payload) {
    return this.client.patch(config.endpoints.bookingById(id), payload);
  }

  /**
   * Delete a booking.
   */
  async deleteBooking(id) {
    return this.client.delete(config.endpoints.bookingById(id));
  }

  /* ── Convenience ────────────────────────────────────────────────────────── */

  /**
   * Create a booking, run the provided callback, then delete the booking.
   * Ensures the API is left in a clean state regardless of test outcome.
   *
   * @param {Function} callback  async (id, booking) => void
   * @param {object}   [payload]
   */
  async withBooking(callback, payload = null) {
    const { id, booking } = await this.createBookingAndGetId(payload);
    try {
      await callback(id, booking);
    } finally {
      // Best-effort cleanup; failures here should not mask test failures
      try { await this.deleteBooking(id); } catch { /* ignore */ }
    }
  }
}
