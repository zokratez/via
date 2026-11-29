// Property tests for SAM-46 macro math (fix commits 1e7a201, 12824c8).
import test from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import {
  calculateGoalAwareMacros,
  deriveNutritionTargets,
} from "../src/lib/nutrition/targets.ts";

const goal = fc.constantFrom<"lose" | "maintain" | "gain">("lose", "maintain", "gain");
const kg = fc.double({ min: 35, max: 250, noNaN: true });

test("macros: 4P + 4C + 9F equals the calorie target, all grams >= 0", () => {
  fc.assert(
    fc.property(fc.integer({ min: 1200, max: 5000 }), kg, fc.option(kg), goal, (cal, w, g, gt) => {
      const m = calculateGoalAwareMacros({
        calorieTarget: cal,
        currentWeightKg: w,
        goalWeightKg: g,
        goalType: gt,
      });
      assert.equal(m.protein * 4 + m.carbs * 4 + m.fat * 9, cal);
      assert.ok(m.protein >= 0 && m.carbs >= 0 && m.fat >= 0);
      assert.ok([m.protein, m.carbs, m.fat].every(Number.isInteger));
    }),
    { numRuns: 5000, seed: 42 },
  );
});

test("derived targets: every number is finite and >= 0 for any body inputs", () => {
  fc.assert(
    fc.property(
      fc.constantFrom("male", "female", "other", null),
      fc.option(fc.integer({ min: 13, max: 100 })),
      fc.option(fc.double({ min: 120, max: 220, noNaN: true })),
      fc.option(kg),
      goal,
      (sex, age, heightCm, weightKg, goalType) => {
        const d = deriveNutritionTargets({
          sex: sex as "male" | "female" | "other" | null,
          age,
          heightCm,
          weightKg,
          goalWeightKg: null,
          goalType,
        } as Parameters<typeof deriveNutritionTargets>[0]);
        const vals = Object.values(d.targets).filter((v) => v !== null) as number[];
        for (const v of vals) assert.ok(Number.isFinite(v) && v >= 0, `bad value ${v}`);
      },
    ),
    { numRuns: 5000, seed: 7 },
  );
});
