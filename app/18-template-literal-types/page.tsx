"use client";

import { useState } from "react";
import Link from "next/link";

// ── Runtime helpers that mirror template literal type patterns ──

// Simulate Capitalize<string> at runtime
function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// String manipulation utilities (mirrors TS built-ins)
function applyStringTransform(s: string, transform: "Uppercase" | "Lowercase" | "Capitalize" | "Uncapitalize"): string {
  switch (transform) {
    case "Uppercase": return s.toUpperCase();
    case "Lowercase": return s.toLowerCase();
    case "Capitalize": return capitalize(s);
    case "Uncapitalize": return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  }
}

// Simulate getter name generation from object keys
const sampleObj = { name: "Alice", age: 30, email: "alice@example.com" };
type SampleKey = keyof typeof sampleObj;

function generateGetterName(key: string): string {
  return `get${capitalize(key)}`;
}

// CSS unit validation
function isCSSUnit(value: string): { valid: boolean; unit: string; number: number | null } {
  const match = value.match(/^(-?\d+(\.\d+)?)(px|rem|em|vh|vw|%)$/);
  if (match) {
    return { valid: true, unit: match[3], number: Number(match[1]) };
  }
  return { valid: false, unit: "", number: null };
}

// Event name validation (must start with "on" + uppercase letter)
function isValidEventName(s: string): boolean {
  return /^on[A-Z]/.test(s);
}

// ── Code snippets ──

const basicTemplateSnippet = `// A template literal type matches a specific string pattern
type Greeting = \`Hello, \${string}\`;

const g1: Greeting = "Hello, Alice";   // ✅
const g2: Greeting = "Hello, World";   // ✅
const g3: Greeting = "Hi, Alice";      // ❌ Type '"Hi, Alice"' is not assignable

// With a union — TypeScript expands each combination:
type Direction = "top" | "bottom" | "left" | "right";
type CSSMargin = \`margin-\${Direction}\`;
// → "margin-top" | "margin-bottom" | "margin-left" | "margin-right"

type Color = "red" | "green" | "blue";
type Shade = "light" | "dark";
type ColorVariant = \`\${Shade}-\${Color}\`;
// → "light-red" | "light-green" | "light-blue" |
//   "dark-red"  | "dark-green"  | "dark-blue"`;

const eventNameSnippet = `// Event names follow the pattern: on + Capitalised word
type EventName = \`on\${Capitalize<string>}\`;

const e1: EventName = "onClick";     // ✅
const e2: EventName = "onChange";    // ✅
const e3: EventName = "onsubmit";    // ❌ — 's' must be uppercase
const e4: EventName = "click";       // ❌ — missing "on" prefix

// Typed event map using a union discriminant:
type DOMEvent = "click" | "focus" | "blur" | "change";
type Handler = \`on\${Capitalize<DOMEvent>}\`;
// → "onClick" | "onFocus" | "onBlur" | "onChange"`;

const cssUnitSnippet = `// CSS value types: matches e.g. "16px", "1.5rem", "-10vh"
// Note: \`\${number}px\` is a valid type but only literal numbers work
// For pattern-matching at runtime, use a string validator

// Useful narrower CSS unit types:
type PxValue  = \`\${number}px\`;
type RemValue = \`\${number}rem\`;
type EmValue  = \`\${number}em\`;
type VhValue  = \`\${number}vh\`;
type CSSUnit  = PxValue | RemValue | EmValue | VhValue;

// Actual usage:
function applyWidth(el: HTMLElement, width: CSSUnit) {
  el.style.width = width;
}

applyWidth(div, "100px");  // ✅
applyWidth(div, "2rem");   // ✅
applyWidth(div, "100%");   // ❌ Not in CSSUnit`;

const stringManipSnippet = `// TypeScript 4.1+ built-in string manipulation types:
type U  = Uppercase<"hello">;      // "HELLO"
type L  = Lowercase<"WORLD">;      // "world"
type C  = Capitalize<"typescript">; // "Typescript"
type UC = Uncapitalize<"TypeScript">; // "typeScript"

// Combined with template literals:
type Env = "development" | "production" | "test";
type EnvVar = \`NODE_\${Uppercase<Env>}\`;
// → "NODE_DEVELOPMENT" | "NODE_PRODUCTION" | "NODE_TEST"

// Useful for naming conventions:
type EventKey = "click" | "focus" | "blur";
type Handler = \`handle\${Capitalize<EventKey>}\`;
// → "handleClick" | "handleFocus" | "handleBlur"`;

const mappedGetterSnippet = `// Combine mapped types + template literal types
// to generate typed getter names from object keys:

type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

interface User {
  name: string;
  age: number;
  email: string;
}

type UserGetters = Getters<User>;
// Equivalent to:
// {
//   getName:  () => string;
//   getAge:   () => number;
//   getEmail: () => string;
// }

// Real-world: ORM auto-generate setters/getters
type Setters<T> = {
  [K in keyof T as \`set\${Capitalize<string & K>}\`]: (val: T[K]) => void;
};`;

export default function TemplateLiteralTypesPage() {
  // Demo 1 — greeting pattern
  const [greeting, setGreeting] = useState("Hello, Alice");
  const greetingValid = greeting.startsWith("Hello, ") && greeting.length > 7;

  // Demo 2 — event name
  const [eventInput, setEventInput] = useState("onClick");
  const eventValid = isValidEventName(eventInput);

  // Demo 3 — CSS unit
  const [cssInput, setCssInput] = useState("16px");
  const cssResult = isCSSUnit(cssInput);

  // Demo 4 — string manipulation
  const [strInput, setStrInput] = useState("typeScript");
  const [transform, setTransform] = useState<"Uppercase" | "Lowercase" | "Capitalize" | "Uncapitalize">("Capitalize");
  const transformResult = applyStringTransform(strInput, transform);

  // Demo 5 — mapped getter names
  const [getterKey, setGetterKey] = useState<SampleKey>("name");
  const getterName = generateGetterName(getterKey);
  const getterValue = sampleObj[getterKey];

  const transforms: Array<"Uppercase" | "Lowercase" | "Capitalize" | "Uncapitalize"> = [
    "Uppercase", "Lowercase", "Capitalize", "Uncapitalize",
  ];

  const directions = ["top", "bottom", "left", "right"];
  const shades = ["light", "dark"];
  const colors = ["red", "green", "blue"];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold">💬 Template Literal Types</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900 text-orange-300 font-semibold">Advanced</span>
        </div>
        <p className="text-slate-400 mt-2">
          Template literal types (TypeScript 4.1+) let you define types that match <strong>specific string patterns</strong>{" "}
          — just like template literals in JavaScript, but at the type level. Combined with mapped types,
          they can generate entire sets of typed method names, event handlers, or CSS properties.
        </p>
      </div>

      {/* ── Demo 1: Basic pattern ── */}
      <section className="mt-8 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 1 — Basic Template Literal Type</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">{"`Hello, ${string}`"}</code> matches any string starting with &quot;Hello, &quot;.
          Type a value and see if it matches:
        </p>

        <div className="flex gap-3 items-center flex-wrap mb-4">
          <input type="text" value={greeting} onChange={(e) => setGreeting(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${greetingValid ? "bg-green-900 text-green-300" : "bg-red-950 text-red-400"}`}>
            {greetingValid ? "✓ assignable to Greeting" : "✗ Type error"}
          </span>
        </div>

        <div className="p-3 bg-slate-900 rounded-lg text-xs font-mono text-slate-300 mb-4">
          <span className="text-slate-500">type Greeting = </span><span className="text-blue-300">{"`Hello, ${string}`"}</span>
          <div className="mt-1">
            <span className="text-slate-500">const g: Greeting = </span>
            <span className={greetingValid ? "text-green-400" : "text-red-400"}>&quot;{greeting}&quot;</span>
            <span className="text-slate-500 ml-2">// {greetingValid ? "✅" : "❌ does not match pattern"}</span>
          </div>
        </div>

        <div className="mt-2">
          <div className="text-slate-500 text-xs mb-2">Union expansion — CSS margin directions:</div>
          <div className="flex flex-wrap gap-1">
            {directions.map((d) => (
              <span key={d} className="px-2 py-0.5 bg-slate-700 text-blue-300 rounded text-xs font-mono">
                &quot;margin-{d}&quot;
              </span>
            ))}
          </div>
          <div className="text-slate-500 text-xs mt-3 mb-2">Color variants — Shade × Color:</div>
          <div className="flex flex-wrap gap-1">
            {shades.flatMap((s) => colors.map((c) => (
              <span key={`${s}-${c}`} className="px-2 py-0.5 bg-slate-700 text-green-300 rounded text-xs font-mono">
                &quot;{s}-{c}&quot;
              </span>
            )))}
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {basicTemplateSnippet}
        </pre>
      </section>

      {/* ── Demo 2: Event name pattern ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 2 — Event Name Pattern</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">{"`on${Capitalize<string>}`"}</code> enforces the <em>on + UppercaseLetter</em> pattern.
          Try valid and invalid event names:
        </p>

        <div className="flex gap-3 items-center flex-wrap mb-4">
          <input type="text" value={eventInput} onChange={(e) => setEventInput(e.target.value)}
            placeholder="onClick"
            className="flex-1 min-w-[180px] px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${eventValid ? "bg-green-900 text-green-300" : "bg-red-950 text-red-400"}`}>
            {eventValid ? `✓ valid EventName` : "✗ must be on + Capital"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {["onClick", "onChange", "onFocus", "onBlur", "click", "onsubmit"].map((ex) => (
            <button key={ex} onClick={() => setEventInput(ex)}
              className={`px-2 py-0.5 rounded text-xs font-mono transition-colors ${isValidEventName(ex) ? "bg-slate-700 text-green-300 hover:bg-slate-600" : "bg-red-950 text-red-400 hover:bg-red-900"}`}>
              &quot;{ex}&quot;
            </button>
          ))}
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
          {eventNameSnippet}
        </pre>
      </section>

      {/* ── Demo 3: CSS unit validator ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 3 — CSS Unit Pattern</h2>
        <p className="text-slate-400 text-sm mb-4">
          TypeScript&apos;s <code className="text-blue-400">{"`${number}px`"}</code> type only matches literal number+unit combinations at the type level.
          At runtime we validate the pattern with a regex:
        </p>

        <div className="flex gap-3 items-center flex-wrap mb-4">
          <input type="text" value={cssInput} onChange={(e) => setCssInput(e.target.value)}
            placeholder="16px"
            className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-32" />
          <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${cssResult.valid ? "bg-green-900 text-green-300" : "bg-red-950 text-red-400"}`}>
            {cssResult.valid ? `✓ ${cssResult.number}${cssResult.unit}` : "✗ not a valid CSS unit"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {["16px", "1.5rem", "2em", "100vh", "80vw", "50%", "abc", "px", "16"].map((ex) => (
            <button key={ex} onClick={() => setCssInput(ex)}
              className={`px-2 py-0.5 rounded text-xs font-mono transition-colors ${isCSSUnit(ex).valid ? "bg-slate-700 text-blue-300 hover:bg-slate-600" : "bg-red-950 text-red-400 hover:bg-red-900"}`}>
              {ex}
            </button>
          ))}
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
          {cssUnitSnippet}
        </pre>
      </section>

      {/* ── Demo 4: String manipulation types ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 4 — Built-in String Manipulation Types</h2>
        <p className="text-slate-400 text-sm mb-4">
          TypeScript provides <code className="text-blue-400">Uppercase</code>, <code className="text-blue-400">Lowercase</code>,{" "}
          <code className="text-blue-400">Capitalize</code>, and <code className="text-blue-400">Uncapitalize</code>{" "}
          as built-in type utilities. Try them on any string:
        </p>

        <div className="flex gap-3 items-end flex-wrap mb-4">
          <div>
            <label className="text-slate-500 text-xs block mb-1">Input string</label>
            <input type="text" value={strInput} onChange={(e) => setStrInput(e.target.value)}
              className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-40" />
          </div>
          <div>
            <label className="text-slate-500 text-xs block mb-1">Transform</label>
            <div className="flex gap-2 flex-wrap">
              {transforms.map((t) => (
                <button key={t} onClick={() => setTransform(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${transform === t ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 bg-slate-900 rounded-lg font-mono text-sm">
          <span className="text-slate-500">type Result = </span>
          <span className="text-blue-300">{transform}</span>
          <span className="text-slate-300">&lt;&quot;{strInput}&quot;&gt;</span>
          <div className="mt-1 text-green-400">&quot;{transformResult}&quot;</div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {stringManipSnippet}
        </pre>
      </section>

      {/* ── Demo 5: Mapped types + template literals ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 5 — Mapped Types + Template Literals: Getter Names</h2>
        <p className="text-slate-400 text-sm mb-4">
          Generate typed getter method names from object keys using <code className="text-blue-400">{"`get${Capitalize<K>}`"}</code>{" "}
          in a mapped type. Pick a key from our sample object:
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(sampleObj) as SampleKey[]).map((key) => (
            <button key={key} onClick={() => setGetterKey(key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${getterKey === key ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
              .{key}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">Object key (K)</div>
            <code className="text-blue-300 font-mono">&quot;{getterKey}&quot;</code>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">Generated method name</div>
            <code className="text-green-400 font-mono">{getterName}()</code>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg">
            <div className="text-slate-500 text-xs mb-1">Return type &amp; value</div>
            <code className="text-blue-300 font-mono">{typeof getterValue}</code>
            <div className="text-slate-400 text-xs mt-1">{JSON.stringify(getterValue)}</div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-slate-700 rounded-lg text-xs text-slate-300">
          <div className="text-blue-400 font-semibold mb-2">Generated Getters type (from User):</div>
          <div className="font-mono space-y-0.5">
            {(Object.keys(sampleObj) as SampleKey[]).map((k) => (
              <div key={k} className={k === getterKey ? "text-green-400" : "text-slate-300"}>
                {"  "}{generateGetterName(k)}(): <span className="text-blue-300">{typeof sampleObj[k]}</span>;
                {k === getterKey && " ← selected"}
              </div>
            ))}
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {mappedGetterSnippet}
        </pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>When were they added?</strong> TypeScript 4.1 (November 2020). The 4 string utility types were also added then.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Union expansion:</strong> When you use a union inside a template literal type, TypeScript creates the cross-product of all combinations automatically.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Combined with infer:</strong> You can use <code className="text-blue-300">infer</code> inside template literal types to extract parts of a string — e.g. extract the verb from <code className="text-blue-300">&quot;get&quot; + K</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Real-world use:</strong> Typed event emitters, CSS-in-JS libraries, ORM method generation (<code className="text-blue-300">findByName</code>, <code className="text-blue-300">orderByAge</code>), i18n key typing.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Limitations:</strong> <code className="text-blue-300">{"`${number}px`"}</code> only matches literal numbers at the type level — runtime validation still needs a regex.</span></li>
        </ul>
      </section>

      <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Template literal types let you define types that match specific string patterns using the same{" "}
        <code className="text-blue-300">{"`${...}`"}</code> syntax as JavaScript template literals, but at the type level.
        Combined with mapped types and <code className="text-blue-300">Capitalize</code>, they can automatically generate
        typed API method names, event handlers, getter/setter pairs, or CSS property strings — from existing types with zero runtime cost.
      </div>
    </div>
  );
}
