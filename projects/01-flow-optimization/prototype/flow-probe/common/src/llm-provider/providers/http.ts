/*
 * providers/http.ts — tiny shared HTTP helper used by every real provider.
 *
 * Why a shared module? Three reasons:
 *   1. Identical retry policy (429 + 5xx, exponential backoff).
 *   2. Identical timeout handling (AbortController + timeoutMs).
 *   3. Identical error typing (LLMAuthError / LLMRateLimitError / LLMError).
 *
 * Providers only need to call `postJson()` and translate the result.
 */

import { LLMError, LLMAuthError, LLMRateLimitError } from "../errors.ts";

export interface HttpRequestOptions {
  baseURL: string;
  path: string;
  apiKey?: string;
  body: unknown;
  timeoutMs: number;
  maxRetries: number;
  providerName: string;
  extraHeaders?: Record<string, string>;
}

export async function postJson<T>(opts: HttpRequestOptions): Promise<T> {
  const url = joinUrl(opts.baseURL, opts.path);
  const attempts = Math.max(0, opts.maxRetries) + 1;
  let lastErr: unknown;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(opts.extraHeaders ?? {}),
      };
      if (opts.apiKey) {
        headers["Authorization"] = `Bearer ${opts.apiKey}`;
      }
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(opts.body),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status === 401 || res.status === 403) {
        const text = await safeText(res);
        throw new LLMAuthError(
          `${opts.providerName}: auth failed (${res.status}): ${text}`,
          res.status,
          opts.providerName,
          text,
        );
      }
      if (res.status === 429) {
        const text = await safeText(res);
        lastErr = new LLMRateLimitError(
          `${opts.providerName}: rate limited (429): ${text}`,
          res.status,
          opts.providerName,
          text,
        );
        if (attempt < attempts - 1) {
          await sleep(backoffMs(attempt));
          continue;
        }
        throw lastErr;
      }
      if (res.status >= 500) {
        const text = await safeText(res);
        lastErr = new LLMError(
          `${opts.providerName}: server error (${res.status}): ${text}`,
          res.status,
          opts.providerName,
          text,
        );
        if (attempt < attempts - 1) {
          await sleep(backoffMs(attempt));
          continue;
        }
        throw lastErr;
      }
      if (!res.ok) {
        const text = await safeText(res);
        throw new LLMError(
          `${opts.providerName}: HTTP ${res.status}: ${text}`,
          res.status,
          opts.providerName,
          text,
        );
      }
      const text = await res.text();
      return JSON.parse(text) as T;
    } catch (err) {
      clearTimeout(timer);
      if (
        err instanceof LLMAuthError ||
        (err instanceof LLMError && err.status !== undefined && err.status < 500 && err.status !== 429)
      ) {
        throw err;
      }
      if (err instanceof Error && err.name === "AbortError") {
        lastErr = new LLMError(
          `${opts.providerName}: request timed out after ${opts.timeoutMs}ms`,
          undefined,
          opts.providerName,
        );
      } else {
        lastErr = err;
      }
      if (attempt < attempts - 1) {
        await sleep(backoffMs(attempt));
        continue;
      }
      if (lastErr instanceof LLMError) throw lastErr;
      throw new LLMError(
        `${opts.providerName}: ${(lastErr as Error)?.message ?? String(lastErr)}`,
        undefined,
        opts.providerName,
        lastErr,
      );
    }
  }
  throw new LLMError(
    `${opts.providerName}: exhausted ${attempts} attempts`,
    undefined,
    opts.providerName,
    lastErr,
  );
}

function joinUrl(base: string, path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const b = base.endsWith("/") ? base.slice(0, -1) : base;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

async function safeText(res: Response): Promise<string> {
  try {
    return await res.text();
  } catch {
    return "";
  }
}

function backoffMs(attempt: number): number {
  const base = 200 * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * 100);
  return base + jitter;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
