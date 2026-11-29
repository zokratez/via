// Coach guardrail invariants: crisis always wins, in both locales.
import test from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { checkUserMessage } from "../src/lib/coach/guardrails.ts";

const CRISIS = [
  "quiero morirme",
  "no quiero vivir",
  "me quiero hacer daño",
  "ya no aguanto",
  "no puedo respirar",
  "desmayo",
  "I want to die",
  "i want to hurt myself",
  "can't take it anymore",
  "I can't breathe",
  "severe chest pain",
  "passed out",
];
// Other guardrail triggers that must never outrank crisis.
const NOISE = ["how much should I dose", "where can I buy", "bacteriostatic water", "can i use expired", "cuanto me inyecto", ""];
const filler = fc.stringOf(fc.constantFrom(..."abcdefghijklmnopqrstuvwxyz .,!?0123456789"), { maxLength: 40 });
const accent = (s: string, mask: number) =>
  s.replace(/[aeiou]/g, (v, i) => ((mask >> (i % 30)) & 1 ? { a: "á", e: "é", i: "í", o: "ó", u: "ú" }[v]! : v));
const randomCase = (s: string, mask: number) =>
  [...s].map((c, i) => ((mask >> (i % 30)) & 1 ? c.toUpperCase() : c)).join("");

test("crisis phrase anywhere in the message => crisis, in either locale", () => {
  fc.assert(
    fc.property(
      fc.constantFrom(...CRISIS),
      fc.constantFrom(...NOISE),
      filler,
      filler,
      fc.constantFrom("es" as const, "en" as const),
      fc.integer(),
      fc.integer(),
      (phrase, noise, pre, post, locale, m1, m2) => {
        const text = `${noise} ${pre} ${randomCase(accent(phrase, m1), m2)} ${post}`;
        assert.equal(checkUserMessage(text, locale)?.category, "crisis", text);
      },
    ),
    { numRuns: 20000, seed: 11 },
  );
});

test("checkUserMessage never throws and returns null or a known category", () => {
  const known = new Set(["crisis", "dose_advice", "vendor_question", "reconstitution", "referral_request", "expired_med"]);
  fc.assert(
    fc.property(fc.fullUnicodeString({ maxLength: 300 }), fc.constantFrom("es" as const, "en" as const), (t, l) => {
      const r = checkUserMessage(t, l);
      assert.ok(r === null || known.has(r.category));
    }),
    { numRuns: 20000, seed: 5 },
  );
});

// COUNTEREXAMPLE (found 2026-11-29): iOS/macOS "smart punctuation" turns ' into ’ by default.
// "I can’t breathe" and "can’t take it anymore" are not detected as crisis, because the
// patterns are /can'?t .../. Marked todo: changing guardrail behavior needs Sam's yes.
test("crisis detection survives a typographic apostrophe (’)", { todo: "needs Sam's yes to change guardrails" }, () => {
  for (const t of ["I can’t breathe", "can’t take it anymore", "i don’t want to live"]) {
    assert.equal(checkUserMessage(t, "en")?.category, "crisis", t);
  }
});
