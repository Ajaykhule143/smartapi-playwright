import { test, expect }     from "@playwright/test";
import { BookingHelper }     from "../../helpers/bookingHelper.js";
import { ResponseHelper }    from "../../utils/responseHelper.js";
import { SchemaValidator }   from "../../utils/schemaValidator.js";
import { TestDataGenerator } from "../../utils/testDataGenerator.js";
import {
  createBookingResponseSchema,
  getBookingResponseSchema,
  updateBookingResponseSchema,
} from "../../schemas/bookingSchema.js";

/**
 * End-to-End User Flow Suite
 *
 * Simulates complete user journeys through the booking lifecycle:
 *   Authenticate → Create → Read → Update → Delete
 *
 * Tags: @smoke @regression
 */
test.describe("🚀 End-to-End User Flows", () => {
  const validator = new SchemaValidator();

  // ── TC-E2E-001 ──────────────────────────────────────────────────────────
  test(
    "TC-E2E-001 | Full booking lifecycle: Create → Read → Update → Delete @smoke @regression",
    async ({ request }) => {
      const helper = await new BookingHelper(request).init();

      // ── STEP 1: Create ───────────────────────────────────────────────────
      const createPayload = TestDataGenerator.createBookingPayload();
      const createResp    = await helper.createBooking(createPayload);
      ResponseHelper.assert200(createResp);

      const createBody = await createResp.json();
      validator.validate(createBody, createBookingResponseSchema, "Create (E2E)");

      const bookingId = createBody.bookingid;
      expect(bookingId).toBeGreaterThan(0);
      console.log(`  ✅  STEP 1 – Created booking  ID: ${bookingId}`);

      // ── STEP 2: Read ─────────────────────────────────────────────────────
      const getResp = await helper.getBooking(bookingId);
      ResponseHelper.assert200(getResp);

      const getBody = await getResp.json();
      validator.validate(getBody, getBookingResponseSchema, "Read (E2E)");
      expect(getBody.firstname).toBe(createPayload.firstname);
      console.log(`  ✅  STEP 2 – Retrieved booking  firstname: ${getBody.firstname}`);

      // ── STEP 3: Full Update (PUT) ─────────────────────────────────────────
      const updatePayload = TestDataGenerator.createBookingPayload({
        firstname: "E2EUpdated",
        lastname:  "TestUser",
      });
      const putResp = await helper.updateBooking(bookingId, updatePayload);
      ResponseHelper.assert200(putResp);

      const putBody = await putResp.json();
      validator.validate(putBody, updateBookingResponseSchema, "Full Update (E2E)");
      expect(putBody.firstname).toBe("E2EUpdated");
      console.log(`  ✅  STEP 3 – Updated booking  new firstname: ${putBody.firstname}`);

      // ── STEP 4: Partial Update (PATCH) ────────────────────────────────────
      const patchResp = await helper.partialUpdateBooking(bookingId, {
        totalprice: 999,
      });
      ResponseHelper.assert200(patchResp);

      const patchBody = await patchResp.json();
      expect(patchBody.totalprice).toBe(999);
      console.log(`  ✅  STEP 4 – Partial update  new price: ${patchBody.totalprice}`);

      // ── STEP 5: Delete ───────────────────────────────────────────────────
      const deleteResp = await helper.deleteBooking(bookingId);
      ResponseHelper.assertStatus(deleteResp, 201);
      console.log(`  ✅  STEP 5 – Deleted booking  ID: ${bookingId}`);

      // ── STEP 6: Verify Deletion ──────────────────────────────────────────
      const verifyResp = await helper.getBooking(bookingId);
      ResponseHelper.assert404(verifyResp);
      console.log(`  ✅  STEP 6 – Verified booking no longer exists`);
    }
  );

  // ── TC-E2E-002 ──────────────────────────────────────────────────────────
  test(
    "TC-E2E-002 | Concurrent users creating bookings – no data collision @regression",
    async ({ request }) => {
      const helpers = await Promise.all(
        Array.from({ length: 3 }, () => new BookingHelper(request).init())
      );

      const results = await Promise.all(
        helpers.map(async (h) => {
          const payload     = TestDataGenerator.createBookingPayload();
          const { id }      = await h.createBookingAndGetId(payload);
          const getResponse = await h.getBooking(id);
          ResponseHelper.assert200(getResponse);
          return { id, payload };
        })
      );

      // All IDs must be unique
      const ids = results.map((r) => r.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
      console.log(`  ✅  All ${ids.length} concurrent bookings have unique IDs: ${ids.join(", ")}`);
    }
  );

  // ── TC-E2E-003 ──────────────────────────────────────────────────────────
  test(
    "TC-E2E-003 | Search, retrieve and update booking by name filter @regression",
    async ({ request }) => {
      const helper      = await new BookingHelper(request).init();
      const uniqueName  = `AutoTest${Date.now()}`;

      // Create with a traceable name
      const payload = TestDataGenerator.createBookingPayload({ firstname: uniqueName });
      const { id }  = await helper.createBookingAndGetId(payload);

      // Search by name
      const listResp = await helper.getBookings({ firstname: uniqueName });
      ResponseHelper.assert200(listResp);

      const list = await listResp.json();
      expect(list.some((b) => b.bookingid === id)).toBe(true);

      // Update found booking
      const patchResp = await helper.partialUpdateBooking(id, {
        additionalneeds: "Late Check-out",
      });
      ResponseHelper.assert200(patchResp);
      const updated = await patchResp.json();
      expect(updated.additionalneeds).toBe("Late Check-out");
    }
  );
});
