import Ajv from "ajv";
import addFormats from "ajv-formats";

/**
 * SchemaValidator
 *
 * Thin wrapper around AJV (Another JSON Validator) v8.
 * Provides a clean, test-friendly API for validating API response bodies
 * against JSON-Schema definitions and produces readable error messages.
 */
export class SchemaValidator {
  constructor() {
    this.ajv = new Ajv({
      allErrors:       true,   // collect all errors, not just the first
      verbose:         true,   // include `data` and `parentData` in errors
      strict:          false,  // allow additional properties by default
      coerceTypes:     false,  // never coerce – keep type errors visible
    });

    // Add string formats: "date", "date-time", "email", "uri", etc.
    addFormats(this.ajv);

    // Pre-compile cache keyed by schema `$id`
    this._compiledSchemas = new Map();
  }

  /* ── Public API ─────────────────────────────────────────────────────────── */

  /**
   * Validate `data` against `schema`.
   * Throws an AssertionError with a human-readable message on failure.
   *
   * @param {object} data   – The parsed JSON response body to validate
   * @param {object} schema – A JSON-Schema object (Draft-07 / 2019-09 / 2020-12)
   * @param {string} [label="Response"] – Label used in the error message
   * @throws {Error} When validation fails
   */
  validate(data, schema, label = "Response") {
    const validate = this._getCompiledSchema(schema);
    const valid    = validate(data);

    if (!valid) {
      const details = this._formatErrors(validate.errors);
      throw new Error(
        `❌  Schema validation failed for "${label}":\n${details}\n\n` +
        `Received data:\n${JSON.stringify(data, null, 2)}`
      );
    }

    return true;
  }

  /**
   * Returns `{ valid: boolean, errors: string | null }` without throwing.
   * Useful when you want to assert on the validation result manually.
   *
   * @param {object} data
   * @param {object} schema
   */
  check(data, schema) {
    const validate = this._getCompiledSchema(schema);
    const valid    = validate(data);
    return {
      valid,
      errors: valid ? null : this._formatErrors(validate.errors),
    };
  }

  /* ── Private helpers ────────────────────────────────────────────────────── */

  /**
   * Return a compiled AJV validate function, caching by `schema.$id`.
   */
  _getCompiledSchema(schema) {
    const id = schema.$id || JSON.stringify(schema).slice(0, 60);

    if (!this._compiledSchemas.has(id)) {
      this._compiledSchemas.set(id, this.ajv.compile(schema));
    }

    return this._compiledSchemas.get(id);
  }

  /**
   * Convert AJV error objects into a readable multi-line string.
   * @param {import('ajv').ErrorObject[]} errors
   */
  _formatErrors(errors) {
    return errors
      .map((err) => {
        const path  = err.instancePath || "(root)";
        const param = err.params ? JSON.stringify(err.params) : "";
        return `  • ${path}: ${err.message}  ${param}`;
      })
      .join("\n");
  }
}

/* ── Singleton export ───────────────────────────────────────────────────────── */
export const schemaValidator = new SchemaValidator();
