"use client";

import { useState } from "react";
import Link from "next/link";

type PrimitiveResult = {
  value: string;
  jsType: string;
  tsType: string;
  notes: string;
};

function inferType(input: string): PrimitiveResult {
  let parsed: unknown = input;
  let tsType = "";
  let jsType = "";
  let notes = "";

  if (input === "null") {
    parsed = null;
    jsType = "object";
    tsType = "null";
    notes = "typeof null === 'object' is a historic JS bug — TS has a distinct null type.";
  } else if (input === "undefined") {
    parsed = undefined;
    jsType = "undefined";
    tsType = "undefined";
    notes = "undefined means a variable has been declared but not assigned.";
  } else if (input === "true" || input === "false") {
    parsed = input === "true";
    jsType = "boolean";
    tsType = "boolean";
    notes = "Boolean literals true/false. TS can narrow to literal types: true or false.";
  } else if (!isNaN(Number(input)) && input.trim() !== "") {
    parsed = Number(input);
    jsType = "number";
    tsType = "number";
    notes = Number.isInteger(Number(input))
      ? "Integer — TS has no int/float distinction, only number."
      : "Floating-point — TS has no int/float distinction, only number.";
  } else if (input.startsWith('"') && input.endsWith('"')) {
    parsed = input.slice(1, -1);
    jsType = "string";
    tsType = "string";
    notes = 'String literal. Use template literals (`${var}`) for interpolation.';
  } else {
    jsType = "string";
    tsType = "string";
    notes = "Treated as a string. Wrap in quotes for a string literal, or enter: null, undefined, true, false, or a number.";
  }

  void parsed;
  return { value: input, jsType, tsType, notes };
}

const anyVsUnknownCode = `// any — disables type checking entirely
let danger: any = "hello";
danger = 42;         // OK
danger = true;        // OK
danger.toFixed(2);    // ⚠️ No error at compile time, fails at runtime!

// unknown — the type-safe alternative to any
let safe: unknown = "hello";
safe = 42;            // OK to reassign

// safe.toFixed(2);   // ✗ Error: Object is of type 'unknown'

if (typeof safe === "number") {
  safe.toFixed(2);    // ✓ OK — TS knows it's a number here
}`;

const primitiveTypesCode = `// Primitive types
let name: string   = "Alice";
let age:  number   = 30;
let active: boolean = true;
let nothing: null  = null;
let missing: undefined = undefined;

// Special types
let flexible: any     = "anything goes";
let careful:  unknown = "must check first";
let noReturn: void    = undefined;  // function that returns nothing

// Arrays
let scores: number[]      = [98, 87, 100];
let tags:   Array<string> = ["ts", "js"];

// Object literal typing
let user: { id: number; name: string; role?: string } = {
  id: 1,
  name: "Alice",
};

// never — a function that never returns
function fail(msg: string): never {
  throw new Error(msg);
}`;

const specialTypesCode = `// void — used for functions that return nothing
function logMessage(msg: string): void {
  console.log(msg);
  // implicitly returns undefined
}

// never — exhaustiveness checking
type Shape = "circle" | "square" | "triangle";

function describeShape(s: Shape): string {
  switch (s) {
    case "circle":   return "round";
    case "square":   return "boxy";
    case "triangle": return "pointy";
    default:
      const _check: never = s; // ✓ TS errors if a case is missing
      return _check;
  }
}`;

const primitiveExamples: Array<{ label: string; code: string; result: string }> = [
  { label: "string", code: 'let s: string = "hello"', result: '"hello" — string' },
  { label: "number", code: "let n: number = 42.5", result: "42.5 — number" },
  { label: "boolean", code: "let b: boolean = true", result: "true — boolean" },
  { label: "null", code: "let x: null = null", result: "null (typeof: 'object')" },
  { label: "undefined", code: "let y: undefined = undefined", result: "undefined" },
  { label: "any", code: 'let a: any = "oops"', result: "skips type checking" },
  { label: "unknown", code: 'let u: unknown = 123', result: "safe — must narrow first" },
  { label: "never", code: "function fail(): never { throw new Error() }", result: "never returns" },
];

export default function BasicTypesPage() {
  const [inputValue, setInputValue] = useState("42");
  const [result, setResult] = useState<PrimitiveResult | null>(null);
  const [anyDemo, setAnyDemo] = useState<{ input: string; anyResult: string; unknownResult: string } | null>(null);
  const [anyInput, setAnyInput] = useState("hello");

  function handleInfer() {
    setResult(inferType(inputValue));
  }

  function handleAnyVsUnknown() {
    const val = anyInput;
    let anyResult = "";
    let unknownResult = "";

    if (typeof val === "string") {
      anyResult = `"${val}".toUpperCase() = "${val.toUpperCase()}" (would work at runtime too)`;
      unknownResult = `Type is "string" — .toUpperCase() = "${val.toUpperCase()}" ✓`;
    } else if (typeof val === "number") {
      anyResult = `${val}.toFixed(2) = "${(val as number).toFixed(2)}" (would work)`;
      unknownResult = `Type is "number" — .toFixed(2) = "${(val as number).toFixed(2)}" ✓`;
    } else {
      anyResult = `typeof is "${typeof val}" — any allows calling anything, runtime crash risk`;
      unknownResult = `typeof is "${typeof val}" — unknown forces you to check before use ✓`;
    }

    setAnyDemo({ input: val, anyResult, unknownResult });
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <div>
          <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold bg-blue-500 text-white px-2 py-0.5 rounded">Core</span>
          </div>
          <h1 className="text-4xl font-bold mt-2">🔤 Basic Types</h1>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            TypeScript's type system starts with primitive types — string, number, boolean — and extends with
            special types like <code className="text-blue-300">any</code>, <code className="text-blue-300">unknown</code>,{" "}
            <code className="text-blue-300">never</code>, and <code className="text-blue-300">void</code>.
            Understanding when to use each is fundamental to writing safe, idiomatic TypeScript.
          </p>
        </div>

        {/* Primitive type table */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">All Primitive & Special Types</h2>
          <div className="grid gap-2">
            {primitiveExamples.map((ex) => (
              <div key={ex.label} className="flex items-center gap-4 p-3 bg-slate-900 rounded-lg">
                <span className="text-blue-300 font-mono text-sm w-20 shrink-0">{ex.label}</span>
                <code className="text-slate-300 text-xs flex-1">{ex.code}</code>
                <span className="text-slate-500 text-xs text-right">{ex.result}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Code: type annotations */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Type Annotations, Arrays & Objects</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{primitiveTypesCode}</pre>
        </div>

        {/* Demo 1: typeof checker */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Interactive Type Inferrer</h2>
          <p className="text-slate-400 text-sm">
            Enter a value expression (e.g. <code className="text-blue-300">42</code>,{" "}
            <code className="text-blue-300">true</code>, <code className="text-blue-300">null</code>,{" "}
            <code className="text-blue-300">"hello"</code>) and see what TypeScript infers.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder='e.g. 42, true, null, "hello"'
              onKeyDown={(e) => e.key === "Enter" && handleInfer()}
            />
            <button
              onClick={handleInfer}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Infer Type
            </button>
          </div>
          {result && (
            <div className="bg-slate-900 rounded-lg p-4 space-y-2 border border-slate-700">
              <div className="flex gap-6 text-sm flex-wrap">
                <div>
                  <span className="text-slate-500">Input:</span>{" "}
                  <span className="text-blue-300 font-mono">{result.value}</span>
                </div>
                <div>
                  <span className="text-slate-500">JS typeof:</span>{" "}
                  <span className="text-yellow-400 font-mono">"{result.jsType}"</span>
                </div>
                <div>
                  <span className="text-slate-500">TS type:</span>{" "}
                  <span className="text-green-400 font-mono">{result.tsType}</span>
                </div>
              </div>
              <p className="text-slate-400 text-xs mt-1">{result.notes}</p>
            </div>
          )}
        </div>

        {/* Demo 2: any vs unknown */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: any vs unknown</h2>
          <p className="text-slate-400 text-sm">
            <code className="text-blue-300">any</code> disables type checking entirely.{" "}
            <code className="text-blue-300">unknown</code> is the type-safe counterpart — you must narrow the type before using it.
          </p>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{anyVsUnknownCode}</pre>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={anyInput}
              onChange={(e) => setAnyInput(e.target.value)}
              placeholder="Enter any string value..."
            />
            <button
              onClick={handleAnyVsUnknown}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Compare
            </button>
          </div>
          {anyDemo && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="bg-slate-900 rounded-lg p-4 border border-red-900">
                <div className="text-red-400 text-xs font-semibold mb-1">any (unsafe)</div>
                <div className="text-slate-300 text-xs">{anyDemo.anyResult}</div>
                <div className="text-slate-500 text-xs mt-1">No compile-time safety — could crash at runtime.</div>
              </div>
              <div className="bg-slate-900 rounded-lg p-4 border border-green-900">
                <div className="text-green-400 text-xs font-semibold mb-1">unknown (safe)</div>
                <div className="text-slate-300 text-xs">{anyDemo.unknownResult}</div>
                <div className="text-slate-500 text-xs mt-1">Type narrowed with typeof — safe to use.</div>
              </div>
            </div>
          )}
        </div>

        {/* Special types: void & never */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Special Types: void & never</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{specialTypesCode}</pre>
        </div>

        {/* Interview tips */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interview Tips</h2>
          <ul className="space-y-2 text-slate-400 text-sm list-disc list-inside">
            <li><strong className="text-slate-200">any vs unknown:</strong> both accept any value, but <code className="text-blue-300">unknown</code> requires a type guard before you can use it. <code className="text-blue-300">any</code> is an escape hatch — avoid it in production code.</li>
            <li><strong className="text-slate-200">never:</strong> used for exhaustive switch checks and functions that always throw. If a branch is unreachable, its type is <code className="text-blue-300">never</code>.</li>
            <li><strong className="text-slate-200">void vs undefined:</strong> <code className="text-blue-300">void</code> means "no meaningful return value" (functions). <code className="text-blue-300">undefined</code> is an actual value you can pass around.</li>
            <li><strong className="text-slate-200">null vs undefined:</strong> enable <code className="text-blue-300">strictNullChecks</code> to treat them as separate types. Without it, they can be assigned to any type.</li>
            <li><strong className="text-slate-200">Type widening:</strong> <code className="text-blue-300">let x = 42</code> infers <code className="text-blue-300">number</code>; <code className="text-blue-300">const x = 42</code> infers <code className="text-blue-300">42</code> (literal type).</li>
          </ul>
        </div>

        {/* Key point */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-blue-400 font-semibold">Key point: </span>
          <span className="text-slate-300">
            Prefer <code className="text-blue-300">unknown</code> over <code className="text-blue-300">any</code> — it forces you to check the type before using it,
            keeping type safety intact. Reserve <code className="text-blue-300">any</code> only for gradual migration or truly dynamic interop scenarios.
          </span>
        </div>
      </div>
    </div>
  );
}
