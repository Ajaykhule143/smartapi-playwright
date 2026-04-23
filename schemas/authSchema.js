/**
 * JSON-Schema definitions for the Authentication endpoint.
 */

/* ── POST /auth – success ─────────────────────────────────────────────────── */

export const authSuccessSchema = {
  $id: "authSuccess",
  type: "object",
  required: ["token"],
  properties: {
    token: {
      type: "string",
      minLength: 8,
      description: "Session token returned on successful authentication",
    },
  },
  additionalProperties: false,
};

/* ── POST /auth – failure ─────────────────────────────────────────────────── */

export const authFailureSchema = {
  $id: "authFailure",
  type: "object",
  required: ["reason"],
  properties: {
    reason: {
      type: "string",
      minLength: 1,
    },
  },
  additionalProperties: false,
};
