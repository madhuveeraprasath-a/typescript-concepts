"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo helpers (simulating what strict flags catch) ─────────────────────────

// strictNullChecks
function greetStrict(name: string): string {
  return `Hello, ${name.toUpperCase()}!`;
}

// noImplicitAny — explicit params required
function doubleExplicit(x: number): number {
  return x * 2;
}

// strictFunctionTypes — contravariance
type Handler = (event: MouseEvent) => void;
type GenericHandler = (event: Event) => void;
// GenericHandler is assignable to Handler (contravariant) ✅
// Handler is NOT assignable to GenericHandler ❌

// noUncheckedIndexedAccess simulation
function safeGet(arr: number[], index: number): number | undefined {
  return arr[index]; // With noUncheckedIndexedAccess this is number | undefined
}

const strictFlags = [
  {
    flag: "strictNullChecks",
    group: "strict",
    description: "null and undefined are NOT assignable to other types",
    caughtError: "const x: string = null",
    explanation: "Without this, null/undefined can be assigned to any type, causing runtime crashes.",
    example: `// Without strictNullChecks:
let name: string = null;    // ✅ no error
name.toUpperCase();          // 💥 runtime: Cannot read properties of null

// With strictNullChecks:
let name: string = null;    // ❌ Type 'null' is not assignable to type 'string'
let name: string | null = null; // ✅ explicit null handling`,
  },
  {
    flag: "noImplicitAny",
    group: "strict",
    description: "Parameters/variables must have explicit types (no implicit any)",
    caughtError: "function f(x) { return x }",
    explanation: "Without this, untyped parameters silently become any, defeating the purpose of TypeScript.",
    example: `// Without noImplicitAny:
function greet(name) {    // name is implicitly any
  return name.toUpperCase(); // no error — but what if name is a number?
}

// With noImplicitAny:
function greet(name) {    // ❌ Parameter 'name' implicitly has an 'any' type
function greet(name: string) { // ✅ explicit type required`,
  },
  {
    flag: "strictFunctionTypes",
    group: "strict",
    description: "Function parameter types are checked contravariantly",
    caughtError: "const h: Handler = (e: MouseEvent) => {}; const g: GenericHandler = h;",
    explanation: "Prevents assigning a handler that expects a specific event subtype where a generic handler is expected.",
    example: `type Handler       = (event: MouseEvent) => void;
type GenericHandler = (event: Event) => void;

// Without strictFunctionTypes: both directions allowed (unsafe)
// With strictFunctionTypes:
const specific: Handler = (e: MouseEvent) => e.clientX; // ✅
const generic: GenericHandler = specific; // ❌ MouseEvent is not Event
// Because: if called with a plain Event, specific handler would break

// Safe direction (contravariance):
const gen: GenericHandler = (e: Event) => e.type; // ✅
const spec: Handler = gen; // ✅ GenericHandler → Handler is safe`,
  },
  {
    flag: "strictBindCallApply",
    group: "strict",
    description: "bind/call/apply are type-checked against the function signature",
    caughtError: 'fn.call(null, "wrong", "extra")',
    explanation: "Without this, .bind/.call/.apply accept any arguments with no type checking.",
    example: `function add(a: number, b: number): number { return a + b; }

// Without strictBindCallApply:
add.call(null, "a", "b") // No error — but runtime NaN

// With strictBindCallApply:
add.call(null, "a", "b") // ❌ Argument of type 'string' is not assignable to 'number'
add.call(null, 1, 2)     // ✅`,
  },
  {
    flag: "strictPropertyInitialization",
    group: "strict",
    description: "Class properties must be initialized in the constructor",
    caughtError: "class Foo { name: string; }",
    explanation: "Without this, class properties can be undefined at runtime even though their type says otherwise.",
    example: `// Without strictPropertyInitialization:
class User {
  name: string;  // No error — but name is undefined at runtime!
}
new User().name.toUpperCase(); // 💥 crash

// With strictPropertyInitialization:
class User {
  name: string;  // ❌ Property 'name' has no initializer
  name: string = "default"; // ✅
  constructor(name: string) { this.name = name; } // ✅`,
  },
  {
    flag: "noUncheckedIndexedAccess",
    group: "extra",
    description: "Array index / index signature access returns T | undefined",
    caughtError: "const x: number = arr[99]",
    explanation: "Without this, arr[i] is typed as T even if the index is out of bounds — a common source of undefined bugs.",
    example: `const arr = [1, 2, 3];

// Without noUncheckedIndexedAccess:
const x = arr[99]; // type: number (but runtime: undefined!)
x.toFixed(2);      // 💥 crash

// With noUncheckedIndexedAccess:
const x = arr[99]; // type: number | undefined ✅
if (x !== undefined) x.toFixed(2); // ✅ forced to check

// Same for index signatures:
const map: Record<string, number> = {};
const val = map["key"]; // number | undefined ✅`,
  },
  {
    flag: "noImplicitReturns",
    group: "extra",
    description: "All code paths in a function must return a value",
    caughtError: "function f(x: boolean): string { if (x) return 'yes'; }",
    explanation: "Without this, a function branch that falls off the end implicitly returns undefined — even if the return type says otherwise.",
    example: `// Without noImplicitReturns:
function getLabel(active: boolean): string {
  if (active) return "active";
  // implicit return undefined — runtime bug!
}

// With noImplicitReturns:
function getLabel(active: boolean): string {
  if (active) return "active";
  // ❌ Not all code paths return a value
  return "inactive"; // ✅`,
  },
  {
    flag: "exactOptionalPropertyTypes",
    group: "extra",
    description: "Optional props can't be set to undefined explicitly",
    caughtError: "const x: { a?: string } = { a: undefined }",
    explanation: "Without this, optional properties and undefined-typed properties are treated the same — which breaks object spread and presence checks.",
    example: `// Without exactOptionalPropertyTypes:
interface Config { debug?: boolean }
const c: Config = { debug: undefined }; // ✅ (but weird)

// With exactOptionalPropertyTypes:
const c: Config = { debug: undefined };
// ❌ Type 'undefined' is not assignable to type 'boolean'
// Optional means the key can be ABSENT — not set to undefined

const c: Config = {};              // ✅ key absent
const c: Config = { debug: true }; // ✅ key present with value`,
  },
];

export default function StrictModePage() {
  const [activeFlag, setActiveFlag] = useState(strictFlags[0].flag);
  const [showAll, setShowAll] = useState(false);

  const selectedFlag = strictFlags.find((f) => f.flag === activeFlag) ?? strictFlags[0];
  const strictGroup = strictFlags.filter((f) => f.group === "strict");
  const extraGroup = strictFlags.filter((f) => f.group === "extra");

  // Live demos
  const greetResult = greetStrict("world");
  const doubleResult = doubleExplicit(21);
  const safeResult = safeGet([10, 20, 30], 99);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">⚡ Strict Mode</h1>
      <p className="text-slate-400 mb-8">
        TypeScript's strict flags catch entire categories of bugs at compile time. Enabling{" "}
        <code className="text-blue-300">"strict": true</code> in tsconfig activates all strict checks at once.
        Individual flags can also be enabled independently.
      </p>

      {/* ── tsconfig ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. tsconfig.json — Strict Settings</h2>
        <p className="text-slate-400 text-sm mb-3">
          <code className="text-blue-300">"strict": true</code> is a shorthand that enables 6 flags.
          Additional flags beyond strict must be enabled individually.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`{
  "compilerOptions": {
    // ── Shorthand (enables the 6 flags below) ──
    "strict": true,

    // ── The 6 flags "strict" enables ──
    "strictNullChecks": true,          // null/undefined not assignable to other types
    "noImplicitAny": true,             // no implicit any on parameters
    "strictFunctionTypes": true,       // contravariant function params
    "strictBindCallApply": true,       // typed .bind/.call/.apply
    "strictPropertyInitialization": true, // class props must be initialized
    "useUnknownInCatchVariables": true,   // catch (e) — e is unknown, not any

    // ── Extra flags beyond strict (highly recommended) ──
    "noUncheckedIndexedAccess": true,  // arr[i] is T | undefined
    "noImplicitReturns": true,         // all paths must return
    "noFallthroughCasesInSwitch": true,// switch fallthrough is an error
    "exactOptionalPropertyTypes": true,// optional ≠ | undefined
    "noImplicitOverride": true         // must use override keyword
  }
}`}</pre>
      </section>

      {/* ── Live examples ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. Live Demos — What Strict Enables</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
            <div className="text-blue-400 font-semibold mb-2">strictNullChecks</div>
            <div className="text-slate-400 mb-2">greetStrict("world"):</div>
            <div className="text-blue-300 font-mono">{greetResult}</div>
            <div className="text-slate-500 text-xs mt-2">name must be string — null rejected at compile time</div>
          </div>
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
            <div className="text-blue-400 font-semibold mb-2">noImplicitAny</div>
            <div className="text-slate-400 mb-2">doubleExplicit(21):</div>
            <div className="text-blue-300 font-mono">{doubleResult}</div>
            <div className="text-slate-500 text-xs mt-2">x: number required — no implicit any allowed</div>
          </div>
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
            <div className="text-blue-400 font-semibold mb-2">noUncheckedIndexedAccess</div>
            <div className="text-slate-400 mb-2">safeGet([10,20,30], 99):</div>
            <div className="text-blue-300 font-mono">{String(safeResult)}</div>
            <div className="text-slate-500 text-xs mt-2">Type is number | undefined — must check before use</div>
          </div>
        </div>
      </section>

      {/* ── Interactive: flag explorer ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Interactive: Strict Flag Explorer</h2>
        <div className="mb-3">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Included in "strict": true</div>
          <div className="flex gap-2 flex-wrap mb-4">
            {strictGroup.map((f) => (
              <button
                key={f.flag}
                onClick={() => setActiveFlag(f.flag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                  activeFlag === f.flag
                    ? "bg-blue-500 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {f.flag}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Extra flags (beyond strict)</div>
          <div className="flex gap-2 flex-wrap">
            {extraGroup.map((f) => (
              <button
                key={f.flag}
                onClick={() => setActiveFlag(f.flag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                  activeFlag === f.flag
                    ? "bg-blue-500 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600 border border-slate-600"
                }`}
              >
                {f.flag}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
            <code className="text-blue-300 font-semibold text-sm">{selectedFlag.flag}</code>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
              selectedFlag.group === "strict" ? "bg-blue-900 text-blue-300" : "bg-slate-700 text-slate-400"
            }`}>
              {selectedFlag.group === "strict" ? 'in "strict": true' : "extra flag"}
            </span>
          </div>
          <p className="text-slate-300 text-sm mb-3">{selectedFlag.description}</p>
          <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 mb-3">
            <div className="text-xs text-slate-500 mb-1">Why it matters:</div>
            <p className="text-slate-400 text-xs">{selectedFlag.explanation}</p>
          </div>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700">
            {selectedFlag.example}
          </pre>
        </div>
      </section>

      {/* ── All flags table ── */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold text-white">4. All Strict Flags — Quick Reference</h2>
          <button
            onClick={() => setShowAll((v) => !v)}
            className="text-blue-400 text-sm hover:underline"
          >
            {showAll ? "Collapse" : "Expand table"}
          </button>
        </div>
        {showAll && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-3 py-2 border border-slate-700">Flag</th>
                  <th className="text-left px-3 py-2 border border-slate-700">Group</th>
                  <th className="text-left px-3 py-2 border border-slate-700">What it catches</th>
                </tr>
              </thead>
              <tbody>
                {strictFlags.map((f) => (
                  <tr key={f.flag} className="border-b border-slate-700 hover:bg-slate-800 cursor-pointer"
                    onClick={() => setActiveFlag(f.flag)}>
                    <td className="px-3 py-2 border border-slate-700 font-mono text-blue-300 text-xs">{f.flag}</td>
                    <td className="px-3 py-2 border border-slate-700 text-xs text-slate-500">
                      {f.group === "strict" ? '"strict": true' : "extra"}
                    </td>
                    <td className="px-3 py-2 border border-slate-700 text-xs text-slate-400">{f.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!showAll && (
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm text-slate-400">
            Click "Expand table" to see all {strictFlags.length} flags. Click any flag button above to explore details.
          </div>
        )}
      </section>

      {/* ── Demo 4: strictNullChecks depth ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">5. <code className="text-blue-300">strictNullChecks</code> — The Most Impactful Flag</h2>
        <p className="text-slate-400 text-sm mb-3">
          This single flag eliminates an entire class of runtime errors — null/undefined crashes.
          Without it, TypeScript essentially doesn't check nullable values at all.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// Without strictNullChecks — anything is nullable silently:
function getUser(): User { return null as User; } // No error!
getUser().name; // 💥 runtime crash

// With strictNullChecks — you must handle null:
function getUser(): User | null { return null; }
const user = getUser();
user.name;              // ❌ user might be null
user?.name;             // ✅ optional chaining
if (user) user.name;    // ✅ type guard

// Also affects:
function greet(name?: string) {
  // name is string | undefined here
  name.toUpperCase();   // ❌ might be undefined
  name?.toUpperCase();  // ✅
  name!.toUpperCase();  // ✅ non-null assertion (use carefully)
}`}</pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">"strict": true is a shorthand</strong> for 6 specific flags. If you set it and then also set a flag it covers, the explicit flag overrides it (you can selectively disable one).</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">strictNullChecks is the most impactful</strong> — it changes the fundamental assignability of null/undefined and affects every function signature. Enable it first in a migration.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">noUncheckedIndexedAccess</strong> is NOT included in <code>strict: true</code> — but highly recommended. It makes array and map access return <code>T | undefined</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Migrating a large codebase:</strong> Enable flags one at a time. Start with <code>noImplicitAny</code> (easiest to fix), then <code>strictNullChecks</code> (most impactful).</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">strictFunctionTypes</strong> enforces contravariance for function params — a listener that handles only <code>MouseEvent</code> cannot be used where any <code>Event</code> handler is expected.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Always enable <code className="text-blue-300">"strict": true</code> in tsconfig — it enables all strict checks
        at once. The most impactful are <code className="text-blue-300">strictNullChecks</code> (eliminates null/undefined bugs)
        and <code className="text-blue-300">noImplicitAny</code> (forces explicit types everywhere). Also add{" "}
        <code className="text-blue-300">noUncheckedIndexedAccess</code> for safe array/map access.
      </div>
    </div>
  );
}
