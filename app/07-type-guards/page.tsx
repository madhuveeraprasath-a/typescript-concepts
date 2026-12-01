"use client";

import { useState } from "react";
import Link from "next/link";

// ── Demo 1: typeof guard ──────────────────────────────────────────────────────
function formatValue(val: string | number): string {
  if (typeof val === "string") {
    return `String: "${val.toUpperCase()}"`;
  } else {
    return `Number: ${val.toFixed(2)}`;
  }
}

// ── Demo 2: instanceof guard ──────────────────────────────────────────────────
class Dog {
  name: string;
  constructor(name: string) { this.name = name; }
  bark() { return `${this.name} says: Woof!`; }
}
class Cat {
  name: string;
  constructor(name: string) { this.name = name; }
  meow() { return `${this.name} says: Meow!`; }
}

function makeSound(animal: Dog | Cat): string {
  if (animal instanceof Dog) {
    return animal.bark();
  } else {
    return animal.meow();
  }
}

// ── Demo 3: Custom type guard with `is` ───────────────────────────────────────
function isString(val: unknown): val is string {
  return typeof val === "string";
}
function isNumber(val: unknown): val is number {
  return typeof val === "number" && !isNaN(val);
}
function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((x) => typeof x === "string");
}

// ── Demo 4: `in` operator guard ───────────────────────────────────────────────
interface Admin { role: "admin"; canDelete: boolean }
interface User  { role: "user";  email: string }
type Account = Admin | User;

function describeAccount(account: Account): string {
  if ("canDelete" in account) {
    return `Admin — can delete: ${account.canDelete}`;
  } else {
    return `User — email: ${account.email}`;
  }
}

// ── Multi-guard interactive helper ────────────────────────────────────────────
function runAllGuards(raw: string): string[] {
  const results: string[] = [];
  const num = Number(raw);
  const asNum = isNaN(num) ? raw : num;

  if (isString(asNum)) {
    results.push(`typeof string ✓ — value is "${asNum}"`);
  } else if (isNumber(asNum)) {
    results.push(`typeof number ✓ — value is ${asNum}`);
  }

  const parsed: unknown = (() => {
    try { return JSON.parse(raw); } catch { return raw; }
  })();

  if (isStringArray(parsed)) {
    results.push(`Custom isStringArray ✓ — ${parsed.length} strings`);
  }
  if (Array.isArray(parsed)) {
    results.push(`Array.isArray ✓ — length ${(parsed as unknown[]).length}`);
  }
  if (typeof parsed === "object" && parsed !== null && "canDelete" in (parsed as object)) {
    results.push(`"in" guard ✓ — has canDelete property`);
  }
  if (typeof parsed === "object" && parsed !== null && "email" in (parsed as object)) {
    results.push(`"in" guard ✓ — has email property`);
  }

  return results.length > 0 ? results : ["No specific guard matched — value is unknown"];
}

export default function TypeGuardsPage() {
  const [inputVal, setInputVal] = useState<string>("hello");
  const [guardResults, setGuardResults] = useState<string[]>([]);
  const [animal, setAnimal] = useState<"dog" | "cat">("dog");

  function handleRunGuards() {
    setGuardResults(runAllGuards(inputVal));
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">🛡️ Type Guards</h1>
      <p className="text-slate-400 mb-8">
        Type guards narrow a broad type (like <code className="text-blue-300">string | number</code>) to a specific one
        inside a conditional block — letting TypeScript know exactly what you're working with.
      </p>

      {/* ── Demo 1: typeof ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. <code className="text-blue-300">typeof</code> Guard</h2>
        <p className="text-slate-400 text-sm mb-3">
          The <code className="text-blue-300">typeof</code> operator narrows primitives:
          <code className="text-blue-300"> string</code>, <code className="text-blue-300">number</code>,
          <code className="text-blue-300"> boolean</code>, <code className="text-blue-300">bigint</code>,
          <code className="text-blue-300"> symbol</code>, <code className="text-blue-300">undefined</code>.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`function formatValue(val: string | number): string {
  if (typeof val === "string") {
    return \`String: "\${val.toUpperCase()}"\`;  // val: string
  } else {
    return \`Number: \${val.toFixed(2)}\`;       // val: number
  }
}`}</pre>
        <div className="flex gap-3 flex-wrap">
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm">
            <span className="text-slate-400">formatValue("hello") → </span>
            <span className="text-blue-400 font-mono">{formatValue("hello")}</span>
          </div>
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm">
            <span className="text-slate-400">formatValue(3.14159) → </span>
            <span className="text-blue-400 font-mono">{formatValue(3.14159)}</span>
          </div>
        </div>
      </section>

      {/* ── Demo 2: instanceof ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. <code className="text-blue-300">instanceof</code> Guard</h2>
        <p className="text-slate-400 text-sm mb-3">
          Works with class instances. TypeScript narrows to the specific class inside each branch.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`class Dog { bark() { return "Woof!" } }
class Cat { meow() { return "Meow!" } }

function makeSound(animal: Dog | Cat): string {
  if (animal instanceof Dog) {
    return animal.bark();  // animal: Dog
  } else {
    return animal.meow();  // animal: Cat
  }
}`}</pre>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm text-slate-400">Choose animal:</label>
          <select
            value={animal}
            onChange={(e) => setAnimal(e.target.value as "dog" | "cat")}
            className="bg-slate-700 text-white px-3 py-1.5 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500"
          >
            <option value="dog">Dog (Rex)</option>
            <option value="cat">Cat (Whiskers)</option>
          </select>
          <span className="bg-slate-800 rounded-lg px-4 py-2 border border-slate-700 text-sm text-blue-400 font-mono">
            {makeSound(animal === "dog" ? new Dog("Rex") : new Cat("Whiskers"))}
          </span>
        </div>
      </section>

      {/* ── Demo 3: Custom is predicate ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. Custom Type Guard with <code className="text-blue-300">is</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          A function returning <code className="text-blue-300">val is T</code> is a type predicate. When it returns
          <code className="text-blue-300"> true</code>, TypeScript narrows the argument to <code className="text-blue-300">T</code>.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`function isString(val: unknown): val is string {
  return typeof val === "string";
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every(x => typeof x === "string");
}

const data: unknown = getFromAPI();
if (isStringArray(data)) {
  data.forEach(s => console.log(s.toUpperCase())); // s: string ✓
}`}</pre>
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">isString("hi") → </span><span className="text-blue-400">{String(isString("hi"))}</span></div>
          <div><span className="text-slate-400">isString(42) → </span><span className="text-blue-400">{String(isString(42))}</span></div>
          <div><span className="text-slate-400">isStringArray(["a","b"]) → </span><span className="text-blue-400">{String(isStringArray(["a", "b"]))}</span></div>
          <div><span className="text-slate-400">isStringArray([1, 2]) → </span><span className="text-blue-400">{String(isStringArray([1, 2]))}</span></div>
        </div>
      </section>

      {/* ── Demo 4: in operator ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. <code className="text-blue-300">in</code> Operator Guard</h2>
        <p className="text-slate-400 text-sm mb-3">
          The <code className="text-blue-300">in</code> operator checks if a property exists on an object — great for
          discriminating between object shapes that share no common literal discriminant.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`interface Admin { role: "admin"; canDelete: boolean }
interface User  { role: "user";  email: string }
type Account = Admin | User;

function describeAccount(account: Account): string {
  if ("canDelete" in account) {
    return \`Admin — can delete: \${account.canDelete}\`; // account: Admin
  } else {
    return \`User — email: \${account.email}\`;           // account: User
  }
}`}</pre>
        <div className="flex gap-3 flex-wrap">
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm">
            <span className="text-slate-400">Admin → </span>
            <span className="text-blue-400">{describeAccount({ role: "admin", canDelete: true })}</span>
          </div>
          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 text-sm">
            <span className="text-slate-400">User → </span>
            <span className="text-blue-400">{describeAccount({ role: "user", email: "ana@example.com" })}</span>
          </div>
        </div>
      </section>

      {/* ── Interactive: multi-guard explorer ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">5. Interactive: Run All Guards</h2>
        <p className="text-slate-400 text-sm mb-3">
          Type a value (string, number, JSON array like <code className="text-blue-300">["a","b"]</code>, or JSON object
          like <code className="text-blue-300">{`{"email":"x"}`}</code>) to see which guards fire.
        </p>
        <div className="flex gap-2 flex-wrap mb-3">
          <input
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 min-w-48 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
            placeholder='Try: hello, 42, ["a","b"], {"email":"x"}'
          />
          <button
            onClick={handleRunGuards}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Run Guards
          </button>
        </div>
        {guardResults.length > 0 && (
          <ul className="bg-slate-800 rounded-lg p-4 border border-slate-700 space-y-1">
            {guardResults.map((r, i) => (
              <li key={i} className="text-sm text-blue-300 font-mono">→ {r}</li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">typeof</strong> only works for primitives — it returns <code>"object"</code> for <code>null</code>, arrays, and all objects, so it cannot distinguish them.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">instanceof</strong> checks the prototype chain — it fails across iframes/realms where the same class has different identities.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Custom predicates (<code>is</code>)</strong> are the most flexible: you can guard against any shape, including deeply nested structures.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Discriminated unions</strong> with a <code>kind</code> or <code>type</code> literal field are often preferred over <code>in</code> guards — they're exhaustive and self-documenting.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span>The <strong className="text-slate-200">return type</strong> of a type predicate (<code>val is T</code>) is a promise to the compiler. TypeScript trusts you — write the runtime check carefully.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Type guards narrow a type within a conditional block. Custom <code className="text-blue-300">is</code> predicates
        let you create reusable guards for complex types — but remember, TypeScript trusts the runtime check you write,
        so the predicate body must be correct.
      </div>
    </div>
  );
}
