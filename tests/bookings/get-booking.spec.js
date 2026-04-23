import { test, expect }   from "@playwright/test";
import { BookingHelper }   from "../../helpers/bookingHelper.js";
import { ResponseHelper }  from "../../utils/responseHelper.js";
import { SchemaValidator } from "../../utils/schemaValidator.js";
import { TestDataGenerator } from "../../utils/testDataGenerator.js";
import {
  getBookingResponseSchema,
  bookingListSchema,
} from "../../schemas/bookingSchema.js";
import { EXPECTED_RESPONSE_KEYS } from "../../fixtures/testData.js";

/**
 * Get Booking Suite  –  GET /booking  &  GET /booking/:id
 *
 * Tags: @smoke (TC-GB-001), @regression (rest)
 */
test.describe("🔍 Get Booking  |  GET /booking & GET /booking/:id", () => {
  const validator = new SchemaValidator();
  let helper;

  test.beforeEach(async ({ request }) => {
    helper = await new BookingHelper(request).init();
  });

  /* ── List Bookings ──────────────────────────────────────────────────────── */

  // ── TC-GB-001 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-001 | GET /booking – returns a non-empty list of booking IDs @smoke @regression",
    async () => {
      const response = await helper.getBookings();

      ResponseHelper.assert200(response);
      ResponseHelper.assertContentType(response);

      const body = await response.json();

      // Schema validation
      validator.validate(body, bookingListSchema, "Booking List");

      // Business assertions
      ResponseHelper.assertNonEmptyArray(body, "bookings");
      expect(body[0]).toHaveProperty("bookingid");
    }
  );

  // ── TC-GB-002 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-002 | GET /booking – filter by firstname returns matching results @regression",
    async () => {
      // Create a booking with a known firstname
      const payload = TestDataGenerator.createBookingPayload({ firstname: "AliceUnique" });
      const { id }  = await helper.createBookingAndGetId(payload);

      // Filter by that firstname
      const response = await helper.getBookings({ firstname: "AliceUnique" });
      ResponseHelper.assert200(response);

      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);

      const found = body.some((b) => b.bookingid === id);
      expect(found, `Booking ID ${id} should appear in filtered results`).toBe(true);
    }
  );

  // ── TC-GB-003 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-003 | GET /booking – filter by checkin date @regression",
    async () => {
      const checkin = "2025-06-01";
      const payload = TestDataGenerator.createBookingPayload({
        bookingdates: { checkin, checkout: "2025-06-10" },
      });
      await helper.createBookingAndGetId(payload);

      const response = await helper.getBookings({ checkin });
      ResponseHelper.assert200(response);

      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);
    }
  );

  /* ── Single Booking ─────────────────────────────────────────────────────── */

  // ── TC-GB-004 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-004 | GET /booking/:id – valid ID returns full booking object @regression",
    async () => {
      const payload  = TestDataGenerator.createBookingPayload();
      const { id }   = await helper.createBookingAndGetId(payload);

      const response = await helper.getBooking(id);
      ResponseHelper.assert200(response);
      ResponseHelper.assertContentType(response);

      const body = await response.json();

      // Schema validation
      validator.validate(body, getBookingResponseSchema, `GET /booking/${id}`);

      // All expected keys present
      for (const key of EXPECTED_RESPONSE_KEYS.getBooking) {
        expect(body).toHaveProperty(key);
      }

      // Values match what was created
      expect(body.firstname).toBe(payload.firstname);
      expect(body.lastname).toBe(payload.lastname);
      expect(body.totalprice).toBe(payload.totalprice);
      expect(body.depositpaid).toBe(payload.depositpaid);
    }
  );

  // ── TC-GB-005 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-005 | GET /booking/:id – non-existent ID returns 404 @regression",
    async () => {
      const response = await helper.getBooking(999_999_999);
      ResponseHelper.assert404(response);
    }
  );

  // ── TC-GB-006 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-006 | GET /booking/:id – response time within SLA @regression",
    async () => {
      const { id }   = await helper.createBookingAndGetId();
      const start    = Date.now();
      const response = await helper.getBooking(id);
      const duration = Date.now() - start;

      ResponseHelper.assert200(response);
      ResponseHelper.assertResponseTime(duration, 5_000);
    }
  );

  // ── TC-GB-007 ──────────────────────────────────────────────────────────
  test(
    "TC-GB-007 | GET /booking/:id – bookingdates checkin is before checkout @regression",
    async () => {
      const { id }   = await helper.createBookingAndGetId();
      const response = await helper.getBooking(id);
      const body     = await response.json();

      const checkin  = new Date(body.bookingdates.checkin);
      const checkout = new Date(body.bookingdates.checkout);

      expect(
        checkin.getTime(),
        "checkin must be before checkout"
      ).toBeLessThan(checkout.getTime());
    }
  );
});
