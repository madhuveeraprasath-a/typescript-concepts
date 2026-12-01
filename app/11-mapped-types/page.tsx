"use client";

import { useState } from "react";
import Link from "next/link";

// ── Types for demos ───────────────────────────────────────────────────────────
interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

// ── Demo 1: Build your own Partial<T> ────────────────────────────────────────
type MyPartial<T> = { [K in keyof T]?: T[K] };
// Equivalent to built-in Partial<Product>:
// { id?: number; name?: string; price?: number; inStock?: boolean }

// ── Demo 2: Build your own Readonly<T> ───────────────────────────────────────
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
// { readonly id: number; readonly name: string; ... }

// ── Demo 3: Remap keys with `as` ─────────────────────────────────────────────
// Add "get" prefix to every key: { getId: ...; getName: ...; }
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};
// Getters<Product> = { getId: () => number; getName: () => string; ... }

// ── Demo 4: Filter mapped type — only include certain keys ───────────────────
// Keep only keys whose value type extends string | number
type StringOrNumberProps<T> = {
  [K in keyof T as T[K] extends string | number ? K : never]: T[K];
};
// StringOrNumberProps<Product> = { id: number; name: string; price: number }
// (inStock: boolean is excluded)

// ── Modifier demos ────────────────────────────────────────────────────────────
// +? adds optional, -? removes optional (makes Required)
type MyRequired<T> = { [K in keyof T]-?: T[K] };
// -readonly removes readonly
type Mutable<T> = { -readonly [K in keyof T]: T[K] };

// ── Helper to display type keys ───────────────────────────────────────────────
const productKeys: Array<keyof Product> = ["id", "name", "price", "inStock"];
const productSample: Product = { id: 1, name: "TypeScript Handbook", price: 29.99, inStock: true };

function getTypeOf(val: Product[keyof Product]): string {
  return typeof val;
}

export default function MappedTypesPage() {
  const [selectedTransform, setSelectedTransform] = useState<"partial" | "readonly" | "getters" | "filter">("partial");

  const transforms = {
    partial: {
      label: "MyPartial<T>",
      code: `type MyPartial<T> = {
  [K in keyof T]?: T[K]
}`,
      result: productKeys.map((k) => `  ${k}?: ${getTypeOf(productSample[k])}`).join("\n"),
      desc: "Every property becomes optional (adds ?).",
    },
    readonly: {
      label: "MyReadonly<T>",
      code: `type MyReadonly<T> = {
  readonly [K in keyof T]: T[K]
}`,
      result: productKeys.map((k) => `  readonly ${k}: ${getTypeOf(productSample[k])}`).join("\n"),
      desc: "Every property becomes readonly.",
    },
    getters: {
      label: "Getters<T> (key remap)",
      code: `type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K]
}`,
      result: productKeys.map((k) => `  get${k.charAt(0).toUpperCase() + k.slice(1)}: () => ${getTypeOf(productSample[k])}`).join("\n"),
      desc: "Renames each key to a getter (get + Capitalize).",
    },
    filter: {
      label: "StringOrNumberProps<T>",
      code: `type StringOrNumberProps<T> = {
  [K in keyof T as T[K] extends string | number
    ? K
    : never]: T[K]
}`,
      result: productKeys
        .filter((k) => typeof productSample[k] === "string" || typeof productSample[k] === "number")
        .map((k) => `  ${k}: ${getTypeOf(productSample[k])}`)
        .join("\n") + "\n  // inStock excluded (boolean)",
      desc: "Keeps only string | number properties; excludes boolean.",
    },
  } as const;

  const active = transforms[selectedTransform];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">🗺️ Mapped Types</h1>
      <p className="text-slate-400 mb-8">
        Mapped types iterate over the keys of a type and produce a new type by transforming each key-value pair.
        They're how all built-in utility types (<code className="text-blue-300">Partial</code>, <code className="text-blue-300">Readonly</code>,
        <code className="text-blue-300"> Record</code>, <code className="text-blue-300">Required</code>) are implemented.
      </p>

      {/* ── Demo 1: MyPartial ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Build Your Own <code className="text-blue-300">Partial&lt;T&gt;</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          The <code className="text-blue-300">?</code> modifier after the key makes each property optional.
          This is exactly how TypeScript's built-in <code className="text-blue-300">Partial&lt;T&gt;</code> is defined in <code>lib.d.ts</code>.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type MyPartial<T> = {
  [K in keyof T]?: T[K]  // "for every key K in T, make it optional"
};

interface Product { id: number; name: string; price: number; inStock: boolean }

type PartialProduct = MyPartial<Product>;
// {
//   id?:      number;
//   name?:    string;
//   price?:   number;
//   inStock?: boolean;
// }

// Use case: update/patch operations
function updateProduct(id: number, patch: Partial<Product>) { ... }`}</pre>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono space-y-1">
          <div className="text-slate-500 text-xs mb-1">MyPartial&lt;Product&gt; =&#123;</div>
          {productKeys.map((k) => (
            <div key={k} className="pl-2">
              <span className="text-blue-400">{k}</span>
              <span className="text-slate-500">?:</span>
              <span className="text-slate-300"> {getTypeOf(productSample[k])}</span>
            </div>
          ))}
          <div className="text-slate-500 text-xs">&#125;</div>
        </div>
      </section>

      {/* ── Demo 2: MyReadonly ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. Build Your Own <code className="text-blue-300">Readonly&lt;T&gt;</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          The <code className="text-blue-300">readonly</code> modifier before the key makes every property read-only.
          Combine with <code className="text-blue-300">-readonly</code> to <em>remove</em> readonly (the <code>Mutable</code> pattern).
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type MyReadonly<T> = {
  readonly [K in keyof T]: T[K]  // add readonly to every key
};

// Inverse — remove readonly (make mutable):
type Mutable<T> = {
  -readonly [K in keyof T]: T[K]  // "-" removes the modifier
};

// Similarly, -? removes optional (this is Required<T>):
type MyRequired<T> = {
  [K in keyof T]-?: T[K]
};`}</pre>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono space-y-1">
          <div className="text-slate-500 text-xs mb-1">MyReadonly&lt;Product&gt; =&#123;</div>
          {productKeys.map((k) => (
            <div key={k} className="pl-2">
              <span className="text-slate-500 text-xs">readonly </span>
              <span className="text-blue-400">{k}</span>
              <span className="text-slate-500">:</span>
              <span className="text-slate-300"> {getTypeOf(productSample[k])}</span>
            </div>
          ))}
          <div className="text-slate-500 text-xs">&#125;</div>
        </div>
      </section>

      {/* ── Demo 3: Key remapping ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Key Remapping with <code className="text-blue-300">as</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          TypeScript 4.1+ lets you remap keys using <code className="text-blue-300">as</code> inside the mapped type.
          Combine with template literal types for powerful transformations.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K]
};

// Getters<Product> = {
//   getId:      () => number;
//   getName:    () => string;
//   getPrice:   () => number;
//   getInStock: () => boolean;
// }

// You can also map to event handler names:
type EventHandlers<T> = {
  [K in keyof T as \`on\${Capitalize<string & K>}Change\`]: (val: T[K]) => void
};`}</pre>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono space-y-1">
          <div className="text-slate-500 text-xs mb-1">Getters&lt;Product&gt; =&#123;</div>
          {productKeys.map((k) => (
            <div key={k} className="pl-2">
              <span className="text-blue-400">get{k.charAt(0).toUpperCase() + k.slice(1)}</span>
              <span className="text-slate-500">: () =&gt;</span>
              <span className="text-slate-300"> {getTypeOf(productSample[k])}</span>
            </div>
          ))}
          <div className="text-slate-500 text-xs">&#125;</div>
        </div>
      </section>

      {/* ── Demo 4: Filter mapped type ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Filter Keys with <code className="text-blue-300">as K extends ... ? K : never</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Mapping a key to <code className="text-blue-300">never</code> removes it from the output type. Use conditional types
          in the <code className="text-blue-300">as</code> clause to selectively keep keys.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`// Keep only keys whose value type is string or number:
type StringOrNumberProps<T> = {
  [K in keyof T as T[K] extends string | number ? K : never]: T[K]
};

// StringOrNumberProps<Product> = {
//   id:    number;
//   name:  string;
//   price: number;
//   // inStock is excluded — it's boolean, not string | number
// }

// Another example — keep only optional keys:
type PickOptional<T> = {
  [K in keyof T as undefined extends T[K] ? K : never]: T[K]
};`}</pre>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm font-mono space-y-1">
          <div className="text-slate-500 text-xs mb-1">StringOrNumberProps&lt;Product&gt; =&#123;</div>
          {productKeys
            .filter((k) => typeof productSample[k] === "string" || typeof productSample[k] === "number")
            .map((k) => (
              <div key={k} className="pl-2">
                <span className="text-blue-400">{k}</span>
                <span className="text-slate-500">:</span>
                <span className="text-slate-300"> {getTypeOf(productSample[k])}</span>
              </div>
            ))}
          <div className="text-slate-600 pl-2 text-xs">// inStock: boolean — excluded (mapped to never)</div>
          <div className="text-slate-500 text-xs">&#125;</div>
        </div>
      </section>

      {/* ── Interactive: Transform explorer ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">5. Interactive: Explore Transformations on <code className="text-blue-300">Product</code></h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(transforms) as Array<keyof typeof transforms>).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedTransform(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${selectedTransform === key ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}
            >
              {transforms[key].label}
            </button>
          ))}
        </div>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-sm text-slate-400 mb-3">{active.desc}</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500 mb-1 font-semibold">Definition:</div>
              <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700">{active.code}</pre>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1 font-semibold">Result type:</div>
              <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700">{`{\n${active.result}\n}`}</pre>
            </div>
          </div>
        </div>
      </section>

      {/* ── Modifier reference ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">6. Mapping Modifiers Reference</h2>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700">{`// Add optional:          [K in keyof T]?:  T[K]   → Partial<T>
// Remove optional:       [K in keyof T]-?: T[K]   → Required<T>
// Add readonly:    readonly [K in keyof T]:  T[K]  → Readonly<T>
// Remove readonly: -readonly [K in keyof T]: T[K]  → Mutable<T>

// Record<K, V> — built-in that maps K to V:
type MyRecord<K extends keyof any, V> = { [P in K]: V };

// Practical example — flag object for feature toggles:
type FeatureFlags<T extends string> = { [K in T]: boolean };
type Flags = FeatureFlags<"darkMode" | "newNav" | "beta">;
// { darkMode: boolean; newNav: boolean; beta: boolean }`}</pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Homomorphic mapped types</strong> (those using <code>keyof T</code>) automatically preserve readonly/optional modifiers from the source type. <code>Record&lt;K, V&gt;</code> is not homomorphic — it doesn't preserve modifiers.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Key remapping with <code>as</code></strong> (TS 4.1+) unlocks filtering and renaming keys — this is what makes <code>Getters&lt;T&gt;</code> and event-handler types possible.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Mapping to <code>never</code></strong> removes the key — this is used to implement <code>Pick</code>, <code>Omit</code>, and all filter-style utility types.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">All built-in utility types</strong> (Partial, Required, Readonly, Record, Pick, Omit, Extract, Exclude) are either mapped types or conditional types — or both.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span>Can you implement <code>Pick&lt;T, K&gt;</code>? Answer: <code>{`{ [P in K]: T[P] }`}</code> where <code>K extends keyof T</code>.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Mapped types iterate over keys of a type to transform it. They're how all built-in utility types
        (<code className="text-blue-300">Partial</code>, <code className="text-blue-300">Readonly</code>,
        <code className="text-blue-300"> Record</code>, <code className="text-blue-300">Required</code>) are implemented
        under the hood. Use <code className="text-blue-300">as</code> for key remapping and <code className="text-blue-300">never</code> for filtering.
      </div>
    </div>
  );
}
