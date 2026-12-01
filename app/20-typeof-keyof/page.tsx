"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: typeof for creating types from values ─────────────────────────────
const defaultConfig = {
  host: "localhost",
  port: 3000,
  debug: false,
  maxRetries: 3,
};
type Config = typeof defaultConfig;
// { host: string; port: number; debug: boolean; maxRetries: number }

// ── Demo 2: keyof ─────────────────────────────────────────────────────────────
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}
type UserKeys = keyof User; // "id" | "name" | "email" | "role"

// ── Demo 3: Indexed access types ─────────────────────────────────────────────
type NameType = User["name"];           // string
type IdOrName = User["id" | "name"];    // number | string
type AllValues = User[keyof User];      // number | string | "admin" | "user"

// ── Demo 4: Type-safe generic get ─────────────────────────────────────────────
function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const sampleUser: User = {
  id: 42,
  name: "Alice",
  email: "alice@example.com",
  role: "admin",
};

function describeType(key: UserKeys): string {
  const val = sampleUser[key];
  return `${JSON.stringify(val)} (${typeof val})`;
}

export default function TypeofKeyofPage() {
  const [selectedKey, setSelectedKey] = useState<UserKeys>("name");
  const [configKey, setConfigKey] = useState<keyof Config>("host");

  const userKeys: UserKeys[] = ["id", "name", "email", "role"];
  const configKeys = Object.keys(defaultConfig) as (keyof Config)[];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">🔑 typeof &amp; keyof</h1>
      <p className="text-slate-400 mb-8">
        <code className="text-blue-300">typeof</code> extracts a type from a value at compile time.
        <code className="text-blue-300"> keyof</code> produces a union of all keys of a type.
        Together they enable powerful type-safe patterns for working with objects.
      </p>

      {/* ── Demo 1: typeof ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. <code className="text-blue-300">typeof</code> — Type from a Value</h2>
        <p className="text-slate-400 text-sm mb-3">
          In a type position, <code className="text-blue-300">typeof x</code> gives you the TypeScript type of <code className="text-blue-300">x</code>.
          Useful for deriving types from constants so the type and value never diverge.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`const defaultConfig = {
  host: "localhost",
  port: 3000,
  debug: false,
  maxRetries: 3,
};

type Config = typeof defaultConfig;
// Equivalent to:
// { host: string; port: number; debug: boolean; maxRetries: number }

function applyConfig(cfg: Config) { /* ... */ }
applyConfig(defaultConfig);              // ✅
applyConfig({ host: "prod", port: 80, debug: true, maxRetries: 5 }); // ✅

// Now if you add a key to defaultConfig, Config updates automatically!`}</pre>
        <div className="flex gap-2 mb-3 flex-wrap">
          {configKeys.map((k) => (
            <button
              key={k}
              onClick={() => setConfigKey(k)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                configKey === k
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              .{k}
            </button>
          ))}
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">defaultConfig.{configKey} = </span>
            <span className="text-blue-400 font-mono">{JSON.stringify(defaultConfig[configKey])}</span>
          </div>
          <div><span className="text-slate-400">TypeScript type: </span>
            <span className="text-blue-400 font-mono">{typeof defaultConfig[configKey]}</span>
          </div>
        </div>
      </section>

      {/* ── Demo 2: keyof ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. <code className="text-blue-300">keyof</code> — Union of All Keys</h2>
        <p className="text-slate-400 text-sm mb-3">
          <code className="text-blue-300">keyof T</code> produces a string literal union of every key in <code className="text-blue-300">T</code>.
          It's the foundation of generic functions that accept any valid key.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}

type UserKeys = keyof User;
// "id" | "name" | "email" | "role"

function getKeys<T>(obj: T): (keyof T)[] {
  return Object.keys(obj as object) as (keyof T)[];
}

// Also works with typeof:
type ConfigKeys = keyof typeof defaultConfig;
// "host" | "port" | "debug" | "maxRetries"`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
          <span className="text-slate-400">keyof User = </span>
          <span className="text-blue-400 font-mono">{userKeys.map(k => `"${k}"`).join(" | ")}</span>
        </div>
      </section>

      {/* ── Demo 3: Indexed access types ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Indexed Access Types — <code className="text-blue-300">T[K]</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Use bracket notation in type position to get the type of a specific property.
          Works with literal types, unions, and <code className="text-blue-300">keyof</code>.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface User { id: number; name: string; email: string; role: "admin" | "user" }

type NameType  = User["name"];           // string
type IdOrName  = User["id" | "name"];    // number | string
type AllValues = User[keyof User];       // number | string | "admin" | "user"

// Works with arrays too:
type Arr = string[];
type Item = Arr[number];                 // string

// Works with tuples:
type Pair = [string, number];
type First = Pair[0];                    // string`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">User["name"] → </span><span className="text-blue-400 font-mono">string</span></div>
          <div><span className="text-slate-400">User["id" | "name"] → </span><span className="text-blue-400 font-mono">number | string</span></div>
          <div><span className="text-slate-400">User[keyof User] → </span><span className="text-blue-400 font-mono">number | string | "admin" | "user"</span></div>
        </div>
      </section>

      {/* ── Demo 4: Type-safe get — interactive ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Interactive: Type-Safe <code className="text-blue-300">get&lt;T, K&gt;</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          A generic <code className="text-blue-300">get</code> function that returns <code className="text-blue-300">T[K]</code> —
          TypeScript infers the exact return type based on the key you pass.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 42, name: "Alice", email: "alice@example.com", role: "admin" };

get(user, "name")   // return type is string — not unknown!
get(user, "id")     // return type is number
get(user, "role")   // return type is "admin" | "user"
get(user, "foo")    // ❌ Error: "foo" is not keyof User`}</pre>
        <div className="flex gap-2 mb-3 flex-wrap">
          {userKeys.map((k) => (
            <button
              key={k}
              onClick={() => setSelectedKey(k)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                selectedKey === k
                  ? "bg-blue-500 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              "{k}"
            </button>
          ))}
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-2">
          <div>
            <span className="text-slate-400">get(user, "{selectedKey}") → </span>
            <span className="text-blue-400 font-mono">{JSON.stringify(get(sampleUser, selectedKey))}</span>
          </div>
          <div>
            <span className="text-slate-400">Return type: </span>
            <span className="text-blue-400 font-mono">User["{selectedKey}"] = {describeType(selectedKey)}</span>
          </div>
        </div>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">typeof in types vs runtime:</strong> <code>typeof x</code> in a <em>type</em> position is a TypeScript compile-time query. At runtime, <code>typeof x</code> is the JavaScript operator returning a string.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">keyof on interfaces vs classes:</strong> <code>keyof</code> on a class gives only the public instance members. Use <code>keyof typeof MyClass</code> to get static members.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">T[K] is a type, not a value:</strong> Indexed access <code>User["name"]</code> is purely at the type level — it doesn't access the object at runtime.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">K extends keyof T:</strong> This constraint means "K must be one of T's keys". It's the most common pattern for type-safe property access utilities.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Array item type:</strong> <code>T[number]</code> gives the element type of an array type <code>T</code> — a common trick for utility types.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        <code className="text-blue-300">keyof T</code> gives a union of all keys.{" "}
        <code className="text-blue-300">T[K]</code> gives the type at that key. Together they enable type-safe
        object access — TypeScript knows exactly what type <code className="text-blue-300">obj[key]</code> returns,
        no <code className="text-blue-300">any</code> needed.
      </div>
    </div>
  );
}
