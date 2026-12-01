"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: Overloaded format function ────────────────────────────────────────
function format(value: string): string;
function format(value: number, decimals: number): string;
function format(value: string | number, decimals?: number): string {
  if (typeof value === "string") {
    return `"${value.trim()}"`;
  }
  return value.toFixed(decimals ?? 2);
}

// ── Demo 2: Overloaded parse ──────────────────────────────────────────────────
function parseInput(input: string): string[];
function parseInput(input: string, separator: string): string[];
function parseInput(input: string, separator?: string): string[] {
  return input.split(separator ?? ",").map((s) => s.trim()).filter(Boolean);
}

// ── Demo 3: Order matters demo (most specific first) ─────────────────────────
function describe(value: null): "null";
function describe(value: boolean): "boolean";
function describe(value: number): "number";
function describe(value: string): "string";
function describe(value: null | boolean | number | string): string {
  if (value === null) return "null";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  return "string";
}

type OverloadInput = "string" | "number";

export default function FunctionOverloadsPage() {
  const [formatMode, setFormatMode] = useState<OverloadInput>("string");
  const [strInput, setStrInput] = useState("  hello world  ");
  const [numInput, setNumInput] = useState("3.14159");
  const [decimals, setDecimals] = useState("2");
  const [parseInput2, setParseInput2] = useState("a, b, c, d");
  const [separator, setSeparator] = useState(",");

  function getFormatResult(): string {
    if (formatMode === "string") {
      return format(strInput);
    }
    const n = Number(numInput);
    const d = Number(decimals);
    if (isNaN(n)) return "Error: not a number";
    return format(n, isNaN(d) ? 2 : d);
  }

  function getParseResult(): string[] {
    return parseInput(parseInput2, separator);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">🔄 Function Overloads</h1>
      <p className="text-slate-400 mb-8">
        Function overloads let one function have multiple call signatures with different parameter and
        return types. TypeScript picks the right overload based on the arguments at the call site.
      </p>

      {/* ── Demo 1: Overloaded format ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Overloaded <code className="text-blue-300">format</code> Function</h2>
        <p className="text-slate-400 text-sm mb-3">
          Two overloads: one for strings (no extra args), one for numbers (requires decimals count).
          The implementation signature is hidden from callers.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// Overload signatures (visible to callers):
function format(value: string): string;
function format(value: number, decimals: number): string;

// Implementation (NOT visible to callers — must handle all cases):
function format(value: string | number, decimals?: number): string {
  if (typeof value === "string") return \`"\${value.trim()}"\`;
  return value.toFixed(decimals ?? 2);
}

format("  hello  ")  // ✅ returns string — overload 1
format(3.14, 1)      // ✅ returns string — overload 2
format(3.14)         // ❌ Error: missing decimals argument (overload 2 requires it)
format("hi", 2)      // ❌ Error: string overload takes no second argument`}</pre>
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setFormatMode("string")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              formatMode === "string" ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            String overload
          </button>
          <button
            onClick={() => setFormatMode("number")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              formatMode === "number" ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Number overload
          </button>
        </div>
        {formatMode === "string" ? (
          <div className="flex gap-2 mb-3 flex-wrap">
            <input
              value={strInput}
              onChange={(e) => setStrInput(e.target.value)}
              placeholder="String value"
              className="flex-1 min-w-48 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>
        ) : (
          <div className="flex gap-2 mb-3 flex-wrap">
            <input
              value={numInput}
              onChange={(e) => setNumInput(e.target.value)}
              placeholder="Number value"
              className="flex-1 min-w-32 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
            />
            <input
              value={decimals}
              onChange={(e) => setDecimals(e.target.value)}
              placeholder="Decimals"
              className="w-24 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>
        )}
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
          <div><span className="text-slate-400">Overload fired: </span>
            <span className="text-blue-400 font-mono">
              {formatMode === "string" ? "format(value: string): string" : "format(value: number, decimals: number): string"}
            </span>
          </div>
          <div className="mt-2"><span className="text-slate-400">Result: </span>
            <span className="text-blue-400 font-mono">{getFormatResult()}</span>
          </div>
        </div>
      </section>

      {/* ── Demo 2: parseInput overloads ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. Overloaded <code className="text-blue-300">parseInput</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Overloads for optional parameters with different semantics — here, separator defaults to comma.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`function parseInput(input: string): string[];
function parseInput(input: string, separator: string): string[];
function parseInput(input: string, separator?: string): string[] {
  return input.split(separator ?? ",").map(s => s.trim()).filter(Boolean);
}

parseInput("a, b, c")         // ["a", "b", "c"]
parseInput("a|b|c", "|")      // ["a", "b", "c"]`}</pre>
        <div className="flex gap-2 mb-3 flex-wrap">
          <input
            value={parseInput2}
            onChange={(e) => setParseInput2(e.target.value)}
            placeholder="Input string"
            className="flex-1 min-w-48 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
          />
          <input
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            placeholder="Separator"
            className="w-28 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
          <div><span className="text-slate-400">Result: </span>
            <span className="text-blue-400 font-mono">[{getParseResult().map(s => `"${s}"`).join(", ")}]</span>
          </div>
          <div className="mt-1"><span className="text-slate-400">Length: </span>
            <span className="text-blue-400 font-mono">{getParseResult().length}</span>
          </div>
        </div>
      </section>

      {/* ── Demo 3: Order matters ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Order Matters — Most Specific First</h2>
        <p className="text-slate-400 text-sm mb-3">
          TypeScript checks overloads top-to-bottom. Put the most specific signatures first, most general last.
          The implementation signature is never part of the resolution — callers only see the overload signatures.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// ✅ Most specific first
function describe(value: null): "null";
function describe(value: boolean): "boolean";
function describe(value: number): "number";
function describe(value: string): "string";
function describe(value: null | boolean | number | string): string {
  if (value === null) return "null";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  return "string";
}

describe(null)   // "null"   — overload 1 matched
describe(true)   // "boolean" — overload 2 matched
describe(42)     // "number"  — overload 3 matched
describe("hi")   // "string"  — overload 4 matched

// If you put a wide overload first, narrow ones are never reached ⚠️`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">describe(null) → </span><span className="text-blue-400 font-mono">"{describe(null)}"</span></div>
          <div><span className="text-slate-400">describe(true) → </span><span className="text-blue-400 font-mono">"{describe(true)}"</span></div>
          <div><span className="text-slate-400">describe(42) → </span><span className="text-blue-400 font-mono">"{describe(42)}"</span></div>
          <div><span className="text-slate-400">describe("hello") → </span><span className="text-blue-400 font-mono">"{describe("hello")}"</span></div>
        </div>
      </section>

      {/* ── Demo 4: DOM overloads pattern ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Real-World Pattern: DOM-style Overloads</h2>
        <p className="text-slate-400 text-sm mb-3">
          TypeScript's built-in <code className="text-blue-300">document.createElement</code> uses overloads to return
          precise element types. Here's the pattern — without actual DOM, to show the structure.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// TypeScript stdlib does exactly this:
interface ElementTagMap {
  div: { tagName: "DIV"; className: string };
  input: { tagName: "INPUT"; value: string };
  canvas: { tagName: "CANVAS"; width: number };
}

function createElement<K extends keyof ElementTagMap>(tag: K): ElementTagMap[K];
function createElement(tag: string): { tagName: string };
function createElement(tag: string): { tagName: string } {
  return { tagName: tag.toUpperCase() };
}

const div    = createElement("div");    // { tagName: "DIV"; className: string }
const input  = createElement("input"); // { tagName: "INPUT"; value: string }
const canvas = createElement("canvas");// { tagName: "CANVAS"; width: number }

// Real TypeScript:
// document.createElement("div")    → HTMLDivElement
// document.createElement("canvas") → HTMLCanvasElement
// document.createElement("span")   → HTMLSpanElement`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div className="text-slate-400">This is how TypeScript gives precise return types for <span className="text-blue-300 font-mono">document.createElement("div")</span> —</div>
          <div className="text-slate-400">it has <span className="text-blue-400 font-mono">30+</span> overload signatures in <span className="text-blue-300 font-mono">lib.dom.d.ts</span>, one per HTML element tag.</div>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Implementation is invisible:</strong> The final (implementation) signature is not part of the public API — callers can only use the named overload signatures above it.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Most specific first:</strong> TypeScript checks overloads top-to-bottom and uses the first match. If you put a wide signature first, specific ones are unreachable.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Overloads vs union params:</strong> Use overloads when different param shapes require different return types. If the return type is always the same, a union parameter is simpler.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Method overloads in classes:</strong> Same rules apply inside class bodies — write multiple signatures above the implementation.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Need at least 2 overloads:</strong> You can't have just one overload signature — you need at least 2 (or just use the implementation signature alone).</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Overloads let one function have multiple call signatures. The implementation signature (last one, widest)
        is NOT visible to callers — only the overload signatures are. Put most specific overloads first.
        Use overloads when different inputs require different return types; use union params when the return type is always the same.
      </div>
    </div>
  );
}
