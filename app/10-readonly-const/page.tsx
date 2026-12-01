"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: readonly on interface property ────────────────────────────────────
interface Config {
  readonly host: string;
  readonly port: number;
  retries: number;        // mutable — allowed to change
}

// ── Demo 2: as const ──────────────────────────────────────────────────────────
const ROUTES = {
  home:     "/",
  about:    "/about",
  settings: "/settings",
} as const;
// Type: { readonly home: "/"; readonly about: "/about"; readonly settings: "/settings" }

type Route = (typeof ROUTES)[keyof typeof ROUTES]; // "/" | "/about" | "/settings"

// ── Demo 3: Readonly<T> utility ───────────────────────────────────────────────
interface User {
  name: string;
  email: string;
  age: number;
}
// Readonly<User> = { readonly name: string; readonly email: string; readonly age: number }

// ── Demo 4: ReadonlyArray<T> ──────────────────────────────────────────────────
const frozenItems: ReadonlyArray<string> = ["apple", "banana", "cherry"];
// frozenItems.push("grape")  → Error: Property 'push' does not exist on type 'readonly string[]'
// frozenItems[0] = "mango"   → Error: Index signature in type 'readonly string[]' only permits reading

// Mutable for comparison
const mutableItems: string[] = ["apple", "banana", "cherry"];

// ── Demo: const vs readonly ───────────────────────────────────────────────────
// const applies to the BINDING — you can't reassign the variable.
// readonly applies to the PROPERTY — you can't mutate the value.

export default function ReadonlyConstPage() {
  const [mutationLog, setMutationLog] = useState<string[]>([]);
  const [configRetries, setConfigRetries] = useState<number>(3);
  const [activeRoute, setActiveRoute] = useState<Route>("/");

  function tryMutateReadonly() {
    // This would be a TypeScript error:
    // config.host = "evil.com"; // Error: Cannot assign to 'host' because it is a read-only property
    setMutationLog((prev) => [
      ...prev,
      `✗ config.host = "evil.com"  → TS Error: read-only property`,
    ]);
  }

  function tryMutateRetries() {
    const next = configRetries + 1;
    setConfigRetries(next);
    setMutationLog((prev) => [
      ...prev,
      `✓ config.retries = ${next}  → OK (retries is mutable)`,
    ]);
  }

  function tryMutateFrozenArray() {
    setMutationLog((prev) => [
      ...prev,
      `✗ frozenItems.push("grape")  → TS Error: Property 'push' does not exist on ReadonlyArray`,
    ]);
  }

  function tryMutateMutableArray() {
    mutableItems.push("grape" + Math.random().toFixed(1));
    setMutationLog((prev) => [
      ...prev,
      `✓ mutableItems.push("grape")  → OK, now length=${mutableItems.length}`,
    ]);
  }

  const config: Config = { host: "api.example.com", port: 443, retries: configRetries };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">🔒 Readonly & Const</h1>
      <p className="text-slate-400 mb-8">
        TypeScript offers multiple layers of immutability: <code className="text-blue-300">readonly</code> on properties,
        <code className="text-blue-300"> as const</code> on literals, <code className="text-blue-300">Readonly&lt;T&gt;</code> as a utility type,
        and <code className="text-blue-300">ReadonlyArray&lt;T&gt;</code> for arrays.
        Each solves a different problem.
      </p>

      {/* ── Demo 1: readonly property ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. <code className="text-blue-300">readonly</code> on Interface Properties</h2>
        <p className="text-slate-400 text-sm mb-3">
          Marking an interface property <code className="text-blue-300">readonly</code> prevents reassignment after the object is created.
          Some properties can be readonly while others remain mutable.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface Config {
  readonly host: string;   // cannot be changed after creation
  readonly port: number;   // cannot be changed after creation
  retries: number;         // mutable
}

const config: Config = { host: "api.example.com", port: 443, retries: 3 };

config.host = "evil.com";  // ✗ Error: Cannot assign to 'host' (read-only)
config.retries = 5;        // ✓ OK`}</pre>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <div className="text-sm font-mono mb-3 space-y-1">
            <div><span className="text-slate-400">config.host: </span><span className="text-blue-400">"{config.host}"</span> <span className="text-slate-600">(readonly)</span></div>
            <div><span className="text-slate-400">config.port: </span><span className="text-blue-400">{config.port}</span> <span className="text-slate-600">(readonly)</span></div>
            <div><span className="text-slate-400">config.retries: </span><span className="text-blue-400">{config.retries}</span> <span className="text-slate-600">(mutable)</span></div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={tryMutateReadonly}
              className="bg-red-900 hover:bg-red-800 text-red-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-red-700"
            >
              Try mutate host (readonly)
            </button>
            <button
              onClick={tryMutateRetries}
              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            >
              Increment retries (mutable)
            </button>
          </div>
        </div>
      </section>

      {/* ── Demo 2: as const ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. <code className="text-blue-300">as const</code> — Freeze Entire Literal</h2>
        <p className="text-slate-400 text-sm mb-3">
          <code className="text-blue-300">as const</code> does two things: makes all properties <code className="text-blue-300">readonly</code>, and
          narrows each value to its <em>literal type</em> instead of the widened type.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// Without as const:
const ROUTES = { home: "/" };
// Type: { home: string }  ← widened to string

// With as const:
const ROUTES = { home: "/", about: "/about" } as const;
// Type: { readonly home: "/"; readonly about: "/about" }  ← literal types!

// Extract union of values — common enum pattern:
type Route = (typeof ROUTES)[keyof typeof ROUTES];
// Type: "/" | "/about" | "/settings"`}</pre>
        <div className="flex flex-wrap gap-2 mb-3">
          {(Object.entries(ROUTES) as Array<[string, Route]>).map(([key, path]) => (
            <button
              key={key}
              onClick={() => setActiveRoute(path)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${activeRoute === path ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono">
          <span className="text-slate-400">activeRoute: </span>
          <span className="text-blue-400">"{activeRoute}"</span>
          <span className="text-slate-500 ml-2">← literal type, not just string</span>
        </div>
      </section>

      {/* ── Demo 3: Readonly<T> ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. <code className="text-blue-300">Readonly&lt;T&gt;</code> Utility Type</h2>
        <p className="text-slate-400 text-sm mb-3">
          <code className="text-blue-300">Readonly&lt;T&gt;</code> applies <code className="text-blue-300">readonly</code> to every property of an existing type —
          useful for function arguments you want to protect from mutation.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface User { name: string; email: string; age: number }

// Applying Readonly<T>:
type FrozenUser = Readonly<User>;
// { readonly name: string; readonly email: string; readonly age: number }

// Practical use — prevent mutation inside a function:
function displayUser(user: Readonly<User>) {
  console.log(user.name);
  user.name = "hack";  // ✗ Error: Cannot assign to 'name' (read-only)
}

// Readonly is SHALLOW — nested objects are still mutable!
interface Team { name: string; members: User[] }
type FrozenTeam = Readonly<Team>;
// members itself is readonly, but members[0].name is NOT.`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-2">
          <div className="text-slate-400 text-xs mb-2 font-semibold">Readonly&lt;User&gt; properties:</div>
          {(["name", "email", "age"] as const).map((key) => (
            <div key={key} className="flex items-center gap-2 font-mono">
              <span className="text-slate-500 text-xs">readonly</span>
              <span className="text-blue-400">{key}</span>
              <span className="text-slate-500">:</span>
              <span className="text-slate-300">{key === "age" ? "number" : "string"}</span>
            </div>
          ))}
          <div className="text-amber-400 text-xs mt-2">⚠️ Readonly is shallow — nested object properties are still mutable!</div>
        </div>
      </section>

      {/* ── Demo 4: ReadonlyArray ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. <code className="text-blue-300">ReadonlyArray&lt;T&gt;</code> vs Mutable Array</h2>
        <p className="text-slate-400 text-sm mb-3">
          A <code className="text-blue-300">ReadonlyArray</code> blocks all mutating methods:
          <code className="text-blue-300"> push</code>, <code className="text-blue-300">pop</code>,
          <code className="text-blue-300"> splice</code>, <code className="text-blue-300">sort</code>, index-assignment.
          Read-only methods (<code className="text-blue-300">map</code>, <code className="text-blue-300">filter</code>,
          <code className="text-blue-300"> slice</code>) remain available.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`const frozen: ReadonlyArray<string> = ["apple", "banana", "cherry"];
// or equivalently:
const frozen: readonly string[] = ["apple", "banana", "cherry"];

frozen.push("grape");   // ✗ Error: Property 'push' does not exist on ReadonlyArray
frozen[0] = "mango";   // ✗ Error: Index signature only permits reading
frozen.sort();         // ✗ Error: Property 'sort' does not exist on ReadonlyArray

frozen.map(s => s.toUpperCase());  // ✓ OK — map returns a new array
frozen.filter(s => s.length > 5); // ✓ OK
frozen.slice(0, 2);                // ✓ OK`}</pre>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={tryMutateFrozenArray}
            className="bg-red-900 hover:bg-red-800 text-red-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-red-700"
          >
            frozenItems.push("grape") — readonly
          </button>
          <button
            onClick={tryMutateMutableArray}
            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
          >
            mutableItems.push("grape") — mutable
          </button>
        </div>
      </section>

      {/* ── Mutation log ── */}
      {mutationLog.length > 0 && (
        <div className="mb-8 bg-slate-800 rounded-xl p-4 border border-slate-700">
          <div className="text-sm font-semibold text-slate-400 mb-2">Mutation log:</div>
          <ul className="space-y-1">
            {mutationLog.map((entry, i) => (
              <li key={i} className={`text-xs font-mono ${entry.startsWith("✓") ? "text-green-400" : "text-red-400"}`}>
                {entry}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── const vs readonly summary ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">5. <code className="text-blue-300">const</code> vs <code className="text-blue-300">readonly</code> — What Each Protects</h2>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700">{`// const: protects the BINDING (you can't reassign the variable)
const x = { a: 1 };
x = { a: 2 };    // ✗ Error: Assignment to constant variable
x.a = 2;         // ✓ OK — const doesn't prevent property mutation!

// readonly: protects the PROPERTY (you can't mutate the value)
interface Foo { readonly a: number }
let foo: Foo = { a: 1 };
foo = { a: 2 };  // ✓ OK — reassigning the variable is fine
foo.a = 2;       // ✗ Error: Cannot assign to 'a' (read-only)

// as const: protects BOTH — readonly properties + literal types
const cfg = { port: 443 } as const;
cfg.port = 8080; // ✗ Error: read-only
cfg = {};        // ✗ Error: const binding`}</pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Readonly is shallow:</strong> <code>Readonly&lt;T&gt;</code> only protects the top-level properties. Nested objects are still mutable. Use recursive <code>DeepReadonly</code> for full immutability.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">as const is the enum killer:</strong> <code>{`{ Up: "Up", Down: "Down" } as const`}</code> gives you a type-safe, iterable, tree-shakeable alternative to numeric enums.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">const vs readonly:</strong> <code>const</code> prevents rebinding a variable. <code>readonly</code> prevents mutating a property. They're orthogonal — you need both.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Function args:</strong> Accept <code>Readonly&lt;T&gt;</code> or <code>readonly T[]</code> parameters to signal "I won't mutate this" — it's a great API contract.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Widening:</strong> You can assign a <code>readonly</code> array to a mutable array type (and vice versa with a cast) — readonly is not a runtime guarantee.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        <code className="text-blue-300">readonly</code> prevents property mutation.{" "}
        <code className="text-blue-300">as const</code> makes the whole value immutable AND narrows to literal types.
        Use <code className="text-blue-300">as const</code> for config objects and enum-like data —
        it's one of TypeScript's most powerful and underused features.
      </div>
    </div>
  );
}
