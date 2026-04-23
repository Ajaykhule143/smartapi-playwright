import { faker } from "@faker-js/faker";

/**
 * TestDataGenerator
 *
 * Generates realistic, randomised test data for each test run.
 * Using Faker ensures tests are independent and never rely on
 * hard-coded values that might already exist in the API's database.
 */
export class TestDataGenerator {
  /* ── Booking payloads ───────────────────────────────────────────────────── */

  /**
   * Generate a complete, valid booking payload.
   * @param {Partial<BookingPayload>} [overrides={}]
   * @returns {BookingPayload}
   */
  static createBookingPayload(overrides = {}) {
    const checkin  = faker.date.soon({ days: 30 });
    const checkout = new Date(checkin);
    checkout.setDate(checkout.getDate() + faker.number.int({ min: 1, max: 14 }));

    return {
      firstname:         faker.person.firstName(),
      lastname:          faker.person.lastName(),
      totalprice:        faker.number.int({ min: 50, max: 5_000 }),
      depositpaid:       faker.datatype.boolean(),
      bookingdates: {
        checkin:  TestDataGenerator.formatDate(checkin),
        checkout: TestDataGenerator.formatDate(checkout),
      },
      additionalneeds: faker.helpers.arrayElement([
        "Breakfast",
        "Lunch",
        "Dinner",
        "Breakfast and Dinner",
        "Airport Shuttle",
        "Late Check-out",
        "",
      ]),
      ...overrides,
    };
  }

  /**
   * Generate a partial booking payload for PATCH requests.
   * Only updates firstname, lastname and totalprice.
   * @param {Partial<BookingPayload>} [overrides={}]
   */
  static createPartialBookingPayload(overrides = {}) {
    return {
      firstname:   faker.person.firstName(),
      lastname:    faker.person.lastName(),
      totalprice:  faker.number.int({ min: 50, max: 5_000 }),
      ...overrides,
    };
  }

  /**
   * Generate a booking payload with deliberately invalid data (for negative tests).
   * @param {"missingFirstname"|"missingDates"|"invalidPrice"|"emptyBody"} scenario
   */
  static createInvalidBookingPayload(scenario) {
    switch (scenario) {
      case "missingFirstname":
        return {
          lastname:     faker.person.lastName(),
          totalprice:   faker.number.int({ min: 50, max: 500 }),
          depositpaid:  false,
          bookingdates: { checkin: "2025-01-01", checkout: "2025-01-05" },
        };
      case "missingDates":
        return {
          firstname:   faker.person.firstName(),
          lastname:    faker.person.lastName(),
          totalprice:  faker.number.int({ min: 50, max: 500 }),
          depositpaid: false,
        };
      case "invalidPrice":
        return {
          firstname:    faker.person.firstName(),
          lastname:     faker.person.lastName(),
          totalprice:   "not-a-number",
          depositpaid:  false,
          bookingdates: { checkin: "2025-01-01", checkout: "2025-01-05" },
        };
      case "emptyBody":
        return {};
      default:
        return {};
    }
  }

  /* ── Auth payloads ──────────────────────────────────────────────────────── */

  /**
   * Valid credentials (from env / config).
   */
  static validCredentials() {
    return {
      username: process.env.AUTH_USERNAME || "admin",
      password: process.env.AUTH_PASSWORD || "password123",
    };
  }

  /**
   * Invalid credentials for negative auth tests.
   * @param {"wrongPassword"|"wrongUsername"|"emptyBoth"} scenario
   */
  static invalidCredentials(scenario) {
    switch (scenario) {
      case "wrongPassword":
        return { username: "admin", password: faker.internet.password({ length: 12 }) };
      case "wrongUsername":
        return { username: faker.internet.username(), password: "password123" };
      case "emptyBoth":
        return { username: "", password: "" };
      default:
        return { username: "invalid", password: "invalid" };
    }
  }

  /* ── Utilities ──────────────────────────────────────────────────────────── */

  /**
   * Format a Date object to "YYYY-MM-DD" string.
   * @param {Date} date
   */
  static formatDate(date) {
    return date.toISOString().split("T")[0];
  }

  /**
   * Generate a random integer in [min, max].
   */
  static randomInt(min, max) {
    return faker.number.int({ min, max });
  }

  /**
   * Generate a random first name.
   */
  static randomName() {
    return faker.person.firstName();
  }
}

/**
 * @typedef {Object} BookingPayload
 * @property {string} firstname
 * @property {string} lastname
 * @property {number} totalprice
 * @property {boolean} depositpaid
 * @property {{ checkin: string, checkout: string }} bookingdates
 * @property {string} [additionalneeds]
 */
