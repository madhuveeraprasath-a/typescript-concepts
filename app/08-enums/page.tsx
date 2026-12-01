"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: Numeric enum ──────────────────────────────────────────────────────
enum Direction {
  Up,     // 0
  Down,   // 1
  Left,   // 2
  Right,  // 3
}

// ── Demo 2: String enum ───────────────────────────────────────────────────────
enum Status {
  Pending  = "PENDING",
  Active   = "ACTIVE",
  Inactive = "INACTIVE",
  Banned   = "BANNED",
}

// ── Demo 3: const enum (inlined at compile time) ──────────────────────────────
// const enum Color { Red = 0, Green = 1, Blue = 2 }
// At runtime there is no Color object — references are replaced by their values.
// We simulate that here with a plain const object for the demo.
const ConstColor = { Red: 0, Green: 1, Blue: 2 } as const;
type ConstColor = (typeof ConstColor)[keyof typeof ConstColor];

// ── Demo 4: Pitfall — numeric enum is not type-safe ───────────────────────────
enum Permission {
  Read  = 1,
  Write = 2,
  Admin = 4,
}

// TypeScript allows this — no error at compile time!
function applyPermission(p: Permission): string {
  return `Permission value: ${p}`;
}

// Preferred union alternative
type DirectionUnion = "Up" | "Down" | "Left" | "Right";

const numericMembers: Array<{ key: string; value: number }> = [
  { key: "Up",    value: Direction.Up    },
  { key: "Down",  value: Direction.Down  },
  { key: "Left",  value: Direction.Left  },
  { key: "Right", value: Direction.Right },
];

const stringMembers: Array<{ key: string; value: string }> = [
  { key: "Pending",  value: Status.Pending  },
  { key: "Active",   value: Status.Active   },
  { key: "Inactive", value: Status.Inactive },
  { key: "Banned",   value: Status.Banned   },
];

type EnumKey = "Up" | "Down" | "Left" | "Right";
type StatusKey = "Pending" | "Active" | "Inactive" | "Banned";

export default function EnumsPage() {
  const [selectedDir, setSelectedDir] = useState<EnumKey>("Up");
  const [selectedStatus, setSelectedStatus] = useState<StatusKey>("Active");

  const dirValue = Direction[selectedDir as keyof typeof Direction];
  const statusValue = Status[selectedStatus as keyof typeof Status];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">📌 Enums</h1>
      <p className="text-slate-400 mb-8">
        Enums let you define a set of named constants. TypeScript has numeric enums, string enums, and <code className="text-blue-300">const enum</code>.
        Each has different trade-offs around type safety, debuggability, and bundle size.
      </p>

      {/* ── Demo 1: Numeric enum ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Numeric Enum</h2>
        <p className="text-slate-400 text-sm mb-3">
          Members auto-increment from 0 by default. TypeScript emits a bidirectional mapping object —
          you can look up both <code className="text-blue-300">Direction.Up → 0</code> and <code className="text-blue-300">Direction[0] → "Up"</code>.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`enum Direction {
  Up,     // 0
  Down,   // 1
  Left,   // 2
  Right,  // 3
}

Direction.Up      // 0
Direction["Up"]   // 0
Direction[0]      // "Up"  (reverse mapping)`}</pre>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {numericMembers.map(({ key, value }) => (
            <div key={key} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-center text-sm">
              <div className="text-blue-400 font-mono font-bold">{key}</div>
              <div className="text-slate-500 text-xs mt-1">= {value}</div>
              <div className="text-slate-500 text-xs">reverse: "{key}"</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 2: String enum ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. String Enum</h2>
        <p className="text-slate-400 text-sm mb-3">
          String enum values must be explicitly assigned. There is <strong className="text-slate-200">no auto-increment</strong> and
          no reverse mapping — the emitted JS is a simple object. This makes string enums much more debuggable.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`enum Status {
  Pending  = "PENDING",
  Active   = "ACTIVE",
  Inactive = "INACTIVE",
  Banned   = "BANNED",
}

// At runtime: { Pending: "PENDING", Active: "ACTIVE", ... }
// No reverse mapping: Status["PENDING"] is undefined`}</pre>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {stringMembers.map(({ key, value }) => (
            <div key={key} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-center text-sm">
              <div className="text-blue-400 font-mono font-bold">{key}</div>
              <div className="text-slate-500 text-xs mt-1">= "{value}"</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 3: const enum ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. <code className="text-blue-300">const enum</code> — Compile-Time Inlining</h2>
        <p className="text-slate-400 text-sm mb-3">
          A <code className="text-blue-300">const enum</code> is erased entirely at compile time — every use is replaced
          by the literal value. No runtime object is emitted. This shrinks bundles but loses the reverse-mapping convenience.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`const enum Color { Red = 0, Green = 1, Blue = 2 }

// Source:
const c = Color.Red;

// Compiled output:
const c = 0;  // ← enum reference replaced by literal

// ⚠️  You cannot iterate a const enum or access it at runtime.
// ⚠️  Incompatible with --isolatedModules (used by Vite, esbuild, SWC).`}</pre>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(ConstColor).map(([k, v]) => (
            <div key={k} className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-center text-sm">
              <div className="text-blue-400 font-mono font-bold">{k}</div>
              <div className="text-slate-500 text-xs mt-1">inlined as {v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo 4: Pitfalls ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Enum Pitfalls & Union Alternatives</h2>
        <p className="text-slate-400 text-sm mb-3">
          Numeric enums accept <em>any number</em> — TypeScript won't complain. String unions or
          <code className="text-blue-300"> as const</code> objects are safer alternatives.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`enum Permission { Read = 1, Write = 2, Admin = 4 }

function applyPermission(p: Permission) { ... }

applyPermission(Permission.Read);  // ✓ fine
applyPermission(999);              // ✓ No TS error! Numeric enums are open.

// ── Preferred alternative 1: string union ───────────────────────────────────
type DirectionUnion = "Up" | "Down" | "Left" | "Right";

// ── Preferred alternative 2: as const object ────────────────────────────────
const Dir = { Up: "Up", Down: "Down", Left: "Left", Right: "Right" } as const;
type Dir = (typeof Dir)[keyof typeof Dir];  // "Up" | "Down" | "Left" | "Right"

applyPermission(999); // → "${applyPermission(999 as Permission)}"`}</pre>
        <div className="bg-amber-950 border border-amber-700 rounded-lg p-3 text-sm text-amber-300">
          ⚠️ <strong>Gotcha:</strong> <code>applyPermission(999)</code> compiles without error when using a numeric enum.
          TypeScript treats numeric enum types as effectively just <code>number</code>.
        </div>
      </section>

      {/* ── Interactive ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">5. Interactive: Explore Enum Members</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <p className="text-sm text-slate-400 mb-3 font-semibold">Numeric enum — Direction</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {(["Up", "Down", "Left", "Right"] as EnumKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setSelectedDir(k)}
                  className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${selectedDir === k ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="text-sm space-y-1 font-mono">
              <div><span className="text-slate-400">key: </span><span className="text-blue-400">"{selectedDir}"</span></div>
              <div><span className="text-slate-400">value: </span><span className="text-blue-400">{dirValue}</span></div>
              <div><span className="text-slate-400">reverse: </span><span className="text-blue-400">Direction[{dirValue}] = "{selectedDir}"</span></div>
            </div>
          </div>
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <p className="text-sm text-slate-400 mb-3 font-semibold">String enum — Status</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {(["Pending", "Active", "Inactive", "Banned"] as StatusKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setSelectedStatus(k)}
                  className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${selectedStatus === k ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="text-sm space-y-1 font-mono">
              <div><span className="text-slate-400">key: </span><span className="text-blue-400">"{selectedStatus}"</span></div>
              <div><span className="text-slate-400">value: </span><span className="text-blue-400">"{statusValue}"</span></div>
              <div><span className="text-slate-400">reverse: </span><span className="text-slate-500">undefined (no reverse mapping)</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Numeric enums</strong> emit a bidirectional mapping object — both name→value and value→name. String enums do not.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Type safety gap:</strong> Numeric enums accept any <code>number</code> argument. This is a known weakness — string enums are more precise.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200"><code>const enum</code></strong> is inlined at compile time (zero runtime cost), but it's incompatible with <code>isolatedModules</code> — which Vite, esbuild, and SWC all require.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Best practice:</strong> Prefer <code>as const</code> objects with derived union types — they're tree-shakeable, iterable, and work in all build setups.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span>To iterate an enum's values at runtime, use <code>Object.values(Direction)</code> — but filter out numbers for numeric enums since the reverse-mapping doubles the entries.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Prefer string enums or <code className="text-blue-300">as const</code> union types (<code className="text-blue-300">type Direction = "Up" | "Down"</code>) over numeric enums —
        they're more readable, debuggable, and type-safe. <code className="text-blue-300">const enum</code> saves bytes but breaks with
        modern bundlers that use <code className="text-blue-300">isolatedModules</code>.
      </div>
    </div>
  );
}
