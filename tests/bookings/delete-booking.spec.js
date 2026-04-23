import { test, expect }   from "@playwright/test";
import { BookingHelper }   from "../../helpers/bookingHelper.js";
import { ResponseHelper }  from "../../utils/responseHelper.js";
import { TestDataGenerator } from "../../utils/testDataGenerator.js";

/**
 * Delete Booking Suite  –  DELETE /booking/:id
 *
 * Tags: @regression
 */
test.describe("🗑️  Delete Booking  |  DELETE /booking/:id", () => {
  let helper;

  test.beforeEach(async ({ request }) => {
    helper = await new BookingHelper(request).init();
  });

  // ── TC-DB-001 ──────────────────────────────────────────────────────────
  test(
    "TC-DB-001 | DELETE /booking/:id – authenticated delete returns 201 @regression",
    async () => {
      const { id } = await helper.createBookingAndGetId();

      const response = await helper.deleteBooking(id);

      // Restful-Booker returns 201 (not 204) for successful deletes
      ResponseHelper.assertStatus(response, 201);
    }
  );

  // ── TC-DB-002 ──────────────────────────────────────────────────────────
  test(
    "TC-DB-002 | DELETE /booking/:id – deleted booking is no longer retrievable @regression",
    async () => {
      const { id } = await helper.createBookingAndGetId();

      // Delete
      await helper.deleteBooking(id);

      // Verify deletion
      const getResponse = await helper.getBooking(id);
      ResponseHelper.assert404(getResponse);
    }
  );

  // ── TC-DB-003 ──────────────────────────────────────────────────────────
  test(
    "TC-DB-003 | DELETE /booking/:id without token returns 403 @regression",
    async () => {
      const { id } = await helper.createBookingAndGetId();

      // Remove token
      helper.client.clearToken();

      const response = await helper.deleteBooking(id);
      ResponseHelper.assert403(response);

      // Booking should still exist
      helper.client.setToken(helper.token);
      const getResponse = await helper.getBooking(id);
      ResponseHelper.assert200(getResponse);
    }
  );

  // ── TC-DB-004 ──────────────────────────────────────────────────────────
  test(
    "TC-DB-004 | DELETE /booking/:id – non-existent ID returns 405 @regression",
    async () => {
      const response = await helper.deleteBooking(999_999_999);
      // Restful-Booker returns 405 for missing IDs on delete
      ResponseHelper.assertStatus(response, 405);
    }
  );

  // ── TC-DB-005 ──────────────────────────────────────────────────────────
  test(
    "TC-DB-005 | DELETE /booking/:id – response time within SLA @regression",
    async () => {
      const { id } = await helper.createBookingAndGetId();

      const start    = Date.now();
      const response = await helper.deleteBooking(id);
      const duration = Date.now() - start;

      ResponseHelper.assertStatus(response, 201);
      ResponseHelper.assertResponseTime(duration, 5_000);
    }
  );

  // ── TC-DB-006 ──────────────────────────────────────────────────────────
  test(
    "TC-DB-006 | DELETE /booking/:id – multiple bookings deleted sequentially @regression",
    async () => {
      // Create 3 bookings
      const ids = await Promise.all(
        Array.from({ length: 3 }, async () => {
          const { id } = await helper.createBookingAndGetId();
          return id;
        })
      );

      // Delete each one
      for (const id of ids) {
        const deleteResp = await helper.deleteBooking(id);
        ResponseHelper.assertStatus(deleteResp, 201);
      }

      // Verify all are gone
      for (const id of ids) {
        const getResp = await helper.getBooking(id);
        ResponseHelper.assert404(getResp);
      }
    }
  );
});
