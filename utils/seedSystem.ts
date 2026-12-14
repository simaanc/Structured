// utils/seedSystem.ts
import seedrandom from "seedrandom";
import { Params } from "../types/types";
import { sanitizeParams } from "./paramValidation";

interface SeedData {
  params: Params;
  randomSeed: string; // String to seed the RNG
}

/** Longest random seed string accepted from a pasted seed code. */
const MAX_RANDOM_SEED_LENGTH = 64;

/** Longest seed code accepted, well above what encodeToSeed produces. */
const MAX_SEED_LENGTH = 4096;

/**
 * Encodes the current state of the app into a shareable text seed
 * that can be used to recreate the exact same image
 */
export function encodeToSeed(
  params: Params,
  existingRandomSeed?: string,
): string {
  // Use the existing random seed if provided, otherwise create a new one
  const randomSeed =
    existingRandomSeed || Math.random().toString(36).substring(2, 15);

  const seedData: SeedData = {
    params,
    randomSeed,
  };

  // Convert the seed data to a compact JSON string
  const jsonString = JSON.stringify(seedData);

  // Base64 encode the string for sharing
  return btoa(jsonString);
}

/**
 * Decodes a seed string back into seed data.
 * Seed codes are pasted by users, so the contents are validated and every
 * numeric parameter is clamped to its allowed range.
 */
export function decodeFromSeed(seed: string): SeedData | null {
  try {
    const trimmed = seed.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_SEED_LENGTH) {
      throw new Error("Invalid seed: empty or too long");
    }

    const parsed: unknown = JSON.parse(atob(trimmed));
    return validateSeedData(parsed);
  } catch (error) {
    console.error("Failed to decode seed:", error);
    return null;
  }
}

/**
 * Gets a seeded random number generator from the seed data
 */
export function getSeededRandom(randomSeed: string): () => number {
  return seedrandom(randomSeed);
}

/**
 * Validates a decoded seed object and returns a sanitized copy
 */
function validateSeedData(data: unknown): SeedData {
  if (typeof data !== "object" || data === null) {
    throw new Error("Invalid seed: not an object");
  }

  const { params, randomSeed } = data as Record<string, unknown>;

  if (
    typeof randomSeed !== "string" ||
    randomSeed.length === 0 ||
    randomSeed.length > MAX_RANDOM_SEED_LENGTH
  ) {
    throw new Error("Invalid seed: missing or invalid randomSeed");
  }

  try {
    return { params: sanitizeParams(params), randomSeed };
  } catch (error) {
    throw new Error(`Invalid seed: ${(error as Error).message}`);
  }
}
