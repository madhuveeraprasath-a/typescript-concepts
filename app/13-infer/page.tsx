"use client";

import { useState } from "react";
import Link from "next/link";

// ---- Safe runtime helpers (mirrors infer patterns without type-level code) ----

function getReturnValue(fn: (...args: unknown[]) => unknown): unknown {
  return fn();
}

function unpackPromise<T>(p: Promise<T>): Promise<T> {
  return p;
}

const inferExamples = `// 1. Build your own ReturnType
type MyReturnType<T extends (...args: any[]) => any> =
  T extends (...args: any[]) => infer R ? R : never;

function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
type GreetReturn = MyReturnType<typeof greet>; // string

// 2. Build your own Parameters
type MyParameters<T extends (...args: any[]) => any> =
  T extends (...args: infer P) => any ? P : never;

function add(a: number, b: number): number { return a + b; }
type AddParams = MyParameters<typeof add>; // [a: number, b: number]

// 3. Unpack a Promise (like built-in Awaited<T>)
type UnpackPromise<T> =
  T extends Promise<infer V> ? V : T;

type A = UnpackPromise<Promise<string>>;   // string
type B = UnpackPromise<Promise<number[]>>; // number[]
type C = UnpackPromise<boolean>;           // boolean (not a Promise, returned as-is)

// 4. Extract array element type
type ElementType<T> =
  T extends (infer E)[] ? E : never;

type Elem1 = ElementType<string[]>;         // string
type Elem2 = ElementType<{ id: number }[]>; // { id: number }
type Elem3 = ElementType<number>;           // never`;

// Demo 1 — ReturnType explorer
const fnOptions: Record<string, { fn: () => unknown; sig: string }> = {
  greet: { fn: () => "Hello, Alice!", sig: "() => string" },
  getAge: { fn: () => 30, sig: "() => number" },
  getUser: { fn: () => ({ name: "Alice", age: 30 }), sig: '() => { name: string; age: number }' },
  isActive: { fn: () => true, sig: "() => boolean" },
};

// Demo 3 — Promise unpack
const promiseExamples: Record<string, { type: string; desc: string }> = {
  "Promise<string>": { type: "string", desc: "A string was inside the Promise" },
  "Promise<number[]>": { type: "number[]", desc: "An array of numbers was inside" },
  "Promise<{ id: number }>": { type: "{ id: number }", desc: "An object was inside" },
  "boolean (not a Promise)": { type: "boolean", desc: "Not a Promise — returned as-is" },
};

// Demo 4 — ElementType
const arrayExamples: Record<string, { type: string; desc: string }> = {
  "string[]": { type: "string", desc: "Element of string[] is string" },
  "number[]": { type: "number", desc: "Element of number[] is number" },
  "{ id: number }[]": { type: "{ id: number }", desc: "Element of an object array is that object type" },
  "number (not an array)": { type: "never", desc: "Not an array — infer yields never" },
};

export default function InferPage() {
  const [selectedFn, setSelectedFn] = useState("greet");
  const [selectedPromise, setSelectedPromise] = useState("Promise<string>");
  const [selectedArray, setSelectedArray] = useState("string[]");
  const [paramInput, setParamInput] = useState("42");

  const currentFn = fnOptions[selectedFn];
  const returnVal = getReturnValue(currentFn.fn);
  const returnType = typeof returnVal === "object" && returnVal !== null
    ? "object — " + JSON.stringify(returnVal)
    : typeof returnVal;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold">🔍 infer Keyword</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900 text-orange-300 font-semibold">Advanced</span>
        </div>
        <p className="text-slate-400 mt-2">
          <code className="text-blue-400">infer</code> is used inside conditional types to <strong>capture and name</strong> a type
          at a specific position — like a pattern-match variable for types. It&apos;s how TypeScript&apos;s built-in{" "}
          <code className="text-blue-400">ReturnType</code>, <code className="text-blue-400">Parameters</code>, and{" "}
          <code className="text-blue-400">Awaited</code> utilities are implemented.
        </p>
      </div>

      {/* ── Demo 1: MyReturnType ── */}
      <section className="mt-8 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 1 — Build your own ReturnType</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">infer R</code> captures whatever type the function returns.
          Pick a function and see the inferred return type:
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {Object.keys(fnOptions).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedFn(key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                selectedFn === key
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">Function signature</div>
            <code className="text-blue-300 font-mono">{selectedFn}{currentFn.sig}</code>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">MyReturnType&lt;typeof {selectedFn}&gt;</div>
            <code className="text-green-400 font-mono">{returnType.split(" — ")[0]}</code>
            {returnType.includes(" — ") && (
              <div className="text-slate-400 text-xs mt-1">value: {returnType.split(" — ")[1]}</div>
            )}
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`type MyReturnType<T extends (...args: any[]) => any> =
  T extends (...args: any[]) => infer R ? R : never;`}
        </pre>
      </section>

      {/* ── Demo 2: Parameters ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 2 — Build your own Parameters</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">infer P</code> in the args position captures the full parameter tuple.
          Try entering values to simulate a typed function call:
        </p>

        <div className="flex gap-3 items-center mb-4 flex-wrap">
          <label className="text-slate-400 text-sm">Input value:</label>
          <input
            type="text"
            value={paramInput}
            onChange={(e) => setParamInput(e.target.value)}
            className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-32"
          />
          <span className="text-slate-500 text-xs">
            Detected JS type: <code className="text-blue-300">{isNaN(Number(paramInput)) ? "string" : "number"}</code>
          </span>
        </div>

        <div className="p-3 bg-slate-900 rounded-lg text-sm font-mono">
          <span className="text-slate-500">// MyParameters&lt;typeof process&gt; →</span>
          <div className="text-green-400 mt-1">
            [value: {isNaN(Number(paramInput)) ? "string" : "number"}]
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`type MyParameters<T extends (...args: any[]) => any> =
  T extends (...args: infer P) => any ? P : never;

function add(a: number, b: number): number { return a + b; }
type AddParams = MyParameters<typeof add>;
// → [a: number, b: number]`}
        </pre>
      </section>

      {/* ── Demo 3: Awaited / UnpackPromise ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 3 — Unpack a Promise</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">infer V</code> inside <code className="text-slate-300">Promise&lt;…&gt;</code> extracts the resolved value type:
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {Object.keys(promiseExamples).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedPromise(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                selectedPromise === key
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">Input type</div>
            <code className="text-blue-300 font-mono">{selectedPromise}</code>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">UnpackPromise&lt;…&gt; result</div>
            <code className="text-green-400 font-mono">{promiseExamples[selectedPromise].type}</code>
            <div className="text-slate-400 text-xs mt-1">{promiseExamples[selectedPromise].desc}</div>
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`type UnpackPromise<T> =
  T extends Promise<infer V> ? V : T;

type A = UnpackPromise<Promise<string>>;   // string
type B = UnpackPromise<Promise<number[]>>; // number[]
type C = UnpackPromise<boolean>;           // boolean`}
        </pre>
      </section>

      {/* ── Demo 4: ElementType ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 4 — Extract Array Element Type</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">infer E</code> in the array position <code className="text-slate-300">(infer E)[]</code> captures the element type:
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {Object.keys(arrayExamples).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedArray(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                selectedArray === key
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">Input type</div>
            <code className="text-blue-300 font-mono">{selectedArray}</code>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">ElementType&lt;…&gt; result</div>
            <code className={`font-mono ${arrayExamples[selectedArray].type === "never" ? "text-red-400" : "text-green-400"}`}>
              {arrayExamples[selectedArray].type}
            </code>
            <div className="text-slate-400 text-xs mt-1">{arrayExamples[selectedArray].desc}</div>
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`type ElementType<T> =
  T extends (infer E)[] ? E : never;

type E1 = ElementType<string[]>;         // string
type E2 = ElementType<{ id: number }[]>; // { id: number }
type E3 = ElementType<number>;           // never`}
        </pre>
      </section>

      {/* ── All 4 patterns ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">All 4 infer Patterns</h2>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
{inferExamples}
        </pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Where can infer appear?</strong> Only inside the extends branch of a conditional type. <code className="text-blue-300">infer X</code> is not a standalone statement.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>What does it do?</strong> It pattern-matches a type and binds the matched part to a name you can use in the true branch.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Built-in utilities that use it:</strong> <code className="text-blue-300">ReturnType&lt;F&gt;</code>, <code className="text-blue-300">Parameters&lt;F&gt;</code>, <code className="text-blue-300">Awaited&lt;T&gt;</code>, <code className="text-blue-300">InstanceType&lt;C&gt;</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Multiple infers:</strong> You can have several <code className="text-blue-300">infer</code> clauses in one conditional — e.g. extract both argument and return types at once.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>No runtime cost:</strong> <code className="text-blue-300">infer</code> is purely compile-time. It erases completely at runtime.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        <code className="text-blue-300">infer</code> is only usable inside conditional types. It captures a type at a specific position and gives it a name you can reference in the true branch. It&apos;s how TypeScript&apos;s built-in <code className="text-blue-300">ReturnType</code>, <code className="text-blue-300">Parameters</code>, and <code className="text-blue-300">Awaited</code> utilities are built — and understanding it unlocks writing your own powerful type-level utilities.
      </div>
    </div>
  );
}
