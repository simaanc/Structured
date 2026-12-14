// utils/cookieStorage.ts
import { Params } from "../types/types";
import { sanitizeParams } from "./paramValidation";

// Cookie name constants
const PARAMS_COOKIE_NAME = "structured_params";
const COOKIE_EXPIRY_DAYS = 90; // Cookie will persist for 90 days

/**
 * Check if code is running in browser environment
 */
export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/**
 * Save params to browser cookies
 */
export function saveParamsToCookies(params: Params): void {
  if (!isBrowser()) return; // Skip if not in browser

  try {
    // Stringify the params object to JSON
    const serializedParams = JSON.stringify(params);

    // Calculate expiry date
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + COOKIE_EXPIRY_DAYS);

    // Set the cookie with the serialized params
    document.cookie = `${PARAMS_COOKIE_NAME}=${encodeURIComponent(
      serializedParams,
    )};expires=${expiryDate.toUTCString()};path=/;SameSite=Strict`;
  } catch (error) {
    console.error("Failed to save params to cookies:", error);
  }
}

/**
 * Load params from browser cookies
 * @returns The stored params or null if not found or invalid
 */
export function loadParamsFromCookies(): Params | null {
  if (!isBrowser()) return null; // Skip if not in browser

  try {
    // Find our cookie. Split on the first "=" only, so values containing "=" stay whole.
    let serializedParams: string | undefined;
    for (const cookie of document.cookie.split(";")) {
      const separator = cookie.indexOf("=");
      if (separator === -1) continue;
      if (cookie.slice(0, separator).trim() === PARAMS_COOKIE_NAME) {
        serializedParams = cookie.slice(separator + 1);
        break;
      }
    }

    if (!serializedParams) {
      return null;
    }

    // Parse, validate and clamp the stored params; a bad cookie falls back to defaults
    return sanitizeParams(JSON.parse(decodeURIComponent(serializedParams)));
  } catch (error) {
    console.warn("Ignoring invalid params cookie, using defaults:", error);
    return null;
  }
}

/**
 * Clear the params cookie
 */
export function clearParamsCookie(): void {
  if (!isBrowser()) return; // Skip if not in browser

  // Set cookie with past expiry date to delete it
  document.cookie = `${PARAMS_COOKIE_NAME}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Strict`;
}
