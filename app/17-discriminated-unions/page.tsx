"use client";

import { useState } from "react";
import Link from "next/link";

// ── Discriminated union types ──

type Circle = { kind: "circle"; radius: number };
type Square = { kind: "square"; side: number };
type Triangle = { kind: "triangle"; base: number; height: number };
type Shape = Circle | Square | Triangle;

function calculateArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.side ** 2;
    case "triangle":
      return 0.5 * shape.base * shape.height;
    default:
      // Exhaustive check: TypeScript narrows `shape` to `never` here
      const _exhaustive: never = shape;
      return _exhaustive;
  }
}

// ── API response union ──
type ApiSuccess<T> = { status: "success"; data: T };
type ApiError = { status: "error"; message: string };
type ApiResponse<T> = ApiSuccess<T> | ApiError;

function handleResponse<T>(response: ApiResponse<T>): string {
  switch (response.status) {
    case "success":
      return `Success: ${JSON.stringify(response.data)}`;
    case "error":
      return `Error: ${response.message}`;
  }
}

// ── Code snippets ──

const shapeSnippet = `type Circle   = { kind: "circle";   radius: number };
type Square   = { kind: "square";   side: number };
type Triangle = { kind: "triangle"; base: number; height: number };
type Shape    = Circle | Square | Triangle;

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;   // ✅ shape is Circle here
    case "square":
      return shape.side ** 2;               // ✅ shape is Square here
    case "triangle":
      return 0.5 * shape.base * shape.height; // ✅ shape is Triangle here
    default:
      // Exhaustive check — shape is never here if all cases are handled
      const _: never = shape;
      throw new Error(\`Unhandled: \${_}\`);
  }
}`;

const apiResponseSnippet = `type ApiSuccess<T> = { status: "success"; data: T };
type ApiError      = { status: "error";   message: string };
type ApiResponse<T> = ApiSuccess<T> | ApiError;

async function fetchUser(id: string): Promise<ApiResponse<User>> {
  try {
    const user = await db.find(id);
    return { status: "success", data: user };
  } catch (e) {
    return { status: "error", message: (e as Error).message };
  }
}

// At the call site — TypeScript narrows automatically:
const result = await fetchUser("1");
if (result.status === "success") {
  console.log(result.data.name); // ✅ data: User
} else {
  console.error(result.message); // ✅ message: string
}`;

const exhaustiveSnippet = `// The exhaustive never pattern guarantees all cases are handled
// If you add a new variant (e.g. Hexagon) and forget to add a case,
// TypeScript will give a type error at the _exhaustive assignment.

type Shape = Circle | Square | Triangle; // add | Hexagon here

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":   return Math.PI * shape.radius ** 2;
    case "square":   return shape.side ** 2;
    case "triangle": return 0.5 * shape.base * shape.height;
    // ❌ TS Error: Type 'Hexagon' is not assignable to type 'never'
    default:
      const _: never = shape;
      throw new Error(\`Missing case for: \${JSON.stringify(_)}\`);
  }
}

// Or with a reusable helper:
function assertNever(x: never): never {
  throw new Error("Unexpected value: " + JSON.stringify(x));
}`;

export default function DiscriminatedUnionsPage() {
  // Demo 1 — Shape area calculator
  const [shapeKind, setShapeKind] = useState<"circle" | "square" | "triangle">("circle");
  const [radius, setRadius] = useState("5");
  const [side, setSide] = useState("4");
  const [base, setBase] = useState("6");
  const [height, setHeight] = useState("3");
  const [areaResult, setAreaResult] = useState<string | null>(null);

  function computeArea() {
    let shape: Shape;
    if (shapeKind === "circle") {
      shape = { kind: "circle", radius: Number(radius) || 0 };
    } else if (shapeKind === "square") {
      shape = { kind: "square", side: Number(side) || 0 };
    } else {
      shape = { kind: "triangle", base: Number(base) || 0, height: Number(height) || 0 };
    }
    const a = calculateArea(shape);
    setAreaResult(`area(${JSON.stringify(shape)}) = ${a.toFixed(4)}`);
  }

  // Demo 2 — API response simulation
  const [apiMode, setApiMode] = useState<"success" | "error">("success");
  const [apiData, setApiData] = useState("Alice, age 30");
  const [apiError, setApiError] = useState("User not found");
  const [apiResult, setApiResult] = useState<string | null>(null);

  function runApiDemo() {
    let response: ApiResponse<string>;
    if (apiMode === "success") {
      response = { status: "success", data: apiData };
    } else {
      response = { status: "error", message: apiError };
    }
    setApiResult(handleResponse(response));
  }

  // Demo 3 — Exhaustive check visualiser
  const allKinds: Array<"circle" | "square" | "triangle"> = ["circle", "square", "triangle"];
  const [handledCases, setHandledCases] = useState<Set<string>>(new Set(["circle", "square", "triangle"]));

  function toggleCase(kind: string) {
    setHandledCases((prev) => {
      const next = new Set(prev);
      if (next.has(kind)) next.delete(kind);
      else next.add(kind);
      return next;
    });
  }

  const unhandled = allKinds.filter((k) => !handledCases.has(k));
  const exhaustive = unhandled.length === 0;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold">🎯 Discriminated Unions</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900 text-orange-300 font-semibold">Advanced</span>
        </div>
        <p className="text-slate-400 mt-2">
          A discriminated union uses a shared <strong>literal-type field</strong> (called the{" "}
          <strong>discriminant</strong> or <strong>tag</strong>) so TypeScript can narrow to exactly the right
          variant in a switch/if block. The exhaustive <code className="text-blue-400">never</code> pattern ensures
          you handle every possible case.
        </p>
      </div>

      {/* ── Demo 1: Shape Area Calculator ── */}
      <section className="mt-8 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 1 — Shape Area Calculator</h2>
        <p className="text-slate-400 text-sm mb-4">
          TypeScript narrows <code className="text-blue-400">Shape</code> to the exact variant based on the{" "}
          <code className="text-blue-400">kind</code> discriminant. Pick a shape, fill in its parameters:
        </p>

        <div className="flex gap-2 mb-4">
          {allKinds.map((k) => (
            <button key={k} onClick={() => { setShapeKind(k); setAreaResult(null); }}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-colors ${shapeKind === k ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
              {k}
            </button>
          ))}
        </div>

        {shapeKind === "circle" && (
          <div className="flex gap-3 items-end flex-wrap mb-4">
            <div>
              <label className="text-slate-500 text-xs block mb-1">radius</label>
              <input type="number" value={radius} onChange={(e) => setRadius(e.target.value)}
                className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-24" />
            </div>
          </div>
        )}
        {shapeKind === "square" && (
          <div className="flex gap-3 items-end flex-wrap mb-4">
            <div>
              <label className="text-slate-500 text-xs block mb-1">side</label>
              <input type="number" value={side} onChange={(e) => setSide(e.target.value)}
                className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-24" />
            </div>
          </div>
        )}
        {shapeKind === "triangle" && (
          <div className="flex gap-3 items-end flex-wrap mb-4">
            <div>
              <label className="text-slate-500 text-xs block mb-1">base</label>
              <input type="number" value={base} onChange={(e) => setBase(e.target.value)}
                className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-24" />
            </div>
            <div>
              <label className="text-slate-500 text-xs block mb-1">height</label>
              <input type="number" value={height} onChange={(e) => setHeight(e.target.value)}
                className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-24" />
            </div>
          </div>
        )}

        <button onClick={computeArea}
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors mb-4">
          Calculate Area
        </button>

        {areaResult && (
          <div className="p-3 bg-slate-900 text-green-400 rounded-lg font-mono text-sm">
            {areaResult}
          </div>
        )}

        <div className="mt-3 p-3 bg-slate-700 rounded-lg text-xs text-slate-300">
          Inside the <code className="text-blue-300">case &quot;{shapeKind}&quot;</code> branch, TypeScript narrows the type to{" "}
          <code className="text-green-300">{shapeKind.charAt(0).toUpperCase() + shapeKind.slice(1)}</code>{" "}
          — giving you full access to only its specific properties.
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {shapeSnippet}
        </pre>
      </section>

      {/* ── Demo 2: API Response ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 2 — API Response Union</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">status: &quot;success&quot; | &quot;error&quot;</code> acts as the discriminant.
          TypeScript narrows to the right variant so you can safely access <code className="text-blue-300">.data</code> or{" "}
          <code className="text-blue-300">.message</code>:
        </p>

        <div className="flex gap-2 mb-4">
          {(["success", "error"] as const).map((m) => (
            <button key={m} onClick={() => { setApiMode(m); setApiResult(null); }}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${apiMode === m ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
              status: &quot;{m}&quot;
            </button>
          ))}
        </div>

        {apiMode === "success" ? (
          <div className="mb-4">
            <label className="text-slate-500 text-xs block mb-1">data value</label>
            <input type="text" value={apiData} onChange={(e) => setApiData(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
        ) : (
          <div className="mb-4">
            <label className="text-slate-500 text-xs block mb-1">error message</label>
            <input type="text" value={apiError} onChange={(e) => setApiError(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
        )}

        <button onClick={runApiDemo}
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors mb-4">
          Handle Response
        </button>

        {apiResult && (
          <div className={`p-3 rounded-lg font-mono text-sm ${apiMode === "success" ? "bg-slate-900 text-green-400" : "bg-red-950 text-red-400"}`}>
            {apiResult}
          </div>
        )}

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {apiResponseSnippet}
        </pre>
      </section>

      {/* ── Demo 3: Exhaustive Check Visualiser ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 3 — Exhaustive Check with never</h2>
        <p className="text-slate-400 text-sm mb-4">
          Toggle which shape cases your switch statement handles. TypeScript gives an error when any variant is unhandled
          (the <code className="text-blue-400">never</code> assignment catches it at compile time):
        </p>

        <div className="flex gap-3 mb-4 flex-wrap">
          {allKinds.map((kind) => (
            <button key={kind} onClick={() => toggleCase(kind)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-colors border ${handledCases.has(kind) ? "bg-green-900 border-green-700 text-green-300" : "bg-red-950 border-red-800 text-red-400"}`}>
              case &quot;{kind}&quot; {handledCases.has(kind) ? "✓" : "✗"}
            </button>
          ))}
        </div>

        <div className={`p-3 rounded-lg text-sm font-mono ${exhaustive ? "bg-slate-900 text-green-400" : "bg-red-950 text-red-400"}`}>
          {exhaustive
            ? "✓ All cases handled — default branch receives never (no error)"
            : `✗ TypeScript Error: Type '${unhandled.map((k) => `"${k}"`).join(" | ")}' is not assignable to type 'never'`
          }
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {exhaustiveSnippet}
        </pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>What makes it &quot;discriminated&quot;?</strong> A shared property with a <strong>literal type</strong> value that is unique per variant (e.g. <code className="text-blue-300">kind: &quot;circle&quot;</code>).</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Works with if/else too:</strong> <code className="text-blue-300">if (shape.kind === &quot;circle&quot;) &#123;…&#125;</code> narrows just as well as a switch.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Exhaustive never pattern:</strong> <code className="text-blue-300">const _: never = shape</code> in the default case gives a compile error when a new variant is added but not handled.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Common use-cases:</strong> Redux actions, API responses, state machine states, event handling, form validation results.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>vs plain union:</strong> A plain <code className="text-blue-300">string | number</code> union has no discriminant — you need <code className="text-blue-300">typeof</code> narrowing. Discriminated unions are more explicit and powerful.</span></li>
        </ul>
      </section>

      <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        A discriminated union uses a literal type &quot;tag&quot; field (like <code className="text-blue-300">kind</code>) so TypeScript
        can narrow to the exact variant in switch/if statements. Always add an exhaustive{" "}
        <code className="text-blue-300">const _: never = shape</code> check in the default case — if you add a new
        variant and forget to handle it, TypeScript will give a compile-time error rather than a silent runtime bug.
      </div>
    </div>
  );
}
