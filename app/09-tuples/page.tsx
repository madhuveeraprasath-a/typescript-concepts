"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo helpers (pure functions, no TS errors) ───────────────────────────────

// Basic tuple
type NameAge = [string, number];
function formatNameAge(pair: NameAge): string {
  const [name, age] = pair;
  return `${name} is ${age} years old`;
}

// Labeled tuple
type Point = [x: number, y: number, z: number];
function formatPoint(p: Point): string {
  return `(${p[0]}, ${p[1]}, ${p[2]})`;
}

// Rest in tuple
type LogEntry = [timestamp: string, ...messages: string[]];
function formatLog(entry: LogEntry): string {
  const [ts, ...msgs] = entry;
  return `[${ts}] ${msgs.join(" | ")}`;
}

// RGB tuple — enforces exactly 3 numbers in range 0-255
type RGB = [r: number, g: number, b: number];
function rgbToHex([r, g, b]: RGB): string {
  return "#" + [r, g, b].map((n) => Math.min(255, Math.max(0, n)).toString(16).padStart(2, "0")).join("");
}
function rgbToStyle([r, g, b]: RGB): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export default function TuplesPage() {
  // Interactive RGB demo
  const [r, setR] = useState<number>(66);
  const [g, setG] = useState<number>(135);
  const [b, setB] = useState<number>(245);

  const rgb: RGB = [r, g, b];
  const hex = rgbToHex(rgb);
  const style = rgbToStyle(rgb);

  // useState analogy demo
  const [count, setCount] = useState<number>(0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">📦 Tuples</h1>
      <p className="text-slate-400 mb-8">
        Tuples are arrays with a fixed length where <em>each position</em> has its own type.
        They're the backbone of React's <code className="text-blue-300">useState</code>, CSV-like data, and any API
        that returns a structured pair or triple.
      </p>

      {/* ── Demo 1: Basic tuple ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Basic Tuple</h2>
        <p className="text-slate-400 text-sm mb-3">
          A tuple type like <code className="text-blue-300">[string, number]</code> enforces that position 0 is a
          string and position 1 is a number — unlike a plain <code className="text-blue-300">Array&lt;string | number&gt;</code>
          which allows any order.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type NameAge = [string, number];

const alice: NameAge = ["Alice", 30];  // ✓
const bad:   NameAge = [30, "Alice"];  // ✗ Type error — wrong order

// Destructuring is fully typed:
const [name, age] = alice;
//     ^-- string   ^-- number`}</pre>
        <div className="flex gap-3 flex-wrap">
          {([["Alice", 30], ["Bob", 25], ["Carol", 42]] as NameAge[]).map((pair, i) => (
            <div key={i} className="bg-slate-800 rounded-lg px-4 py-2 border border-slate-700 text-sm">
              <span className="text-blue-400">{formatNameAge(pair)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 2: Labeled tuples ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. Labeled Tuples</h2>
        <p className="text-slate-400 text-sm mb-3">
          TypeScript 4.0+ allows labels on tuple elements. Labels don't change behaviour —
          they just improve IDE tooltips and self-document the purpose of each position.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// Without labels — hard to remember which is which:
type Point3D = [number, number, number];

// With labels — instantly clear:
type Point = [x: number, y: number, z: number];

const origin: Point = [0, 0, 0];
const tip:    Point = [3, 4, 5];

// IDE shows: p[0] → x: number  (instead of just number)`}</pre>
        <div className="flex gap-3 flex-wrap">
          {([[0, 0, 0], [3, 4, 5], [10, -2, 7]] as Point[]).map((p, i) => (
            <div key={i} className="bg-slate-800 rounded-lg px-4 py-2 border border-slate-700 text-sm">
              <span className="text-slate-400">Point </span>
              <span className="text-blue-400 font-mono">{formatPoint(p)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 3: Rest in tuples ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Rest Elements in Tuples</h2>
        <p className="text-slate-400 text-sm mb-3">
          A rest element (<code className="text-blue-300">...T[]</code>) lets one position capture a variable number of values —
          while still enforcing the types of all fixed positions.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type LogEntry = [timestamp: string, ...messages: string[]];

const entry: LogEntry = ["12:00:01", "User logged in", "Session started"];
const [ts, ...msgs] = entry;
// ts:   string
// msgs: string[]

// Also common with function parameters:
function log(...args: LogEntry) {
  const [time, ...details] = args;
  console.log(\`[\${time}]\`, ...details);
}`}</pre>
        <div className="space-y-2">
          {([
            ["09:00:00", "Server started"],
            ["09:01:12", "User logged in", "Session created"],
            ["09:05:33", "Query ran", "200 rows", "12ms"],
          ] as LogEntry[]).map((entry, i) => (
            <div key={i} className="bg-slate-800 rounded-lg px-4 py-2 border border-slate-700 text-sm font-mono">
              <span className="text-blue-400">{formatLog(entry)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 4: useState analogy ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Tuples in the Wild — React <code className="text-blue-300">useState</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          React's <code className="text-blue-300">useState</code> returns a tuple — that's why destructuring works so cleanly.
          The position types are completely different, which is exactly what tuples are designed for.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// useState signature (simplified):
function useState<T>(init: T): [T, Dispatch<SetStateAction<T>>]
//                              ^    ^-- setter function
//                              +-- current value

// Position 0: T (the value)
// Position 1: Dispatch<SetStateAction<T>> (the setter)

const [count, setCount] = useState(0);
//     ^-- number         ^-- (n: number | (p: number) => number) => void

// You can name them anything — position is what matters:
const [isOpen, toggleOpen] = useState(false);
const [user, updateUser]   = useState<User | null>(null);`}</pre>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 flex items-center gap-4">
          <span className="text-slate-400 text-sm">Live useState demo:</span>
          <button
            onClick={() => setCount((n) => n - 1)}
            className="bg-slate-700 hover:bg-slate-600 text-white w-8 h-8 rounded-full font-bold transition-colors"
          >−</button>
          <span className="text-blue-400 font-mono text-xl font-bold w-8 text-center">{count}</span>
          <button
            onClick={() => setCount((n) => n + 1)}
            className="bg-blue-500 hover:bg-blue-600 text-white w-8 h-8 rounded-full font-bold transition-colors"
          >+</button>
          <span className="text-slate-500 text-xs font-mono">count: number, setCount: Dispatch&lt;SetStateAction&lt;number&gt;&gt;</span>
        </div>
      </section>

      {/* ── Interactive: RGB tuple ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">5. Interactive: RGB Tuple <code className="text-blue-300">[r: number, g: number, b: number]</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Exactly 3 numbers, 0–255 each. The tuple type enforces no extra elements and no wrong types.
        </p>
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <div className="grid grid-cols-3 gap-4 mb-4">
            {([
              { label: "R (red)", value: r, setter: setR, color: "text-red-400" },
              { label: "G (green)", value: g, setter: setG, color: "text-green-400" },
              { label: "B (blue)", value: b, setter: setB, color: "text-blue-400" },
            ] as Array<{ label: string; value: number; setter: (n: number) => void; color: string }>).map(({ label, value, setter, color }) => (
              <div key={label}>
                <label className={`text-xs font-semibold ${color} mb-1 block`}>{label}</label>
                <input
                  type="range" min={0} max={255} value={value}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
                <span className="text-xs text-slate-400 font-mono">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-xl border-2 border-slate-600 flex-shrink-0"
              style={{ backgroundColor: style }}
            />
            <div className="text-sm font-mono space-y-1">
              <div><span className="text-slate-400">tuple: </span><span className="text-blue-400">[{r}, {g}, {b}]</span></div>
              <div><span className="text-slate-400">hex:   </span><span className="text-blue-400">{hex}</span></div>
              <div><span className="text-slate-400">css:   </span><span className="text-blue-400">{style}</span></div>
            </div>
          </div>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mt-4">{`type RGB = [r: number, g: number, b: number];

function rgbToHex([r, g, b]: RGB): string {
  return "#" + [r, g, b]
    .map(n => n.toString(16).padStart(2, "0"))
    .join("");
}

const color: RGB = [${r}, ${g}, ${b}];
// color[3] ← Error: Tuple type 'RGB' has no element at index '3'`}</pre>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Tuple vs array:</strong> Both are arrays at runtime. The tuple type just enforces fixed length and per-position types at compile time.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">React hooks:</strong> <code>useState</code>, <code>useReducer</code>, <code>useRef</code> (conceptually), and custom hooks all leverage tuple return types to give you clean destructuring.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Length enforcement:</strong> TypeScript will error on accessing index 3 on a 3-element tuple — unlike plain arrays which return <code>undefined</code> silently.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Rest must be last:</strong> A rest element in a tuple must come at the end — you can't have <code>[...string[], number]</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">as const for tuples:</strong> <code>["a", 1] as const</code> gives <code>readonly ["a", 1]</code> — literal types instead of widened <code>string | number</code>.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Tuples are fixed-length arrays where each position has a specific type. They're the type behind React's{" "}
        <code className="text-blue-300">useState</code>, <code className="text-blue-300">useReducer</code> returns, and
        CSV-like data structures. Use labeled tuples to make each position self-documenting.
      </div>
    </div>
  );
}
