/**
 * JSON-Schema definitions for the Restful-Booker API.
 * Used by SchemaValidator to validate response bodies.
 */

/* ── Shared sub-schemas ───────────────────────────────────────────────────── */

const bookingDatesSchema = {
  type: "object",
  required: ["checkin", "checkout"],
  properties: {
    checkin:  { type: "string", format: "date" },
    checkout: { type: "string", format: "date" },
  },
  additionalProperties: false,
};

/* ── Core booking object ──────────────────────────────────────────────────── */

export const bookingObjectSchema = {
  $id: "bookingObject",
  type: "object",
  required: [
    "firstname",
    "lastname",
    "totalprice",
    "depositpaid",
    "bookingdates",
  ],
  properties: {
    firstname:        { type: "string", minLength: 1 },
    lastname:         { type: "string", minLength: 1 },
    totalprice:       { type: "number", minimum: 0 },
    depositpaid:      { type: "boolean" },
    bookingdates:     bookingDatesSchema,
    additionalneeds:  { type: "string" },
  },
};

/* ── POST /booking response ───────────────────────────────────────────────── */

export const createBookingResponseSchema = {
  $id: "createBookingResponse",
  type: "object",
  required: ["bookingid", "booking"],
  properties: {
    bookingid: { type: "number", minimum: 1 },
    booking:   bookingObjectSchema,
  },
  additionalProperties: false,
};

/* ── GET /booking/:id response ────────────────────────────────────────────── */

export const getBookingResponseSchema = {
  $id: "getBookingResponse",
  ...bookingObjectSchema,
};

/* ── GET /booking (list) response ─────────────────────────────────────────── */

export const bookingListSchema = {
  $id: "bookingList",
  type: "array",
  minItems: 0,
  items: {
    type: "object",
    required: ["bookingid"],
    properties: {
      bookingid: { type: "number", minimum: 1 },
    },
  },
};

/* ── PUT /booking/:id response ────────────────────────────────────────────── */

export const updateBookingResponseSchema = {
  $id: "updateBookingResponse",
  ...bookingObjectSchema,
};
