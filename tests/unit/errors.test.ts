import {
  ApiTimeoutError,
  StorageError,
  DatabaseConstraintError,
  formatTechnicalError,
  serializeError,
} from "@/lib/errors";

/**
 * Error Handling Tests
 * Per TESTING.md §3: Test error parsing into technical toast notifications
 */

describe("ApiTimeoutError", () => {
  it("constructs with url and timeout", () => {
    const err = new ApiTimeoutError("https://api.anthropic.com/v1/messages", 30000);
    expect(err.name).toBe("ApiTimeoutError");
    expect(err.url).toBe("https://api.anthropic.com/v1/messages");
    expect(err.timeoutMs).toBe(30000);
    expect(err.message).toContain("timed out");
    expect(err.message).toContain("30000ms");
  });
});

describe("StorageError", () => {
  it("constructs with provider and operation", () => {
    const err = new StorageError("supabase", "upload", "Bucket not found");
    expect(err.name).toBe("StorageError");
    expect(err.provider).toBe("supabase");
    expect(err.operation).toBe("upload");
    expect(err.originalError).toBe("Bucket not found");
  });
});

describe("DatabaseConstraintError", () => {
  it("constructs with constraint details", () => {
    const err = new DatabaseConstraintError(
      "projects_name_unique",
      "name",
      "duplicate key value violates unique constraint"
    );
    expect(err.name).toBe("DatabaseConstraintError");
    expect(err.constraintName).toBe("projects_name_unique");
    expect(err.field).toBe("name");
    expect(err.message).toContain("projects_name_unique");
  });
});

describe("formatTechnicalError", () => {
  it("formats ApiTimeoutError as retryable", () => {
    const err = new ApiTimeoutError("https://api.example.com", 5000);
    const formatted = formatTechnicalError(err);

    expect(formatted.title).toBe("API Timeout");
    expect(formatted.message).toContain("api.example.com");
    expect(formatted.message).toContain("5000ms");
    expect(formatted.isRetryable).toBe(true);
  });

  it("formats StorageError — upload is retryable", () => {
    const err = new StorageError("firebase", "upload", "Network error");
    const formatted = formatTechnicalError(err);

    expect(formatted.title).toContain("firebase");
    expect(formatted.isRetryable).toBe(true);
  });

  it("formats StorageError — delete is NOT retryable", () => {
    const err = new StorageError("supabase", "delete", "Not found");
    const formatted = formatTechnicalError(err);

    expect(formatted.isRetryable).toBe(false);
  });

  it("formats DatabaseConstraintError as not retryable", () => {
    const err = new DatabaseConstraintError("fk_project", "project_id", "FK violation");
    const formatted = formatTechnicalError(err);

    expect(formatted.title).toBe("Database Constraint Violation");
    expect(formatted.message).toContain("project_id");
    expect(formatted.isRetryable).toBe(false);
  });

  it("extracts HTTP status codes from generic errors", () => {
    const err = new Error("Request failed with status 429: Too Many Requests");
    const formatted = formatTechnicalError(err);

    expect(formatted.status).toBe(429);
    expect(formatted.isRetryable).toBe(true);
  });

  it("marks 500+ errors as retryable", () => {
    const err = new Error("Server error 503");
    const formatted = formatTechnicalError(err);

    expect(formatted.status).toBe(503);
    expect(formatted.isRetryable).toBe(true);
  });

  it("marks 400-level errors (not 429) as NOT retryable", () => {
    const err = new Error("Bad request 400");
    const formatted = formatTechnicalError(err);

    expect(formatted.status).toBe(400);
    expect(formatted.isRetryable).toBe(false);
  });

  it("handles unknown error types", () => {
    const formatted = formatTechnicalError("string error");
    expect(formatted.title).toBe("Unknown Error");
    expect(formatted.message).toBe("string error");
    expect(formatted.isRetryable).toBe(false);
  });

  it("handles null/undefined", () => {
    const formatted = formatTechnicalError(null);
    expect(formatted.title).toBe("Unknown Error");
    expect(formatted.isRetryable).toBe(false);
  });
});

describe("serializeError", () => {
  it("returns string error + isRetryable flag", () => {
    const err = new ApiTimeoutError("https://api.test.com", 10000);
    const serialized = serializeError(err);

    expect(typeof serialized.error).toBe("string");
    expect(serialized.isRetryable).toBe(true);
    expect(serialized.error).toContain("API Timeout");
  });

  it("never returns raw error objects", () => {
    const err = new Error("test");
    const serialized = serializeError(err);

    // Serialized output should only contain primitive values
    expect(typeof serialized.error).toBe("string");
    expect(typeof serialized.isRetryable).toBe("boolean");
    expect(
      serialized.status === undefined || typeof serialized.status === "number"
    ).toBe(true);
  });
});
