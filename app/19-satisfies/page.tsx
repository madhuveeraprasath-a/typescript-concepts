"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: satisfies vs as vs annotation ─────────────────────────────────────
type ColorValue = string | number[];

const paletteAs = { red: [255, 0, 0], green: "#00ff00" } as Record<string, ColorValue>;
// paletteAs.red is ColorValue (string | number[]) — lost!

const paletteSatisfies = { red: [255, 0, 0], green: "#00ff00" } satisfies Record<string, ColorValue>;
// paletteSatisfies.red is number[] — preserved!
// paletteSatisfies.green is string — preserved!

// ── Demo 2: Config object validation ─────────────────────────────────────────
interface AppConfig {
  port: number;
  host: string;
  debug: boolean;
}

const config = {
  port: 3000,
  host: "localhost",
  debug: true,
} satisfies AppConfig;
// config.port is 3000 (literal), not just number

// ── Demo 3: satisfies with union keeps narrow type ────────────────────────────
type Route = { path: string; exact?: boolean } | string;

const routes = {
  home: { path: "/", exact: true },
  about: "/about",
  contact: { path: "/contact" },
} satisfies Record<string, Route>;
// routes.home is { path: string; exact: boolean } — not Route
// routes.about is string — not Route

function describeRoute(key: "home" | "about" | "contact"): string {
  const r = routes[key];
  if (typeof r === "string") return `Simple route: ${r}`;
  const exact = "exact" in r ? r.exact : false;
  return `Object route: ${r.path}${exact ? " (exact)" : ""}`;
}

export default function SatisfiesPage() {
  const [approach, setApproach] = useState<"annotation" | "as" | "satisfies">("satisfies");
  const [selectedKey, setSelectedKey] = useState<"home" | "about" | "contact">("home");

  const annotationExample = `// 1. Type annotation — widened, but checked
const palette: Record<string, ColorValue> = {
  red: [255, 0, 0],
  green: "#00ff00",
};
palette.red        // ColorValue (string | number[]) ❌ autocomplete lost
palette.red.map    // ERROR — might be string ❌`;

  const asExample = `// 2. Type assertion (as) — no checking, widened
const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
} as Record<string, ColorValue>;
palette.red        // ColorValue (string | number[]) ❌
// Also: no error even if you spell keys wrong ⚠️`;

  const satisfiesExample = `// 3. satisfies — checked AND keeps precise type ✅
const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
} satisfies Record<string, ColorValue>;
palette.red        // number[] ✅ precise type kept
palette.green      // string ✅ precise type kept
palette.red.map(x => x * 2)  // ✅ works!`;

  const exampleCode = approach === "annotation"
    ? annotationExample
    : approach === "as"
    ? asExample
    : satisfiesExample;

  const redType =
    approach === "satisfies"
      ? "number[] (precise ✅)"
      : "string | number[] (widened ❌)";
  const greenType =
    approach === "satisfies"
      ? "string (precise ✅)"
      : "string | number[] (widened ❌)";

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">✅ satisfies Operator</h1>
      <p className="text-slate-400 mb-8">
        The <code className="text-blue-300">satisfies</code> operator (TypeScript 4.9+) validates a value against a type
        without widening the inferred type. You get type safety AND keep precise literal/narrow types.
      </p>

      {/* ── Demo 1: Three approaches compared ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Annotation vs <code className="text-blue-300">as</code> vs <code className="text-blue-300">satisfies</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Three ways to constrain an object to a type — with very different results for inference.
        </p>
        <div className="flex gap-2 mb-3 flex-wrap">
          {(["annotation", "as", "satisfies"] as const).map((a) => (
            <button
              key={a}
              onClick={() => setApproach(a)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                approach === a
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {a === "annotation" ? "Type annotation" : a === "as" ? "as assertion" : "satisfies"}
            </button>
          ))}
        </div>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">
          {exampleCode}
        </pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-400">palette.red type:</span>
            <span className={`font-mono ${approach === "satisfies" ? "text-blue-400" : "text-red-400"}`}>{redType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">palette.green type:</span>
            <span className={`font-mono ${approach === "satisfies" ? "text-blue-400" : "text-red-400"}`}>{greenType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Type error on typo:</span>
            <span className={`font-mono ${approach === "as" ? "text-red-400" : "text-blue-400"}`}>
              {approach === "as" ? "No ❌ (dangerous)" : "Yes ✅"}
            </span>
          </div>
        </div>
      </section>

      {/* ── Demo 2: Palette example ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. Palette — Type Narrowing Preserved</h2>
        <p className="text-slate-400 text-sm mb-3">
          The classic <code className="text-blue-300">satisfies</code> example. Each value keeps its narrow type
          even though the constraint is <code className="text-blue-300">Record&lt;string, string | number[]&gt;</code>.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type ColorValue = string | number[];

const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
} satisfies Record<string, ColorValue>;

// TypeScript knows these:
palette.red          // number[]   — can call .map(), .filter()
palette.green        // string     — can call .toUpperCase()
palette.red.map(x => x * 2)   // ✅ [510, 0, 0]
palette.green.toUpperCase()   // ✅ "#00FF00"

// Without satisfies (annotation), both would be string | number[]
// and you'd need type assertions everywhere`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-2">
          <div><span className="text-slate-400">palette.red.map(x =&gt; x * 2) → </span>
            <span className="text-blue-400 font-mono">[{paletteSatisfies.red.map((x: number) => x * 2).join(", ")}]</span>
          </div>
          <div><span className="text-slate-400">palette.green.toUpperCase() → </span>
            <span className="text-blue-400 font-mono">{paletteSatisfies.green.toUpperCase()}</span>
          </div>
          <div><span className="text-slate-400">paletteAs.red.map(...) → </span>
            <span className="text-red-400 font-mono">TS Error — type is string | number[], not number[]</span>
          </div>
        </div>
      </section>

      {/* ── Demo 3: Config validation ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Config Object Validation</h2>
        <p className="text-slate-400 text-sm mb-3">
          Use <code className="text-blue-300">satisfies</code> to validate that a config matches an interface while
          keeping literal types for autocomplete and exhaustive checks.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface AppConfig {
  port: number;
  host: string;
  debug: boolean;
}

// With annotation:
const config: AppConfig = { port: 3000, host: "localhost", debug: true };
config.port  // number — loses the literal 3000

// With satisfies:
const config = {
  port: 3000,
  host: "localhost",
  debug: true,
} satisfies AppConfig;
config.port   // 3000 (literal!) — not just number
// Extra key would still cause an error ✅
// Missing required key would still cause an error ✅`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">config.port → </span><span className="text-blue-400 font-mono">{config.port}</span><span className="text-slate-500 ml-2">(literal 3000, not just number)</span></div>
          <div><span className="text-slate-400">config.host → </span><span className="text-blue-400 font-mono">{config.host}</span></div>
          <div><span className="text-slate-400">config.debug → </span><span className="text-blue-400 font-mono">{String(config.debug)}</span></div>
        </div>
      </section>

      {/* ── Demo 4: Routes — interactive ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Interactive: Routes with Mixed Types</h2>
        <p className="text-slate-400 text-sm mb-3">
          A routes map where values can be a <code className="text-blue-300">string</code> or an object.
          With <code className="text-blue-300">satisfies</code>, each key keeps its precise type.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type Route = { path: string; exact?: boolean } | string;

const routes = {
  home:    { path: "/", exact: true },
  about:   "/about",
  contact: { path: "/contact" },
} satisfies Record<string, Route>;

// routes.home    is { path: string; exact: boolean }
// routes.about   is string
// routes.contact is { path: string }`}</pre>
        <div className="flex gap-2 mb-3 flex-wrap">
          {(["home", "about", "contact"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setSelectedKey(k)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedKey === k
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              routes.{k}
            </button>
          ))}
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-2">
          <div>
            <span className="text-slate-400">Raw value: </span>
            <span className="text-blue-400 font-mono">
              {JSON.stringify(routes[selectedKey])}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Inferred type: </span>
            <span className="text-blue-400 font-mono">
              {selectedKey === "about"
                ? "string"
                : selectedKey === "home"
                ? '{ path: string; exact: boolean }'
                : "{ path: string }"}
            </span>
          </div>
          <div>
            <span className="text-slate-400">describeRoute(key): </span>
            <span className="text-blue-400 font-mono">{describeRoute(selectedKey)}</span>
          </div>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">satisfies vs annotation:</strong> An annotation (<code>const x: T = ...</code>) widens the type to <code>T</code>. <code>satisfies</code> validates against <code>T</code> but keeps the precise inferred type.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">satisfies vs as:</strong> <code>as</code> is an assertion — it skips type checking entirely and can lie. <code>satisfies</code> actually checks the value. Never use <code>as</code> as a workaround for type errors.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Best use cases:</strong> Configuration objects, lookup maps, any object where you want both validation and precise property types.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Added in TypeScript 4.9</strong> — if asked when to use it, emphasize: when you need type checking without losing autocomplete on specific properties.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Excess property checks:</strong> <code>satisfies</code> catches extra keys just like an annotation does — you get the best of both worlds.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        <code className="text-blue-300">satisfies</code> validates a value against a type WITHOUT widening it. You get
        type checking AND keep the precise inferred type. It is the best of both worlds: safety + autocomplete.
        Use it instead of type annotations when you care about the narrow types of individual properties.
      </div>
    </div>
  );
}
