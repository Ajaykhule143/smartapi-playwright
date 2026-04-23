import { test, expect }   from "@playwright/test";
import { BookingHelper }   from "../../helpers/bookingHelper.js";
import { ResponseHelper }  from "../../utils/responseHelper.js";
import { SchemaValidator } from "../../utils/schemaValidator.js";
import { TestDataGenerator } from "../../utils/testDataGenerator.js";
import { updateBookingResponseSchema } from "../../schemas/bookingSchema.js";

/**
 * Update Booking Suite
 *  – PUT  /booking/:id  (full update)
 *  – PATCH /booking/:id (partial update)
 *
 * Tags: @regression
 */
test.describe("✏️  Update Booking  |  PUT & PATCH /booking/:id", () => {
  const validator = new SchemaValidator();
  let helper;

  test.beforeEach(async ({ request }) => {
    helper = await new BookingHelper(request).init();
  });

  /* ── Full Update (PUT) ──────────────────────────────────────────────────── */

  // ── TC-UB-001 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-001 | PUT /booking/:id – full update returns 200 & updated data @regression",
    async () => {
      const { id } = await helper.createBookingAndGetId();

      const updatedPayload = TestDataGenerator.createBookingPayload({
        firstname: "UpdatedFirst",
        lastname:  "UpdatedLast",
      });

      const response = await helper.updateBooking(id, updatedPayload);
      ResponseHelper.assert200(response);
      ResponseHelper.assertContentType(response);

      const body = await response.json();

      // Schema validation
      validator.validate(body, updateBookingResponseSchema, `PUT /booking/${id}`);

      expect(body.firstname).toBe("UpdatedFirst");
      expect(body.lastname).toBe("UpdatedLast");
      expect(body.totalprice).toBe(updatedPayload.totalprice);
    }
  );

  // ── TC-UB-002 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-002 | PUT /booking/:id – all booking fields are persisted @regression",
    async () => {
      const { id } = await helper.createBookingAndGetId();

      const updatedPayload = TestDataGenerator.createBookingPayload();
      const putResponse    = await helper.updateBooking(id, updatedPayload);
      ResponseHelper.assert200(putResponse);

      // Verify by fetching the booking again
      const getResponse = await helper.getBooking(id);
      ResponseHelper.assert200(getResponse);

      const body = await getResponse.json();
      expect(body.firstname).toBe(updatedPayload.firstname);
      expect(body.lastname).toBe(updatedPayload.lastname);
      expect(body.totalprice).toBe(updatedPayload.totalprice);
      expect(body.depositpaid).toBe(updatedPayload.depositpaid);
    }
  );

  // ── TC-UB-003 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-003 | PUT /booking/:id without token returns 403 @regression",
    async () => {
      const { id }            = await helper.createBookingAndGetId();
      helper.client.clearToken();

      const updatedPayload = TestDataGenerator.createBookingPayload();
      const response       = await helper.updateBooking(id, updatedPayload);

      ResponseHelper.assert403(response);
    }
  );

  /* ── Partial Update (PATCH) ─────────────────────────────────────────────── */

  // ── TC-UB-004 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-004 | PATCH /booking/:id – partial update changes only specified fields @regression",
    async () => {
      const originalPayload = TestDataGenerator.createBookingPayload({
        firstname: "OriginalFirst",
        lastname:  "OriginalLast",
      });

      const { id } = await helper.createBookingAndGetId(originalPayload);

      const patch    = { firstname: "PatchedFirst" };
      const response = await helper.partialUpdateBooking(id, patch);
      ResponseHelper.assert200(response);

      const body = await response.json();

      // Changed field
      expect(body.firstname).toBe("PatchedFirst");

      // Unchanged field
      expect(body.lastname).toBe("OriginalLast");
    }
  );

  // ── TC-UB-005 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-005 | PATCH /booking/:id – update totalprice only @regression",
    async () => {
      const { id }   = await helper.createBookingAndGetId();
      const newPrice = TestDataGenerator.randomInt(100, 999);

      const response = await helper.partialUpdateBooking(id, { totalprice: newPrice });
      ResponseHelper.assert200(response);

      const body = await response.json();
      expect(body.totalprice).toBe(newPrice);
    }
  );

  // ── TC-UB-006 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-006 | PATCH /booking/:id without token returns 403 @regression",
    async () => {
      const { id }            = await helper.createBookingAndGetId();
      helper.client.clearToken();

      const response = await helper.partialUpdateBooking(id, { firstname: "Hacked" });
      ResponseHelper.assert403(response);
    }
  );

  // ── TC-UB-007 ──────────────────────────────────────────────────────────
  test(
    "TC-UB-007 | PUT /booking/:id response time within SLA @regression",
    async () => {
      const { id }     = await helper.createBookingAndGetId();
      const payload    = TestDataGenerator.createBookingPayload();

      const start      = Date.now();
      const response   = await helper.updateBooking(id, payload);
      const duration   = Date.now() - start;

      ResponseHelper.assert200(response);
      ResponseHelper.assertResponseTime(duration, 5_000);
    }
  );
});
