/**
 * Fetch Utilities for External API Calls
 * Per TECH_STACK.md: AbortController with 30s timeout, exponential backoff on 429/5xx
 * Per SKILLS.md: Server-side only
 */

/**
 * Custom error for API timeouts
 */
export class ApiTimeoutError extends Error {
  constructor(url: string, timeoutMs: number) {
    super(`API request to ${url} timed out after ${timeoutMs}ms`);
    this.name = "ApiTimeoutError";
  }
}

/**
 * Custom error for API failures with status codes
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly statusText: string;
  public readonly rawBody: string;

  constructor(status: number, statusText: string, rawBody: string) {
    super(`API error ${status} ${statusText}: ${rawBody}`);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.rawBody = rawBody;
  }
}

/**
 * Determines if an HTTP status code is retryable
 * Per TECH_STACK.md: Retry on 429 and 5xx only
 */
export function isRetryable(statusCode: number): boolean {
  return statusCode === 429 || statusCode >= 500;
}

/**
 * Wraps native fetch with AbortController timeout
 * Per TECH_STACK.md: Strict 30-second timeout
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 30000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiTimeoutError(url, timeoutMs);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetch with exponential backoff retry
 * Per TECH_STACK.md: 3-attempt exponential backoff on 429/5xx
 * Does NOT retry 4xx client errors (except 429)
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  config: {
    maxRetries?: number;
    timeoutMs?: number;
    initialDelayMs?: number;
  } = {}
): Promise<Response> {
  const { maxRetries = 3, timeoutMs = 30000, initialDelayMs = 1000 } = config;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, options, timeoutMs);

      // If successful or non-retryable error, return immediately
      if (response.ok || !isRetryable(response.status)) {
        return response;
      }

      // Retryable status — read body for error context
      const body = await response.text();
      lastError = new ApiError(response.status, response.statusText, body);

      // Wait with exponential backoff before retry
      if (attempt < maxRetries - 1) {
        const delay = initialDelayMs * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Only retry on timeout errors
      if (!(error instanceof ApiTimeoutError) && attempt < maxRetries - 1) {
        const delay = initialDelayMs * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else if (attempt === maxRetries - 1) {
        throw lastError;
      }
    }
  }

  throw lastError || new Error("Max retries exceeded");
}
