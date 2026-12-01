"use client";

import { useState } from "react";
import Link from "next/link";

// ── Type-level computations (shown as code, results evaluated at runtime) ─────

// Demo 1: Basic conditional type
// type IsString<T> = T extends string ? "yes" : "no"
// IsString<string>  → "yes"
// IsString<number>  → "no"
// IsString<"hello"> → "yes"  (string literal extends string)

// Demo 2: Distributive conditional — distributes over unions
// type ToArray<T> = T extends any ? T[] : never
// ToArray<string | number>
//   → string extends any ? string[] : never  |  number extends any ? number[] : never
//   → string[] | number[]

// Demo 3: NonNullable<T>
// type NonNullable<T> = T extends null | undefined ? never : T
// NonNullable<string | null | undefined> → string

// Demo 4: Flatten<T>
// type Flatten<T> = T extends Array<infer I> ? I : T
// Flatten<string[]>        → string
// Flatten<number[]>        → number
// Flatten<string>          → string  (passthrough)
// Flatten<Array<string[]>> → string[]  (one level)

// ── Runtime simulation of type-level operations ───────────────────────────────
type PrimitiveLabel = "string" | "number" | "boolean" | "bigint" | "symbol" | "null" | "undefined" | "object" | "array" | "function";

function labelOf(val: unknown): PrimitiveLabel {
  if (val === null) return "null";
  if (Array.isArray(val)) return "array";
  return typeof val as PrimitiveLabel;
}

function simulateIsString(val: unknown): "yes" | "no" {
  return typeof val === "string" ? "yes" : "no";
}

function simulateIsArray(val: unknown): "yes" | "no" {
  return Array.isArray(val) ? "yes" : "no";
}

function simulateNonNullable(vals: Array<unknown>): Array<unknown> {
  return vals.filter((v) => v !== null && v !== undefined);
}

function simulateFlatten(val: unknown): unknown {
  if (Array.isArray(val)) return val[0] ?? "(empty)";
  return val;
}

// ── Union distribution examples ────────────────────────────────────────────────
const distributionExamples = [
  { input: "string | number", result: "string[] | number[]" },
  { input: "string | null | undefined", result: "string[] | null[] | undefined[]" },
  { input: "boolean", result: "boolean[]" },
];

// ── NonNullable examples ───────────────────────────────────────────────────────
const nonNullableExamples: Array<{ input: string; result: string }> = [
  { input: "string | null",             result: "string" },
  { input: "number | undefined",        result: "number" },
  { input: "string | null | undefined", result: "string" },
  { input: "null | undefined",          result: "never" },
];

// ── Flatten examples ──────────────────────────────────────────────────────────
const flattenExamples: Array<{ input: string; result: string }> = [
  { input: "string[]",         result: "string" },
  { input: "number[]",         result: "number" },
  { input: "string",           result: "string (passthrough)" },
  { input: "Array<string[]>",  result: "string[]" },
  { input: "boolean[][]",      result: "boolean[]" },
];

export default function ConditionalTypesPage() {
  const [inputValue, setInputValue] = useState<string>("hello");
  const [selectedDemo, setSelectedDemo] = useState<"isString" | "isArray" | "nonNullable" | "flatten">("isString");

  const parsedValue: unknown = (() => {
    if (inputValue === "null") return null;
    if (inputValue === "undefined") return undefined;
    if (inputValue === "true") return true;
    if (inputValue === "false") return false;
    const num = Number(inputValue);
    if (!isNaN(num) && inputValue.trim() !== "") return num;
    try { return JSON.parse(inputValue); } catch { return inputValue; }
  })();

  const demos = {
    isString: {
      label: "IsString<T>",
      result: simulateIsString(parsedValue),
      typeResult: `IsString<${labelOf(parsedValue)}> = "${simulateIsString(parsedValue)}"`,
    },
    isArray:  {
      label: "IsArray<T>",
      result: simulateIsArray(parsedValue),
      typeResult: `IsArray<${labelOf(parsedValue)}> = "${simulateIsArray(parsedValue)}"`,
    },
    nonNullable: {
      label: "NonNullable<T>",
      result: parsedValue === null || parsedValue === undefined ? "never" : labelOf(parsedValue),
      typeResult: parsedValue === null || parsedValue === undefined
        ? `NonNullable<${labelOf(parsedValue)}> = never`
        : `NonNullable<${labelOf(parsedValue)}> = ${labelOf(parsedValue)}`,
    },
    flatten: {
      label: "Flatten<T>",
      result: Array.isArray(parsedValue)
        ? String(simulateFlatten(parsedValue))
        : String(parsedValue),
      typeResult: Array.isArray(parsedValue)
        ? `Flatten<array> = element type`
        : `Flatten<${labelOf(parsedValue)}> = ${labelOf(parsedValue)}`,
    },
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">❓ Conditional Types</h1>
      <p className="text-slate-400 mb-8">
        Conditional types enable type-level if/else: <code className="text-blue-300">T extends U ? X : Y</code>.
        They distribute automatically over union types, and combined with <code className="text-blue-300">infer</code>,
        they let you extract parts of complex types.
      </p>

      {/* ── Demo 1: Basic conditional ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Basic Conditional Type</h2>
        <p className="text-slate-400 text-sm mb-3">
          The syntax mirrors a ternary expression but operates on types, not values.
          Think of <code className="text-blue-300">T extends U</code> as "is T assignable to U?".
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type IsString<T> = T extends string ? "yes" : "no";

// Resolved at compile time:
type A = IsString<string>;    // "yes"
type B = IsString<"hello">;   // "yes"  — literals extend their base type
type C = IsString<number>;    // "no"
type D = IsString<boolean>;   // "no"

// Can be nested:
type TypeName<T> =
  T extends string  ? "string"  :
  T extends number  ? "number"  :
  T extends boolean ? "boolean" :
  T extends null    ? "null"    :
  T extends undefined ? "undefined" : "object";`}</pre>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            ["IsString<string>", "yes"],
            ['IsString<"hello">', "yes"],
            ["IsString<number>", "no"],
            ["IsString<boolean>", "no"],
          ].map(([t, r]) => (
            <div key={t} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-center text-xs">
              <div className="text-slate-400 font-mono mb-1">{t}</div>
              <div className={`font-bold font-mono ${r === "yes" ? "text-blue-400" : "text-slate-500"}`}>"{r}"</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 2: Distributive conditional ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. Distributive Conditional Types</h2>
        <p className="text-slate-400 text-sm mb-3">
          When the checked type is a bare type parameter, the conditional type is <em>distributive</em> —
          it's applied to each member of a union separately and the results are unioned.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type ToArray<T> = T extends any ? T[] : never;

// Without distribution, you might expect: (string | number)[]
// With distribution, TypeScript evaluates each union member:
//   string extends any → string[]
//   number extends any → number[]
// Result: string[] | number[]  ← NOT (string | number)[]

type A = ToArray<string | number>;  // string[] | number[]
type B = ToArray<boolean>;          // boolean[]

// To PREVENT distribution, wrap in brackets:
type NoDistribute<T> = [T] extends [any] ? T[] : never;
// NoDistribute<string | number> → (string | number)[]  (not distributed)`}</pre>
        <div className="space-y-2">
          {distributionExamples.map(({ input, result }) => (
            <div key={input} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono">
              <span className="text-slate-400">ToArray&lt;{input}&gt; → </span>
              <span className="text-blue-400">{result}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 3: NonNullable ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. <code className="text-blue-300">NonNullable&lt;T&gt;</code> Implementation</h2>
        <p className="text-slate-400 text-sm mb-3">
          Conditional types distribute over unions, so mapping null/undefined to <code className="text-blue-300">never</code>
          effectively removes them. This is exactly how <code className="text-blue-300">NonNullable</code> is defined in TypeScript's lib.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// TypeScript's actual implementation:
type NonNullable<T> = T extends null | undefined ? never : T;

// Distributes over: string | null | undefined
//   string    extends null | undefined → string   (kept)
//   null      extends null | undefined → never    (removed)
//   undefined extends null | undefined → never    (removed)
// Result: string | never | never  simplifies to: string

type A = NonNullable<string | null>;             // string
type B = NonNullable<number | undefined>;         // number
type C = NonNullable<string | null | undefined>;  // string
type D = NonNullable<null | undefined>;           // never`}</pre>
        <div className="grid grid-cols-2 gap-2">
          {nonNullableExamples.map(({ input, result }) => (
            <div key={input} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono">
              <div className="text-slate-500 text-xs">NonNullable&lt;{input}&gt;</div>
              <div className={`font-bold mt-1 ${result === "never" ? "text-red-400" : "text-blue-400"}`}>{result}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 4: infer + Flatten ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. <code className="text-blue-300">infer</code> — Extract the Element Type of an Array</h2>
        <p className="text-slate-400 text-sm mb-3">
          The <code className="text-blue-300">infer</code> keyword introduces a type variable within the extends clause.
          TypeScript infers what that variable must be to make the condition true.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// If T is an array, infer its element type as I; otherwise, return T as-is:
type Flatten<T> = T extends Array<infer I> ? I : T;

type A = Flatten<string[]>;         // string
type B = Flatten<number[]>;         // number
type C = Flatten<string>;           // string  (not an array → passthrough)
type D = Flatten<Array<string[]>>;  // string[]  (one level only)

// Same pattern used by built-in utility types:
type ReturnType<T extends (...args: any) => any> =
  T extends (...args: any) => infer R ? R : never;

type Parameters<T extends (...args: any) => any> =
  T extends (...args: infer P) => any ? P : never;`}</pre>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {flattenExamples.map(({ input, result }) => (
            <div key={input} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-xs font-mono">
              <div className="text-slate-400 mb-1">Flatten&lt;{input}&gt;</div>
              <div className="text-blue-400 font-bold">→ {result}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Conditional type patterns ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">5. Practical Patterns</h2>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700">{`// Deep flatten:
type DeepFlatten<T> = T extends Array<infer I> ? DeepFlatten<I> : T;
// DeepFlatten<string[][][]> → string

// Unwrap Promise:
type Awaited<T> = T extends Promise<infer R> ? Awaited<R> : T;
// Awaited<Promise<Promise<string>>> → string  (recursive)

// Extract function argument types:
type FirstArg<T extends (...args: any[]) => any> =
  T extends (first: infer F, ...rest: any[]) => any ? F : never;
// FirstArg<(x: number, y: string) => void> → number

// If-then-else chain (like switch on types):
type JsonPrimitive<T> =
  T extends string  ? string  :
  T extends number  ? number  :
  T extends boolean ? boolean :
  never;

// Prevent distribution with tuple wrapper:
type IsUnion<T, U = T> = [T] extends [U] ? false : true;
// IsUnion<string | number> → true
// IsUnion<string>          → false`}</pre>
      </section>

      {/* ── Interactive ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">6. Interactive: Simulate Conditional Types</h2>
        <p className="text-slate-400 text-sm mb-3">
          Type a value to see how different conditional type checks resolve at runtime.
          Try: <code className="text-blue-300">hello</code>, <code className="text-blue-300">42</code>,
          <code className="text-blue-300"> null</code>, <code className="text-blue-300">true</code>,
          <code className="text-blue-300"> [1,2,3]</code>.
        </p>
        <div className="flex gap-2 mb-4 flex-wrap">
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 min-w-48 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
            placeholder="Enter a value..."
          />
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(demos) as Array<keyof typeof demos>).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedDemo(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${selectedDemo === key ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}
            >
              {demos[key].label}
            </button>
          ))}
        </div>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 text-sm font-mono space-y-2">
          <div><span className="text-slate-400">input value: </span><span className="text-blue-400">{JSON.stringify(parsedValue)}</span></div>
          <div><span className="text-slate-400">runtime type: </span><span className="text-blue-400">{labelOf(parsedValue)}</span></div>
          <div className="pt-2 border-t border-slate-700">
            <span className="text-blue-300">{demos[selectedDemo].typeResult}</span>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs text-slate-500 mb-2 font-semibold">NonNullable simulation on a mixed array:</div>
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono">
            <div className="text-slate-400 mb-1">Input: [1, null, "hello", undefined, true, null]</div>
            <div className="text-blue-400">
              NonNullable result: [{simulateNonNullable([1, null, "hello", undefined, true, null]).map(String).join(", ")}]
            </div>
          </div>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Distribution</strong> only happens when the checked type is a <em>bare type parameter</em>. Wrapping in a tuple (<code>[T] extends [U]</code>) prevents distribution — useful for union detection.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200"><code>infer</code></strong> can only appear in the extends clause of a conditional type. It introduces a type variable TypeScript fills in by pattern-matching.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Mapping to <code>never</code></strong> combined with distribution is how <code>Exclude&lt;T, U&gt;</code> works: <code>T extends U ? never : T</code> removes all U members from union T.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Circular/recursive</strong> conditional types (like <code>Awaited</code> and <code>DeepFlatten</code>) are supported since TypeScript 4.1 with lazy evaluation.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Practical uses:</strong> <code>ReturnType</code>, <code>Parameters</code>, <code>Awaited</code>, <code>NonNullable</code>, <code>Exclude</code>, <code>Extract</code>, and <code>InstanceType</code> are all conditional types in TypeScript's standard library.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Conditional types enable type-level if/else. They distribute automatically over union types —
        each union member is evaluated separately and the results are re-unioned.
        Combined with <code className="text-blue-300">infer</code>, they let you extract parts of complex types,
        which is how <code className="text-blue-300">ReturnType</code>, <code className="text-blue-300">Parameters</code>,
        and <code className="text-blue-300">Awaited</code> are built.
      </div>
    </div>
  );
}
