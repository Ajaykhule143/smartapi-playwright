/**
 * Static test fixtures.
 *
 * Use these for deterministic tests where consistent values are needed
 * (e.g., contract tests, snapshot comparisons).
 * For randomised load / exploratory tests use TestDataGenerator instead.
 */

export const VALID_CREDENTIALS = {
  username: "admin",
  password: "password123",
};

export const INVALID_CREDENTIALS = {
  wrongPassword: { username: "admin",   password: "wrongpassword" },
  wrongUsername: { username: "baduser", password: "password123"   },
  emptyBoth:     { username: "",        password: ""               },
};

export const BOOKING_FIXTURES = {
  standard: {
    firstname:    "James",
    lastname:     "Brown",
    totalprice:   150,
    depositpaid:  true,
    bookingdates: { checkin: "2025-03-01", checkout: "2025-03-07" },
    additionalneeds: "Breakfast",
  },
  noAdditionalNeeds: {
    firstname:    "Sarah",
    lastname:     "Connor",
    totalprice:   299,
    depositpaid:  false,
    bookingdates: { checkin: "2025-04-15", checkout: "2025-04-20" },
    additionalneeds: "",
  },
  highValue: {
    firstname:    "Gordon",
    lastname:     "Ramsay",
    totalprice:   4999,
    depositpaid:  true,
    bookingdates: { checkin: "2025-12-24", checkout: "2025-12-31" },
    additionalneeds: "Breakfast and Dinner",
  },
};

export const EXPECTED_RESPONSE_KEYS = {
  createBooking: ["bookingid", "booking"],
  getBooking:    ["firstname", "lastname", "totalprice", "depositpaid", "bookingdates"],
  auth:          ["token"],
};

export const HTTP_STATUS = {
  OK:                   200,
  CREATED:              201,
  NO_CONTENT:           204,
  BAD_REQUEST:          400,
  UNAUTHORIZED:         401,
  FORBIDDEN:            403,
  NOT_FOUND:            404,
  METHOD_NOT_ALLOWED:   405,
  INTERNAL_SERVER_ERROR:500,
};
