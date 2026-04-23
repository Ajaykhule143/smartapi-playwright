import { test, expect }     from "@playwright/test";
import { BookingHelper }     from "../../helpers/bookingHelper.js";
import { ResponseHelper }    from "../../utils/responseHelper.js";
import { SchemaValidator }   from "../../utils/schemaValidator.js";
import { TestDataGenerator } from "../../utils/testDataGenerator.js";
import { createBookingResponseSchema } from "../../schemas/bookingSchema.js";
import { BOOKING_FIXTURES }  from "../../fixtures/testData.js";

/**
 * Create Booking Suite  –  POST /booking
 *
 * Tags: @smoke (TC-CB-001), @regression (rest)
 */
test.describe("📝 Create Booking  |  POST /booking", () => {
  const validator = new SchemaValidator();
  let helper;

  test.beforeEach(async ({ request }) => {
    helper = await new BookingHelper(request).init();
  });

  // ── TC-CB-001 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-001 | Create booking with dynamic test data returns 200 & valid schema @smoke @regression",
    async () => {
      const payload  = TestDataGenerator.createBookingPayload();
      const response = await helper.createBooking(payload);

      ResponseHelper.assert200(response);
      ResponseHelper.assertContentType(response);

      const body = await response.json();

      // Schema validation
      validator.validate(body, createBookingResponseSchema, "Create Booking");

      // Business assertions
      expect(body.bookingid).toBeGreaterThan(0);
      expect(body.booking.firstname).toBe(payload.firstname);
      expect(body.booking.lastname).toBe(payload.lastname);
      expect(body.booking.totalprice).toBe(payload.totalprice);
      expect(body.booking.depositpaid).toBe(payload.depositpaid);
      expect(body.booking.bookingdates.checkin).toBe(payload.bookingdates.checkin);
      expect(body.booking.bookingdates.checkout).toBe(payload.bookingdates.checkout);
    }
  );

  // ── TC-CB-002 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-002 | Create booking with static fixture returns correct data @regression",
    async () => {
      const payload  = BOOKING_FIXTURES.standard;
      const response = await helper.createBooking(payload);

      ResponseHelper.assert200(response);
      const body = await response.json();

      validator.validate(body, createBookingResponseSchema, "Create Booking Static");

      expect(body.booking.firstname).toBe("James");
      expect(body.booking.lastname).toBe("Brown");
      expect(body.booking.totalprice).toBe(150);
      expect(body.booking.depositpaid).toBe(true);
    }
  );

  // ── TC-CB-003 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-003 | Create high-value booking retains all fields @regression",
    async () => {
      const payload  = BOOKING_FIXTURES.highValue;
      const response = await helper.createBooking(payload);

      ResponseHelper.assert200(response);
      const body = await response.json();

      expect(body.booking.totalprice).toBe(4999);
      expect(body.booking.additionalneeds).toBe("Breakfast and Dinner");
    }
  );

  // ── TC-CB-004 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-004 | Create booking without additionalneeds succeeds @regression",
    async () => {
      const payload = TestDataGenerator.createBookingPayload({ additionalneeds: "" });
      const response = await helper.createBooking(payload);

      ResponseHelper.assert200(response);
      const body = await response.json();
      validator.validate(body, createBookingResponseSchema, "Create Booking No AdditionalNeeds");
    }
  );

  // ── TC-CB-005 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-005 | Newly created booking is retrievable via GET @regression",
    async () => {
      const payload  = TestDataGenerator.createBookingPayload();
      const { id }   = await helper.createBookingAndGetId(payload);

      const getResponse = await helper.getBooking(id);
      ResponseHelper.assert200(getResponse);

      const getBody = await getResponse.json();
      expect(getBody.firstname).toBe(payload.firstname);
      expect(getBody.lastname).toBe(payload.lastname);
    }
  );

  // ── TC-CB-006 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-006 | Create booking response time is within SLA @regression",
    async () => {
      const payload  = TestDataGenerator.createBookingPayload();
      const start    = Date.now();
      const response = await helper.createBooking(payload);
      const duration = Date.now() - start;

      ResponseHelper.assert200(response);
      ResponseHelper.assertResponseTime(duration, 5_000);
    }
  );

  // ── TC-CB-007 ──────────────────────────────────────────────────────────
  test(
    "TC-CB-007 | Create multiple bookings in parallel – all succeed @regression",
    async () => {
      const payloads  = Array.from({ length: 5 }, () =>
        TestDataGenerator.createBookingPayload()
      );

      const responses = await Promise.all(
        payloads.map((p) => helper.createBooking(p))
      );

      for (const response of responses) {
        ResponseHelper.assert200(response);
        const body = await response.json();
        expect(body.bookingid).toBeGreaterThan(0);
      }
    }
  );
});
