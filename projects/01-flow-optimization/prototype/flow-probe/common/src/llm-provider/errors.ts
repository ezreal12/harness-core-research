/*
 * errors.ts — typed error hierarchy for LLM provider failures.
 *
 * `LLMError` is the base class; `LLMAuthError` (401/403) and
 * `LLMRateLimitError` (429) are the two most common cases adapters
 * want to distinguish for retry / user-facing messages.
 *
 * Note: we deliberately avoid TypeScript "parameter properties"
 * (`constructor(public readonly foo: T)`) because Node 24's
 * `--experimental-strip-types` doesn't support that syntax. We
 * declare fields explicitly in the body instead.
 */

export class LLMError extends Error {
  readonly status?: number;
  readonly provider?: string;
  readonly raw?: unknown;

  constructor(
    message: string,
    status?: number,
    provider?: string,
    raw?: unknown,
  ) {
    super(message);
    this.name = "LLMError";
    this.status = status;
    this.provider = provider;
    this.raw = raw;
  }
}

export class LLMAuthError extends LLMError {
  constructor(
    message: string,
    status?: number,
    provider?: string,
    raw?: unknown,
  ) {
    super(message, status, provider, raw);
    this.name = "LLMAuthError";
  }
}

export class LLMRateLimitError extends LLMError {
  constructor(
    message: string,
    status?: number,
    provider?: string,
    raw?: unknown,
  ) {
    super(message, status, provider, raw);
    this.name = "LLMRateLimitError";
  }
}
