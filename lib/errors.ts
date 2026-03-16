/**
 * Error Handling Utilities
 * Per USER_FLOWS.md §3: Developer-facing tool — raw data visibility  
 * Per BRAND_VOICE.md: Tech Zen error messaging
 */

/**
 * Structured error for API failures
 */
export class ApiTimeoutError extends Error {
  public readonly url: string;
  public readonly timeoutMs: number;

  constructor(url: string, timeoutMs: number) {
    super(`API request to ${url} timed out after ${timeoutMs}ms`);
    this.name = "ApiTimeoutError";
    this.url = url;
    this.timeoutMs = timeoutMs;
  }
}

/**
 * Structured error for storage operations
 */
export class StorageError extends Error {
  public readonly provider: "supabase" | "firebase";
  public readonly operation: string;
  public readonly originalError: string;

  constructor(
    provider: "supabase" | "firebase",
    operation: string,
    originalError: string
  ) {
    super(`${provider} ${operation} failed: ${originalError}`);
    this.name = "StorageError";
    this.provider = provider;
    this.operation = operation;
    this.originalError = originalError;
  }
}

/**
 * Structured error for database constraint violations
 */
export class DatabaseConstraintError extends Error {
  public readonly constraintName: string;
  public readonly field: string;
  public readonly sqlError: string;

  constructor(constraintName: string, field: string, sqlError: string) {
    super(`Database constraint "${constraintName}" violated on field "${field}": ${sqlError}`);
    this.name = "DatabaseConstraintError";
    this.constraintName = constraintName;
    this.field = field;
    this.sqlError = sqlError;
  }
}

/**
 * Format error for technical toast display
 * Per USER_FLOWS.md: Expose HTTP status codes and raw error messages
 */
export function formatTechnicalError(error: unknown): {
  title: string;
  message: string;
  status?: number;
  isRetryable: boolean;
} {
  if (error instanceof ApiTimeoutError) {
    return {
      title: "API Timeout",
      message: `Request to ${error.url} exceeded ${error.timeoutMs}ms. The Grid didn't flinch — try again.`,
      isRetryable: true,
    };
  }

  if (error instanceof StorageError) {
    return {
      title: `Storage Error (${error.provider})`,
      message: `${error.operation}: ${error.originalError}`,
      isRetryable: error.operation === "upload",
    };
  }

  if (error instanceof DatabaseConstraintError) {
    return {
      title: "Database Constraint Violation",
      message: `Field "${error.field}" — ${error.sqlError}`,
      isRetryable: false,
    };
  }

  // Generic error with status code extraction
  if (error instanceof Error) {
    const statusMatch = error.message.match(/(\d{3})/);
    const status = statusMatch ? parseInt(statusMatch[1], 10) : undefined;

    return {
      title: error.name || "Error",
      message: error.message,
      status,
      isRetryable: status ? status === 429 || status >= 500 : false,
    };
  }

  return {
    title: "Unknown Error",
    message: String(error),
    isRetryable: false,
  };
}

/**
 * Serialize error for passing from server to client
 * Per SKILLS.md: Never leak raw LLM outputs or API keys
 */
export function serializeError(error: unknown): {
  error: string;
  status?: number;
  isRetryable: boolean;
} {
  const formatted = formatTechnicalError(error);
  return {
    error: `${formatted.title}: ${formatted.message}`,
    status: formatted.status,
    isRetryable: formatted.isRetryable,
  };
}
