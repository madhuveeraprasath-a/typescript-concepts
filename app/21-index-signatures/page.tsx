"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: Basic index signature ─────────────────────────────────────────────
interface ScoreMap {
  [player: string]: number;
}

function getTopScorer(scores: ScoreMap): string {
  const entries = Object.entries(scores);
  if (entries.length === 0) return "No players";
  const top = entries.reduce((best, cur) => (cur[1] > best[1] ? cur : best));
  return `${top[0]}: ${top[1]} pts`;
}

// ── Demo 2: Mixing known + unknown keys ───────────────────────────────────────
interface Document {
  id: number;
  title: string;
  [key: string]: unknown;
}

const doc: Document = {
  id: 1,
  title: "TypeScript Guide",
  author: "Alice",
  tags: ["ts", "types"],
};

// ── Demo 3: Readonly index signature ─────────────────────────────────────────
interface ReadonlyMap {
  readonly [key: string]: string;
}

export default function IndexSignaturesPage() {
  const [dictEntries, setDictEntries] = useState<Record<string, number>>({
    Alice: 95,
    Bob: 87,
    Carol: 92,
  });
  const [newKey, setNewKey] = useState("Dave");
  const [newVal, setNewVal] = useState("78");
  const [error, setError] = useState("");

  function addEntry() {
    const val = Number(newVal);
    if (!newKey.trim()) { setError("Key cannot be empty"); return; }
    if (isNaN(val)) { setError("Value must be a number"); return; }
    setError("");
    setDictEntries((prev) => ({ ...prev, [newKey.trim()]: val }));
    setNewKey("");
    setNewVal("");
  }

  function removeEntry(key: string) {
    setDictEntries((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">📇 Index Signatures</h1>
      <p className="text-slate-400 mb-8">
        Index signatures describe objects with dynamic (unknown) keys. They let you say "this object can have any
        string key, and all values are of type <code className="text-blue-300">T</code>."
      </p>

      {/* ── Demo 1: Basic index signature ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Basic Index Signature</h2>
        <p className="text-slate-400 text-sm mb-3">
          Syntax: <code className="text-blue-300">[key: string]: ValueType</code>. The key name (<code className="text-blue-300">key</code>)
          is just for documentation — it doesn't affect the type.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface ScoreMap {
  [player: string]: number;
}

const scores: ScoreMap = {
  Alice: 95,
  Bob:   87,
  Carol: 92,
};

scores["Alice"]    // number ✅
scores["Dave"]     // number (could be undefined at runtime!) ⚠️
scores[42]         // ❌ Error: 42 is not string

// Key types allowed: string, number, symbol, template literals
interface NumericMap {
  [index: number]: string;   // array-like
}`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">scores["Alice"] → </span><span className="text-blue-400 font-mono">95</span></div>
          <div><span className="text-slate-400">scores["Bob"] → </span><span className="text-blue-400 font-mono">87</span></div>
          <div><span className="text-slate-400">getTopScorer(scores) → </span><span className="text-blue-400 font-mono">{getTopScorer({ Alice: 95, Bob: 87, Carol: 92 })}</span></div>
        </div>
      </section>

      {/* ── Demo 2: Record<K, V> ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. <code className="text-blue-300">Record&lt;K, V&gt;</code> — Cleaner Syntax</h2>
        <p className="text-slate-400 text-sm mb-3">
          <code className="text-blue-300">Record&lt;string, number&gt;</code> is equivalent to <code className="text-blue-300">{"{ [key: string]: number }"}</code>.
          It's more readable and also allows union key types.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// These are equivalent:
interface ScoreMap { [key: string]: number }
type ScoreMap = Record<string, number>;

// But Record is more powerful — K can be a union:
type Direction = "north" | "south" | "east" | "west";
type Distances = Record<Direction, number>;
// All 4 keys are required!

const distances: Distances = {
  north: 10, south: 20, east: 15, west: 5
};

// Partial<Record<K, V>> for optional keys:
type PartialDistances = Partial<Record<Direction, number>>;
const partial: PartialDistances = { north: 10 };  // ✅`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">Record&lt;"north" | "south", number&gt; → </span>
            <span className="text-blue-400 font-mono">both keys required</span></div>
          <div><span className="text-slate-400">Record&lt;string, number&gt; → </span>
            <span className="text-blue-400 font-mono">any string key, all values are number</span></div>
          <div><span className="text-slate-400">Record&lt;string, unknown&gt; → </span>
            <span className="text-blue-400 font-mono">any string key, any value (use this over any)</span></div>
        </div>
      </section>

      {/* ── Demo 3: Mixing known + unknown keys ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Mixing Known &amp; Dynamic Keys</h2>
        <p className="text-slate-400 text-sm mb-3">
          You can combine explicit properties with an index signature — but all known properties must have
          types compatible with the index signature's value type.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface Document {
  id: number;
  title: string;
  [key: string]: unknown;  // unknown is compatible with number and string ✅
}

// This would NOT work:
interface Bad {
  id: number;
  [key: string]: string;  // ❌ id is number, not string
}

const doc: Document = {
  id: 1,
  title: "TypeScript Guide",
  author: "Alice",        // extra key ✅
  tags: ["ts", "types"],  // extra key ✅
};

doc.id      // number ✅
doc.title   // string ✅
doc.author  // unknown (needs narrowing)`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">doc.id → </span><span className="text-blue-400 font-mono">{doc.id}</span><span className="text-slate-500 ml-2">(number)</span></div>
          <div><span className="text-slate-400">doc.title → </span><span className="text-blue-400 font-mono">{doc.title}</span><span className="text-slate-500 ml-2">(string)</span></div>
          <div><span className="text-slate-400">doc.author → </span><span className="text-blue-400 font-mono">{String(doc.author)}</span><span className="text-slate-500 ml-2">(unknown — must narrow)</span></div>
          <div><span className="text-slate-400">doc.tags → </span><span className="text-blue-400 font-mono">{JSON.stringify(doc.tags)}</span><span className="text-slate-500 ml-2">(unknown — must narrow)</span></div>
        </div>
      </section>

      {/* ── Demo 4: Readonly index signature ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. <code className="text-blue-300">readonly</code> Index Signature</h2>
        <p className="text-slate-400 text-sm mb-3">
          Add <code className="text-blue-300">readonly</code> to prevent mutation of any indexed property.
          Also shows the difference between <code className="text-blue-300">noUncheckedIndexedAccess</code> behavior.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface ReadonlyMap {
  readonly [key: string]: string;
}

const env: ReadonlyMap = { NODE_ENV: "production", PORT: "3000" };
env["NODE_ENV"]         // string ✅ — can read
env["NODE_ENV"] = "dev" // ❌ Error: index signature is readonly

// With noUncheckedIndexedAccess in tsconfig:
interface ScoreMap { [key: string]: number }
const scores: ScoreMap = { Alice: 95 };
const val = scores["Unknown"]; // type is number | undefined (safer!)

// Without that flag:
const val2 = scores["Unknown"]; // type is number (but runtime: undefined)
                                 // — potential bug!`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">readonly [key: string]: string → </span>
            <span className="text-blue-400 font-mono">read ✅ write ❌</span></div>
          <div><span className="text-slate-400">noUncheckedIndexedAccess → </span>
            <span className="text-blue-400 font-mono">scores["key"] is number | undefined</span></div>
        </div>
      </section>

      {/* ── Interactive: build a typed dictionary ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">5. Interactive: Typed Dictionary <code className="text-blue-300">Record&lt;string, number&gt;</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Add or remove entries. The index signature enforces that all values must be numbers.
        </p>
        <div className="flex gap-2 mb-3 flex-wrap">
          <input
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder="Key (string)"
            className="flex-1 min-w-32 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
          />
          <input
            value={newVal}
            onChange={(e) => setNewVal(e.target.value)}
            placeholder="Value (number)"
            className="w-36 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
          />
          <button
            onClick={addEntry}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Add Entry
          </button>
        </div>
        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          <div className="grid grid-cols-3 text-xs font-semibold text-slate-400 uppercase tracking-wide px-4 py-2 bg-slate-900 border-b border-slate-700">
            <span>Key</span><span>Value (number)</span><span>Action</span>
          </div>
          {Object.entries(dictEntries).length === 0 && (
            <div className="px-4 py-3 text-sm text-slate-500">Dictionary is empty</div>
          )}
          {Object.entries(dictEntries).map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 items-center px-4 py-2 border-b border-slate-700 last:border-0 text-sm">
              <span className="font-mono text-slate-300">{k}</span>
              <span className="font-mono text-blue-400">{v}</span>
              <button
                onClick={() => removeEntry(k)}
                className="text-red-400 hover:text-red-300 text-xs font-semibold w-fit transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 bg-slate-900 rounded-lg p-3 border border-slate-700 text-xs text-slate-400">
          <span className="text-blue-400">Type: </span>
          <span className="font-mono">Record&lt;string, number&gt;</span> — all values enforced as <span className="font-mono text-blue-300">number</span>.
          Top scorer: <span className="text-blue-400 font-mono">{getTopScorer(dictEntries)}</span>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Index signature vs Record:</strong> They're equivalent for <code>string</code> keys. Use <code>Record&lt;K, V&gt;</code> when K is a union literal — it makes all keys required.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Runtime safety gap:</strong> TypeScript types <code>obj["missing"]</code> as the value type, not <code>T | undefined</code> — unless you enable <code>noUncheckedIndexedAccess</code> in tsconfig.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Known key compatibility:</strong> When mixing explicit properties with an index signature, all explicit property types must be assignable to the index signature's value type.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Map vs index signature:</strong> For dynamic key-value stores, ES6 <code>Map</code> is safer at runtime (no prototype collision). Index signatures are for plain object shapes.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Template literal keys:</strong> TypeScript supports <code>{"[key: `data-${string}`]: string"}</code> — index signatures with template literal key types.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Index signatures describe objects with dynamic keys. Use <code className="text-blue-300">Record&lt;K, V&gt;</code> for
        cleaner syntax. The value type applies to ALL dynamic keys — even known ones, so they must be compatible.
        Enable <code className="text-blue-300">noUncheckedIndexedAccess</code> to make TypeScript correctly type
        indexed access as <code className="text-blue-300">T | undefined</code>.
      </div>
    </div>
  );
}
