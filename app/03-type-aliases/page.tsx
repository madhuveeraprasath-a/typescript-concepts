"use client";

import { useState } from "react";
import Link from "next/link";

// ---- Runtime-usable type examples ----
type Direction = "north" | "south" | "east" | "west";
type Status = "active" | "inactive" | "pending";
type StringOrNumber = string | number;

// Intersection
type Timestamped = { createdAt: string; updatedAt: string };
type WithId = { id: number };
type Entity = WithId & Timestamped;

// Function signature type alias
type Transformer<T, U> = (input: T) => U;

// Recursive JSON type
type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONValue[]
  | { [key: string]: JSONValue };

// ---- Code snippets ----
const primitiveAliasCode = `// Type alias for a primitive — not possible with interface
type ID = string | number;
type Username = string;

function greet(id: ID, name: Username): string {
  return \`Hello \${name} (id: \${id})\`;
}

greet(1, "Alice");        // OK
greet("u-42", "Bob");    // OK
// greet(true, "Carol"); // ✗ boolean is not assignable to ID`;

const unionIntersectionCode = `// Union — either A or B
type StringOrNumber = string | number;

// Intersection — both A and B
type Timestamped = { createdAt: string; updatedAt: string };
type WithId       = { id: number };

type Entity = WithId & Timestamped;  // has id, createdAt, updatedAt

const user: Entity = {
  id: 1,
  createdAt: "2024-01-01",
  updatedAt: "2024-06-15",
};`;

const functionTypeCode = `// Function type alias
type Transformer<T, U> = (input: T) => U;

const toNumber: Transformer<string, number> = (s) => parseFloat(s);
const toUpper:  Transformer<string, string> = (s) => s.toUpperCase();

toNumber("3.14");   // 3.14
toUpper("hello");   // "HELLO"

// Callback alias
type Callback<T> = (err: Error | null, result: T | null) => void;`;

const recursiveTypeCode = `// Recursive type — only possible with type alias (not interface without workaround)
type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONValue[]
  | { [key: string]: JSONValue };

const data: JSONValue = {
  name: "Alice",
  scores: [98, 87, 100],
  meta: { active: true, notes: null },
};`;

const typeVsInterfaceCode = `// What TYPE can do that INTERFACE cannot:
type Union = "a" | "b" | "c";          // ✓ union of literals
type Num = string | number;             // ✓ union of primitives
type Fn  = (x: number) => boolean;     // ✓ function signature alias
type Rec = { [K: string]: JSONValue };  // ✓ recursive (via self-reference)
type Tup = [string, number, boolean];  // ✓ named tuple

// What INTERFACE can do that TYPE cannot:
interface A { x: number }
interface A { y: number }  // ✓ declaration merging (type would error)

interface B extends A { z: number }  // ✓ extends (type uses & intersection)

// BOTH work for object shapes:
type UserT     = { id: number; name: string };
interface UserI   { id: number; name: string }

// Structurally identical — interchangeable in most cases.`;

export default function TypeAliasesPage() {
  const [unionInput, setUnionInput] = useState<StringOrNumber>("hello");
  const [unionResult, setUnionResult] = useState("");
  const [directionInput, setDirectionInput] = useState<string>("north");
  const [directionResult, setDirectionResult] = useState("");

  const [transformInput, setTransformInput] = useState("3.14");
  const [transformResult, setTransformResult] = useState<{ toNumber: string; toUpper: string } | null>(null);

  const directions: Direction[] = ["north", "south", "east", "west"];
  const statuses: Status[] = ["active", "inactive", "pending"];

  function handleUnionCheck() {
    const val = unionInput;
    const jsType = typeof val;
    if (jsType === "string") {
      setUnionResult(`"${val}" is a string — matches the string branch of StringOrNumber ✓`);
    } else if (jsType === "number") {
      setUnionResult(`${val} is a number — matches the number branch of StringOrNumber ✓`);
    } else {
      setUnionResult(`Type "${jsType}" is not part of StringOrNumber — would be a TS error`);
    }
  }

  function handleDirectionCheck() {
    if ((directions as string[]).includes(directionInput)) {
      setDirectionResult(`"${directionInput}" is a valid Direction ✓`);
    } else {
      setDirectionResult(`"${directionInput}" is NOT a valid Direction — TS would error at compile time ✗`);
    }
  }

  function handleTransform() {
    const toNumber: Transformer<string, number> = (s) => parseFloat(s);
    const toUpper: Transformer<string, string> = (s) => s.toUpperCase();
    const num = toNumber(transformInput);
    const up = toUpper(transformInput);
    setTransformResult({
      toNumber: isNaN(num) ? "NaN (not a valid number)" : String(num),
      toUpper: up,
    });
  }

  const entityExample: Entity = {
    id: 42,
    createdAt: "2024-01-01",
    updatedAt: "2024-06-15",
  };

  const jsonExample: JSONValue = {
    name: "Alice",
    scores: [98, 87, 100],
    meta: { active: true, notes: null },
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <div>
          <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold bg-blue-500 text-white px-2 py-0.5 rounded">Core</span>
          </div>
          <h1 className="text-4xl font-bold mt-2">🏷️ Type Aliases</h1>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            Type aliases give a name to any type — primitives, unions, intersections, functions, tuples, and even
            recursive structures. Unlike interfaces, they can represent anything a type expression can. They're
            complementary to interfaces, not a replacement.
          </p>
        </div>

        {/* Code: primitive aliases */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Aliasing Primitives & Unions</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{primitiveAliasCode}</pre>
        </div>

        {/* Demo 1: union input */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: StringOrNumber Union</h2>
          <p className="text-slate-400 text-sm">
            <code className="text-blue-300">type StringOrNumber = string | number</code> — enter a string or number and see which branch of the union it matches.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={String(unionInput)}
              onChange={(e) => {
                const v = e.target.value;
                const n = Number(v);
                setUnionInput(!isNaN(n) && v.trim() !== "" ? n : v);
              }}
              placeholder="Enter a string or number…"
            />
            <button
              onClick={handleUnionCheck}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Check Type
            </button>
          </div>
          {unionResult && (
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 text-sm text-slate-300">
              {unionResult}
            </div>
          )}

          {/* Direction literal check */}
          <div className="border-t border-slate-700 pt-4 space-y-3">
            <p className="text-slate-400 text-sm">
              <code className="text-blue-300">type Direction = "north" | "south" | "east" | "west"</code> — literal unions restrict to exact values.
            </p>
            <div className="flex gap-3">
              <select
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={directionInput}
                onChange={(e) => setDirectionInput(e.target.value)}
              >
                {[...directions, "northwest", "diagonal"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                onClick={handleDirectionCheck}
                className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                Validate
              </button>
            </div>
            {directionResult && (
              <div className={`bg-slate-900 rounded-lg p-3 border text-sm ${directionResult.includes("✓") ? "border-green-800 text-green-400" : "border-red-800 text-red-400"}`}>
                {directionResult}
              </div>
            )}
          </div>
        </div>

        {/* Code: union & intersection */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Union & Intersection Type Aliases</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{unionIntersectionCode}</pre>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1 text-xs font-mono">
            <div className="text-slate-400 mb-2">// Entity intersection result at runtime:</div>
            {Object.entries(entityExample).map(([k, v]) => (
              <div key={k}><span className="text-blue-300">{k}</span>: <span className="text-green-400">"{v}"</span></div>
            ))}
          </div>
        </div>

        {/* Demo 2: function type alias */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Function Type Alias</h2>
          <p className="text-slate-400 text-sm">
            <code className="text-blue-300">type Transformer&lt;T, U&gt; = (input: T) =&gt; U</code> — a reusable function signature. Try it on a value.
          </p>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{functionTypeCode}</pre>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={transformInput}
              onChange={(e) => setTransformInput(e.target.value)}
              placeholder="Enter any string…"
            />
            <button
              onClick={handleTransform}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Transform
            </button>
          </div>
          {transformResult && (
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1 text-sm font-mono">
              <div><span className="text-slate-400">toNumber("{transformInput}"):</span> <span className="text-green-400">{transformResult.toNumber}</span></div>
              <div><span className="text-slate-400">toUpper("{transformInput}"):</span>  <span className="text-green-400">"{transformResult.toUpper}"</span></div>
            </div>
          )}
        </div>

        {/* Recursive type */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Recursive Type Alias: JSONValue</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{recursiveTypeCode}</pre>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <div className="text-slate-400 text-xs mb-2">// Runtime value satisfying JSONValue:</div>
            <pre className="text-xs text-slate-300">{JSON.stringify(jsonExample, null, 2)}</pre>
          </div>
        </div>

        {/* type vs interface */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">type vs interface: What Each Can Do</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{typeVsInterfaceCode}</pre>
          <div className="grid gap-2 sm:grid-cols-2 text-sm">
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
              <div className="text-blue-400 font-semibold mb-2">type can do</div>
              <ul className="space-y-1 text-slate-400 text-xs list-disc list-inside">
                <li>Union types (<code className="text-slate-300">A | B</code>)</li>
                <li>Intersection types (<code className="text-slate-300">A & B</code>)</li>
                <li>Primitive aliases (<code className="text-slate-300">type ID = string</code>)</li>
                <li>Function signature types</li>
                <li>Tuple types</li>
                <li>Recursive self-reference</li>
              </ul>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
              <div className="text-blue-400 font-semibold mb-2">interface can do</div>
              <ul className="space-y-1 text-slate-400 text-xs list-disc list-inside">
                <li>Declaration merging (augmenting)</li>
                <li><code className="text-slate-300">extends</code> keyword</li>
                <li><code className="text-slate-300">implements</code> in classes</li>
                <li>Open types for library augmentation</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Status demo */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Practical: Status Literal Union</h2>
          <p className="text-slate-400 text-sm">
            <code className="text-blue-300">type Status = "active" | "inactive" | "pending"</code>
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {statuses.map((s) => (
              <div key={s} className={`rounded-lg px-4 py-3 text-sm font-semibold text-center border ${
                s === "active" ? "bg-green-900/30 border-green-700 text-green-400"
                  : s === "inactive" ? "bg-slate-900 border-slate-700 text-slate-400"
                  : "bg-yellow-900/30 border-yellow-700 text-yellow-400"
              }`}>
                {s}
              </div>
            ))}
          </div>
          <p className="text-slate-500 text-xs">Each is a distinct type member — TS errors if you try to assign any other string.</p>
        </div>

        {/* Interview tips */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interview Tips</h2>
          <ul className="space-y-2 text-slate-400 text-sm list-disc list-inside">
            <li><strong className="text-slate-200">When to use type vs interface:</strong> prefer <code className="text-blue-300">interface</code> for object shapes in public APIs (supports merging). Use <code className="text-blue-300">type</code> for unions, intersections, function types, and tuples.</li>
            <li><strong className="text-slate-200">Type aliases are not just sugar:</strong> they enable expressing types that interfaces simply cannot (e.g., union of primitives, mapped types, conditional types).</li>
            <li><strong className="text-slate-200">Intersection with &:</strong> creates a new type with all properties of both. Conflicting same-name properties resolve to <code className="text-blue-300">never</code> — a subtle gotcha.</li>
            <li><strong className="text-slate-200">Recursive types:</strong> work with type aliases via deferred evaluation. Useful for tree/JSON structures.</li>
            <li><strong className="text-slate-200">Refactoring tip:</strong> you can usually convert between type and interface for objects with no behavioral difference. The choice is often a team convention.</li>
          </ul>
        </div>

        {/* Key point */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-blue-400 font-semibold">Key point: </span>
          <span className="text-slate-300">
            Use <code className="text-blue-300">type</code> for unions, intersections, function types, and tuples.
            Use <code className="text-blue-300">interface</code> for object shapes that may be extended or merged.
            For simple object shapes they're mostly interchangeable — pick one and be consistent in your codebase.
          </span>
        </div>
      </div>
    </div>
  );
}
