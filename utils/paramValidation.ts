// utils/paramValidation.ts
import { Params } from "../types/types";

type NumericKey = Exclude<keyof Params, "toggleFlags">;
type ToggleKey = keyof Params["toggleFlags"];

/**
 * Allowed range for every numeric parameter. The control sliders use the same
 * ranges, so anything outside them can only come from a hand-edited seed or
 * cookie. Clamping matters most for `gens` and `complexity`: L-System strings
 * grow exponentially with iterations, so an unbounded value freezes the tab.
 */
export const PARAM_LIMITS: Record<NumericKey, { min: number; max: number }> = {
  gens: { min: 1, max: 10 },
  complexity: { min: 1, max: 2000 },
  axiomAmount: { min: 1, max: 10 },
  thetaDeg: { min: 0, max: 360 },
  scatter: { min: 0, max: 100 },
  startLength: { min: 10, max: 1000 },
  widthRatio: { min: 0, max: 5 },
  heightRatio: { min: 0, max: 5 },
  minSizeMultiplier: { min: 0.01, max: 5 },
  maxSizeMultiplier: { min: 0.01, max: 5 },
  lerpFrequency: { min: 0, max: 20 },
  opacity: { min: 0, max: 255 },
  alpha: { min: 0, max: 255 },
  strokeWeight: { min: 1, max: 10 },
  startHue: { min: 0, max: 360 },
  startSat: { min: 0, max: 100 },
  startBri: { min: 0, max: 100 },
};

const NUMERIC_KEYS = Object.keys(PARAM_LIMITS) as NumericKey[];

const TOGGLE_KEYS: ToggleKey[] = [
  "line",
  "square",
  "circle",
  "triangle",
  "hex",
  "cube",
  "squareFill",
  "circleFill",
  "triangleFill",
  "hexFill",
  "cubeFill",
];

/** Keys that are always whole numbers: they count iterations or primitives. */
const INTEGER_KEYS: ReadonlySet<NumericKey> = new Set([
  "gens",
  "complexity",
  "axiomAmount",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Checks untrusted input (a decoded seed or a stored cookie) and returns a
 * clean Params object, or throws describing the first problem found.
 * Numbers are clamped to PARAM_LIMITS and unknown keys are dropped.
 */
export function sanitizeParams(raw: unknown): Params {
  if (!isRecord(raw)) {
    throw new Error("params is not an object");
  }

  const numeric = {} as Record<NumericKey, number>;
  for (const key of NUMERIC_KEYS) {
    const value = raw[key];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error(`missing or invalid property ${key}`);
    }
    const { min, max } = PARAM_LIMITS[key];
    const clamped = Math.min(max, Math.max(min, value));
    numeric[key] = INTEGER_KEYS.has(key) ? Math.round(clamped) : clamped;
  }

  const rawFlags = raw.toggleFlags;
  if (!isRecord(rawFlags)) {
    throw new Error("missing or invalid toggleFlags");
  }

  const toggleFlags = {} as Params["toggleFlags"];
  for (const flag of TOGGLE_KEYS) {
    const value = rawFlags[flag];
    if (typeof value !== "boolean") {
      throw new Error(`missing or invalid toggle flag ${flag}`);
    }
    toggleFlags[flag] = value;
  }

  return { ...numeric, toggleFlags };
}
