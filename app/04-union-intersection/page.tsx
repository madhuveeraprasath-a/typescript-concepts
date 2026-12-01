"use client";

import { useState } from "react";
import Link from "next/link";

// ---- Types ----
type StringOrNumber = string | number;
type Direction = "left" | "right" | "up" | "down";

interface HasName { name: string }
interface HasAge  { age: number }
type Person = HasName & HasAge;

// ---- Helper: narrow a string | number ----
function describeUnion(value: StringOrNumber): string {
  if (typeof value === "string") {
    return `"${value}" — string branch: .length = ${value.length}, .toUpperCase() = "${value.toUpperCase()}"`;
  } else {
    return `${value} — number branch: .toFixed(2) = "${value.toFixed(2)}", × 2 = ${value * 2}`;
  }
}

// ---- Code snippets ----
const unionNarrowingCode = `type StringOrNumber = string | number;

function describe(value: StringOrNumber): string {
  if (typeof value === "string") {
    // TS narrows to string here
    return value.toUpperCase();
  } else {
    // TS narrows to number here
    return value.toFixed(2);
  }
}

describe("hello");  // "HELLO"
describe(3.14);     // "3.14"
// describe(true);  // ✗ boolean not in StringOrNumber`;

const intersectionCode = `interface HasName { name: string }
interface HasAge  { age: number }

// Intersection — requires BOTH
type Person = HasName & HasAge;

const alice: Person = { name: "Alice", age: 30 };

// Practical use: mixing feature sets
type AdminUser = User & { permissions: string[] };
type ReadonlyUser = User & { readonly id: string };`;

const literalUnionCode = `type Direction = "left" | "right" | "up" | "down";

function move(dir: Direction): string {
  switch (dir) {
    case "left":  return "Moving left ←";
    case "right": return "Moving right →";
    case "up":    return "Moving up ↑";
    case "down":  return "Moving down ↓";
  }
}

move("left");      // OK
move("right");     // OK
// move("northwest"); // ✗ Type error at compile time`;

const narrowingPatternsCode = `// 1. typeof narrowing
function process(val: string | number) {
  if (typeof val === "string") { /* string */ }
  else                         { /* number */ }
}

// 2. instanceof narrowing
function handleError(e: Error | string) {
  if (e instanceof Error) { /* Error object */ }
  else                    { /* plain string */ }
}

// 3. in narrowing (duck typing)
interface Cat { meow(): void }
interface Dog { bark(): void }

function speak(animal: Cat | Dog) {
  if ("meow" in animal) { animal.meow(); }
  else                  { animal.bark(); }
}

// 4. Discriminated union
type Shape =
  | { kind: "circle";   radius: number }
  | { kind: "square";   side: number }
  | { kind: "triangle"; base: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle":   return Math.PI * s.radius ** 2;
    case "square":   return s.side ** 2;
    case "triangle": return 0.5 * s.base * s.height;
  }
}`;

const directions: Direction[] = ["left", "right", "up", "down"];
const directionArrows: Record<Direction, string> = {
  left: "←", right: "→", up: "↑", down: "↓",
};

export default function UnionIntersectionPage() {
  // Demo 1: union narrowing
  const [unionRaw, setUnionRaw] = useState("hello");
  const [unionResult, setUnionResult] = useState("");

  // Demo 2: intersection builder
  const [personName, setPersonName] = useState("Alice");
  const [personAge, setPersonAge]   = useState("30");
  const [person, setPerson]         = useState<Person | null>(null);
  const [personError, setPersonError] = useState("");

  // Demo 3: literal union
  const [selectedDir, setSelectedDir] = useState<Direction>("left");
  const [moveResult, setMoveResult]   = useState("");
  const [customDir, setCustomDir]     = useState("");
  const [customDirResult, setCustomDirResult] = useState("");

  function handleUnionCheck() {
    const n = Number(unionRaw);
    const value: StringOrNumber = !isNaN(n) && unionRaw.trim() !== "" ? n : unionRaw;
    setUnionResult(describeUnion(value));
  }

  function handleBuildPerson() {
    if (!personName.trim()) { setPersonError("Name is required."); return; }
    const age = parseInt(personAge, 10);
    if (isNaN(age) || age < 0 || age > 150) { setPersonError("Age must be a valid number 0–150."); return; }
    setPersonError("");
    const p: Person = { name: personName.trim(), age };
    setPerson(p);
  }

  function handleMove() {
    const arrows: Record<Direction, string> = { left: "←", right: "→", up: "↑", down: "↓" };
    setMoveResult(`Moving ${selectedDir} ${arrows[selectedDir]}`);
  }

  function handleCustomDir() {
    if ((directions as string[]).includes(customDir)) {
      setCustomDirResult(`"${customDir}" is a valid Direction ✓ — TS allows it.`);
    } else {
      setCustomDirResult(`"${customDir}" is NOT a valid Direction ✗ — TS would error: Type '"${customDir}"' is not assignable to type 'Direction'.`);
    }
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
          <h1 className="text-4xl font-bold mt-2">⊕ Union & Intersection</h1>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            Union types (<code className="text-blue-300">|</code>) say "this OR that". Intersection types (<code className="text-blue-300">&</code>) say "this AND that".
            Together they're the foundation of TypeScript's composable type system.
            Narrowing is how the compiler figures out which branch you're in at runtime.
          </p>
        </div>

        {/* Code: union narrowing */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Union Types & Narrowing</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{unionNarrowingCode}</pre>
        </div>

        {/* Demo 1: union checker */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: string | number Narrowing</h2>
          <p className="text-slate-400 text-sm">
            Enter a value. Numbers get <code className="text-blue-300">.toFixed()</code> and multiplication;
            strings get <code className="text-blue-300">.toUpperCase()</code> and <code className="text-blue-300">.length</code> — the runtime equivalent of TS narrowing.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={unionRaw}
              onChange={(e) => setUnionRaw(e.target.value)}
              placeholder="Enter a string or number…"
              onKeyDown={(e) => e.key === "Enter" && handleUnionCheck()}
            />
            <button
              onClick={handleUnionCheck}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Narrow
            </button>
          </div>
          {unionResult && (
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 text-sm text-slate-300">
              {unionResult}
            </div>
          )}
        </div>

        {/* Code: intersection */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Intersection Types</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{intersectionCode}</pre>
        </div>

        {/* Demo 2: intersection builder */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Build a Person = HasName & HasAge</h2>
          <p className="text-slate-400 text-sm">
            The intersection type <code className="text-blue-300">Person</code> requires <em>both</em>{" "}
            <code className="text-blue-300">name</code> (from HasName) and <code className="text-blue-300">age</code> (from HasAge). Neither field can be omitted.
          </p>
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-32 space-y-1">
              <label className="text-xs text-slate-400">name (HasName)</label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-32 space-y-1">
              <label className="text-xs text-slate-400">age (HasAge)</label>
              <input
                type="number"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={personAge}
                onChange={(e) => setPersonAge(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleBuildPerson}
                className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                Create
              </button>
            </div>
          </div>
          {personError && <p className="text-red-400 text-xs">{personError}</p>}
          {person && (
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1 text-sm font-mono">
              <div className="text-green-400 text-xs font-semibold mb-2">✓ Person = HasName & HasAge</div>
              <div><span className="text-blue-300">name</span> <span className="text-slate-500">(HasName)</span>: <span className="text-green-400">"{person.name}"</span></div>
              <div><span className="text-blue-300">age</span>  <span className="text-slate-500">(HasAge)</span>:  <span className="text-green-400">{person.age}</span></div>
            </div>
          )}
        </div>

        {/* Code: literal union */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Literal Union Types</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{literalUnionCode}</pre>
        </div>

        {/* Demo 3: Direction literal union */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Direction Literal Union</h2>
          <p className="text-slate-400 text-sm">
            <code className="text-blue-300">type Direction = "left" | "right" | "up" | "down"</code> — only 4 valid values. Any other string is a compile-time error.
          </p>

          {/* Valid direction buttons */}
          <div className="grid grid-cols-4 gap-2">
            {directions.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDir(d)}
                className={`py-2 rounded-lg text-sm font-semibold transition-colors border ${
                  selectedDir === d
                    ? "bg-blue-500 border-blue-400 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:border-blue-500 hover:text-blue-400"
                }`}
              >
                {directionArrows[d]} {d}
              </button>
            ))}
          </div>
          <button
            onClick={handleMove}
            className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
          >
            move(direction)
          </button>
          {moveResult && (
            <div className="bg-slate-900 rounded-lg p-3 border border-green-800 text-green-400 text-sm">
              {moveResult}
            </div>
          )}

          {/* Custom direction validator */}
          <div className="border-t border-slate-700 pt-4 space-y-3">
            <p className="text-slate-400 text-sm">Try an invalid direction — see what TS would say:</p>
            <div className="flex gap-3">
              <input
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={customDir}
                onChange={(e) => setCustomDir(e.target.value)}
                placeholder='e.g. "northwest", "diagonal", "left"'
                onKeyDown={(e) => e.key === "Enter" && handleCustomDir()}
              />
              <button
                onClick={handleCustomDir}
                className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                Validate
              </button>
            </div>
            {customDirResult && (
              <div className={`bg-slate-900 rounded-lg p-3 border text-sm ${customDirResult.includes("✓") ? "border-green-800 text-green-400" : "border-red-800 text-red-400"}`}>
                {customDirResult}
              </div>
            )}
          </div>
        </div>

        {/* Narrowing patterns */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Narrowing Patterns Reference</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{narrowingPatternsCode}</pre>
        </div>

        {/* Interview tips */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interview Tips</h2>
          <ul className="space-y-2 text-slate-400 text-sm list-disc list-inside">
            <li><strong className="text-slate-200">Union vs intersection memory aid:</strong> <code className="text-blue-300">|</code> is OR (fewer constraints, more types allowed). <code className="text-blue-300">&</code> is AND (more constraints, only the overlap is valid).</li>
            <li><strong className="text-slate-200">Narrowing is automatic:</strong> once inside a <code className="text-blue-300">typeof</code> check, TS knows exactly which type you're in — no casting needed.</li>
            <li><strong className="text-slate-200">Discriminated unions:</strong> add a common literal field (e.g. <code className="text-blue-300">kind</code>) to union members — enables exhaustive switch checks and type-safe patterns.</li>
            <li><strong className="text-slate-200">Intersection gotcha:</strong> if two types in an intersection have the same property with incompatible types, that property becomes <code className="text-blue-300">never</code>.</li>
            <li><strong className="text-slate-200">Literal types:</strong> <code className="text-blue-300">const x = "left"</code> infers literal type <code className="text-blue-300">"left"</code>. <code className="text-blue-300">let x = "left"</code> widens to <code className="text-blue-300">string</code>.</li>
          </ul>
        </div>

        {/* Key point */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-blue-400 font-semibold">Key point: </span>
          <span className="text-slate-300">
            Union (<code className="text-blue-300">|</code>) means "one of these".
            Intersection (<code className="text-blue-300">&</code>) means "all of these combined".
            Narrowing is how TypeScript figures out which union member you're working with —
            through <code className="text-blue-300">typeof</code>, <code className="text-blue-300">instanceof</code>,{" "}
            <code className="text-blue-300">in</code>, or discriminant properties.
          </span>
        </div>
      </div>
    </div>
  );
}
