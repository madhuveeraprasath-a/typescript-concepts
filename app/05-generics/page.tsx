"use client";

import { useState } from "react";
import Link from "next/link";

// ---- Generic utilities ----
function identity<T>(arg: T): T {
  return arg;
}

function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

function last<T>(arr: T[]): T | undefined {
  return arr[arr.length - 1];
}

function reverse<T>(arr: T[]): T[] {
  return [...arr].reverse();
}

function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

// ---- Generic Stack class ----
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  toArray(): T[] {
    return [...this.items];
  }
}

// ---- Code snippets ----
const identityCode = `// Generic identity function — works with any type
function identity<T>(arg: T): T {
  return arg;
}

identity(42);          // T = number, returns number
identity("hello");     // T = string, returns string
identity(true);        // T = boolean, returns boolean
identity([1, 2, 3]);   // T = number[], returns number[]

// Type is inferred — no need to specify explicitly:
const result = identity("world");  // string`;

const arrayUtilsCode = `function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

function last<T>(arr: T[]): T | undefined {
  return arr[arr.length - 1];
}

function reverse<T>(arr: T[]): T[] {
  return [...arr].reverse();
}

// All type-safe: T is inferred from the input array
first([10, 20, 30]);         // 10  (number)
last(["a", "b", "c"]);       // "c" (string)
reverse([true, false, true]); // [true, false, true]`;

const constraintsCode = `// K extends keyof T — K must be a valid key of T
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];  // return type is T[K] — exact type for that property
}

const user = { id: 1, name: "Alice", active: true };

getProperty(user, "id");     // 1    (number)
getProperty(user, "name");   // "Alice" (string)
getProperty(user, "active"); // true (boolean)

// getProperty(user, "missing"); // ✗ "missing" is not a key of user

// Another constraint: T extends object
function keys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}`;

const stackCode = `class Stack<T> {
  private items: T[] = [];

  push(item: T): void   { this.items.push(item); }
  pop():  T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }

  get size(): number    { return this.items.length; }
  get isEmpty(): boolean { return this.items.length === 0; }
}

// Number stack — only accepts numbers
const numStack = new Stack<number>();
numStack.push(1); numStack.push(2); numStack.push(3);
numStack.peek(); // 3
numStack.pop();  // 3

// String stack — only accepts strings
const strStack = new Stack<string>();
strStack.push("a"); strStack.push("b");
// strStack.push(42); // ✗ Argument of type 'number' is not assignable to 'string'`;

const defaultTypeParamCode = `// Generic with default type parameter
interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  message: string;
}

// Uses default T = unknown
const generic: ApiResponse = { data: "anything", status: 200, message: "OK" };

// Explicit T
const typed: ApiResponse<{ id: number; name: string }> = {
  data: { id: 1, name: "Alice" },
  status: 200,
  message: "OK",
};

// Multiple type params
function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}

pair("hello", 42); // [string, number]`;

type SampleObj = { id: number; name: string; active: boolean; score: number };
const sampleObj: SampleObj = { id: 1, name: "Alice", active: true, score: 98.5 };

export default function GenericsPage() {
  // Demo 1: identity
  const [identityInput, setIdentityInput] = useState("hello");
  const [identityResult, setIdentityResult] = useState<string | null>(null);

  // Demo 2: array utils
  const [arrayInput, setArrayInput] = useState("10, 20, 30, 40");
  const [arrayResults, setArrayResults] = useState<{ first: string; last: string; reversed: string } | null>(null);

  // Demo 3: getProperty
  const [selectedKey, setSelectedKey] = useState<keyof SampleObj>("name");
  const [propResult, setPropResult] = useState<string | null>(null);

  // Demo 4: stack
  const [stack] = useState(() => new Stack<string>());
  const [stackItems, setStackItems] = useState<string[]>([]);
  const [stackInput, setStackInput] = useState("");
  const [stackPeeked, setStackPeeked] = useState<string | null>(null);
  const [stackPopped, setStackPopped] = useState<string | null>(null);

  function handleIdentity() {
    const n = Number(identityInput);
    if (!isNaN(n) && identityInput.trim() !== "") {
      setIdentityResult(`identity(${n}) → ${identity(n)} (type: number)`);
    } else if (identityInput === "true" || identityInput === "false") {
      const b = identityInput === "true";
      setIdentityResult(`identity(${b}) → ${identity(b)} (type: boolean)`);
    } else {
      setIdentityResult(`identity("${identityInput}") → "${identity(identityInput)}" (type: string)`);
    }
  }

  function handleArrayUtils() {
    try {
      const parts = arrayInput.split(",").map((s) => s.trim()).filter(Boolean);
      const nums = parts.map(Number);
      if (nums.some(isNaN)) {
        const f = first(parts);
        const l = last(parts);
        const rev = reverse(parts);
        setArrayResults({
          first: f !== undefined ? `"${f}"` : "undefined",
          last: l !== undefined ? `"${l}"` : "undefined",
          reversed: `["${rev.join('", "')}"]`,
        });
      } else {
        const f = first(nums);
        const l = last(nums);
        const rev = reverse(nums);
        setArrayResults({
          first: f !== undefined ? String(f) : "undefined",
          last: l !== undefined ? String(l) : "undefined",
          reversed: `[${rev.join(", ")}]`,
        });
      }
    } catch {
      setArrayResults(null);
    }
  }

  function handleGetProperty() {
    const val = getProperty(sampleObj, selectedKey);
    setPropResult(`getProperty(user, "${selectedKey}") → ${JSON.stringify(val)} (${typeof val})`);
  }

  function handleStackPush() {
    if (!stackInput.trim()) return;
    stack.push(stackInput.trim());
    setStackItems(stack.toArray());
    setStackInput("");
    setStackPeeked(null);
    setStackPopped(null);
  }

  function handleStackPop() {
    const item = stack.pop();
    setStackItems(stack.toArray());
    setStackPopped(item !== undefined ? item : null);
    setStackPeeked(null);
  }

  function handleStackPeek() {
    const item = stack.peek();
    setStackPeeked(item !== undefined ? item : null);
    setStackPopped(null);
  }

  const objKeys: (keyof SampleObj)[] = ["id", "name", "active", "score"];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <div>
          <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold bg-blue-500 text-white px-2 py-0.5 rounded">Core</span>
          </div>
          <h1 className="text-4xl font-bold mt-2">🧬 Generics</h1>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            Generics let you write reusable code that works across many types while preserving full type safety.
            Instead of using <code className="text-blue-300">any</code>, generics capture the type and thread it through — so the compiler
            knows exactly what comes out based on what went in.
          </p>
        </div>

        {/* Code: identity */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Generic Identity Function</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{identityCode}</pre>
        </div>

        {/* Demo 1: identity */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: identity&lt;T&gt;(arg: T): T</h2>
          <p className="text-slate-400 text-sm">
            The identity function returns exactly what it receives — the type parameter <code className="text-blue-300">T</code> is inferred from the argument.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={identityInput}
              onChange={(e) => setIdentityInput(e.target.value)}
              placeholder="Enter any value…"
              onKeyDown={(e) => e.key === "Enter" && handleIdentity()}
            />
            <button
              onClick={handleIdentity}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              identity()
            </button>
          </div>
          {identityResult && (
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 text-sm text-slate-300 font-mono">
              {identityResult}
            </div>
          )}
        </div>

        {/* Code: array utils */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Generic Array Utilities</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{arrayUtilsCode}</pre>
        </div>

        {/* Demo 2: array utils */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: first&lt;T&gt;, last&lt;T&gt;, reverse&lt;T&gt;</h2>
          <p className="text-slate-400 text-sm">
            Enter comma-separated values. Numbers and strings are both handled — T is inferred from the array element type.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={arrayInput}
              onChange={(e) => setArrayInput(e.target.value)}
              placeholder="e.g. 10, 20, 30 or apple, banana, cherry"
              onKeyDown={(e) => e.key === "Enter" && handleArrayUtils()}
            />
            <button
              onClick={handleArrayUtils}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Run
            </button>
          </div>
          {arrayResults && (
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1 text-sm font-mono">
              <div><span className="text-slate-400">first():</span>    <span className="text-green-400 ml-2">{arrayResults.first}</span></div>
              <div><span className="text-slate-400">last():</span>     <span className="text-green-400 ml-2">{arrayResults.last}</span></div>
              <div><span className="text-slate-400">reverse():</span>  <span className="text-green-400 ml-2">{arrayResults.reversed}</span></div>
            </div>
          )}
        </div>

        {/* Code: constraints */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Generic Constraints: K extends keyof T</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{constraintsCode}</pre>
        </div>

        {/* Demo 3: getProperty */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: getProperty&lt;T, K extends keyof T&gt;</h2>
          <p className="text-slate-400 text-sm">
            Only valid keys of the object are selectable — the return type is exactly <code className="text-blue-300">T[K]</code> for that key.
          </p>
          <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 text-xs font-mono mb-2">
            <div className="text-slate-400 mb-1">// sampleObj:</div>
            {Object.entries(sampleObj).map(([k, v]) => (
              <div key={k}><span className="text-blue-300">{k}</span>: <span className="text-green-400">{JSON.stringify(v)}</span></div>
            ))}
          </div>
          <div className="flex gap-3 flex-wrap">
            <select
              className="flex-1 min-w-32 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value as keyof SampleObj)}
            >
              {objKeys.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
            <button
              onClick={handleGetProperty}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              getProperty()
            </button>
          </div>
          {propResult && (
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 text-sm text-slate-300 font-mono">
              {propResult}
            </div>
          )}
        </div>

        {/* Code: stack */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Generic Class: Stack&lt;T&gt;</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{stackCode}</pre>
        </div>

        {/* Demo 4: stack */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Interactive Stack&lt;string&gt;</h2>
          <p className="text-slate-400 text-sm">
            This stack only accepts strings (T = string). Push items on, peek at the top, or pop them off — LIFO order.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              placeholder="Enter a string to push…"
              onKeyDown={(e) => e.key === "Enter" && handleStackPush()}
            />
            <button
              onClick={handleStackPush}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              push()
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleStackPeek}
              disabled={stack.isEmpty}
              className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
            >
              peek()
            </button>
            <button
              onClick={handleStackPop}
              disabled={stack.isEmpty}
              className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
            >
              pop()
            </button>
          </div>

          {/* Stack visualization */}
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 min-h-24">
            <div className="text-xs text-slate-500 mb-2">Stack (top → bottom), size: {stackItems.length}</div>
            {stackItems.length === 0 ? (
              <div className="text-slate-600 text-sm text-center py-4">Stack is empty</div>
            ) : (
              <div className="space-y-1">
                {[...stackItems].reverse().map((item, i) => (
                  <div
                    key={i}
                    className={`px-3 py-1.5 rounded text-sm font-mono border ${
                      i === 0
                        ? "bg-blue-900/40 border-blue-700 text-blue-300"
                        : "bg-slate-800 border-slate-700 text-slate-300"
                    }`}
                  >
                    {i === 0 && <span className="text-blue-500 text-xs mr-2">← top</span>}
                    "{item}"
                  </div>
                ))}
              </div>
            )}
          </div>

          {stackPeeked !== null && (
            <div className="bg-slate-900 rounded-lg p-3 border border-blue-800 text-blue-300 text-sm font-mono">
              peek() → "{stackPeeked}" (not removed)
            </div>
          )}
          {stackPopped !== null && (
            <div className="bg-slate-900 rounded-lg p-3 border border-green-800 text-green-400 text-sm font-mono">
              pop() → "{stackPopped}" (removed from stack)
            </div>
          )}
          {stack.isEmpty && stackItems.length === 0 && stackPopped !== null && (
            <div className="text-slate-500 text-xs">Stack is now empty.</div>
          )}
        </div>

        {/* Default type params */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Default Type Parameters & Multiple Type Params</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{defaultTypeParamCode}</pre>
        </div>

        {/* Interview tips */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interview Tips</h2>
          <ul className="space-y-2 text-slate-400 text-sm list-disc list-inside">
            <li><strong className="text-slate-200">Generics vs any:</strong> generics preserve the type relationship between input and output. <code className="text-blue-300">any</code> erases it. Use generics when the return type depends on the input type.</li>
            <li><strong className="text-slate-200">Type inference:</strong> you rarely need to specify <code className="text-blue-300">&lt;T&gt;</code> explicitly — TypeScript infers it from the arguments at the call site.</li>
            <li><strong className="text-slate-200">K extends keyof T:</strong> the most common constraint pattern. It ensures keys are always valid — no runtime "undefined property" bugs.</li>
            <li><strong className="text-slate-200">Generic classes:</strong> the type parameter applies to the entire class. All methods and properties use the same T, ensuring consistency.</li>
            <li><strong className="text-slate-200">Conditional generics:</strong> <code className="text-blue-300">T extends string ? "yes" : "no"</code> — powerful for utility types and advanced type manipulation.</li>
          </ul>
        </div>

        {/* Key point */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-blue-400 font-semibold">Key point: </span>
          <span className="text-slate-300">
            Generics let you write reusable, type-safe code that works with any type.
            The constraint <code className="text-blue-300">K extends keyof T</code> is especially powerful —
            it ensures key access is always valid at compile time, eliminating an entire class of runtime errors.
          </span>
        </div>
      </div>
    </div>
  );
}
