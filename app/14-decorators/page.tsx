"use client";

import { useState } from "react";
import Link from "next/link";

// ── Simulated decorator behavior in plain JS/TS (no actual decorator syntax at runtime) ──

// Simulate @log: wraps a method to print call info
function simulateLog(methodName: string, args: unknown[], result: unknown): string {
  return `[LOG] ${methodName}(${args.map((a) => JSON.stringify(a)).join(", ")}) → ${JSON.stringify(result)}`;
}

// Simulate @readonly: return a Proxy that throws on set
function simulateReadonly<T extends object>(target: T, prop: keyof T): { value: T[typeof prop]; mutateResult: string } {
  return {
    value: target[prop],
    mutateResult: `TypeError: Cannot assign to read only property '${String(prop)}'`,
  };
}

// Simulate @validate: check that arg is positive
function simulateValidate(value: number): { passed: boolean; message: string } {
  if (value <= 0) {
    return { passed: false, message: `Validation failed: expected positive number, got ${value}` };
  }
  return { passed: true, message: `Validation passed: ${value} is positive` };
}

const decoratorSyntaxSnippet = `// tsconfig.json — required for legacy decorators
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true  // optional, for reflect-metadata
  }
}

// ─── Class Decorator ───
function sealed(constructor: Function) {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
}

@sealed
class BankAccount {
  balance = 0;
}

// ─── Method Decorator ───
function log(
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const original = descriptor.value;
  descriptor.value = function (...args: any[]) {
    const result = original.apply(this, args);
    console.log(\`[LOG] \${propertyKey}(\${args}) → \${result}\`);
    return result;
  };
}

class Calculator {
  @log
  add(a: number, b: number): number {
    return a + b;
  }
}

// ─── Property Decorator ───
function readonly(target: any, propertyKey: string) {
  Object.defineProperty(target, propertyKey, {
    writable: false,
    configurable: false,
  });
}

class Config {
  @readonly
  API_URL = "https://api.example.com";
}

// ─── Parameter Decorator ───
function validate(
  target: any,
  propertyKey: string,
  parameterIndex: number
) {
  // Marks the parameter index for validation logic
  Reflect.defineMetadata("validate", parameterIndex, target, propertyKey);
}

class UserService {
  createUser(@validate name: string) {
    // name is validated before execution
  }
}`;

export default function DecoratorsPage() {
  // Demo 1 — @log simulation
  const [logA, setLogA] = useState("5");
  const [logB, setLogB] = useState("3");
  const [logLines, setLogLines] = useState<string[]>([]);

  function runLogDemo() {
    const a = Number(logA);
    const b = Number(logB);
    if (isNaN(a) || isNaN(b)) return;
    const result = a + b;
    const line = simulateLog("add", [a, b], result);
    setLogLines((prev) => [...prev.slice(-4), line]);
  }

  // Demo 2 — @readonly simulation
  const [readonlyAttempt, setReadonlyAttempt] = useState("");
  const [readonlyResult, setReadonlyResult] = useState<{ type: "error" | "read" | null; msg: string }>({ type: null, msg: "" });
  const config = { API_URL: "https://api.example.com" };

  function tryRead() {
    setReadonlyResult({ type: "read", msg: `config.API_URL = "${config.API_URL}"` });
  }
  function tryMutate() {
    const { mutateResult } = simulateReadonly(config, "API_URL");
    setReadonlyResult({ type: "error", msg: mutateResult });
  }

  // Demo 3 — @validate simulation
  const [validateInput, setValidateInput] = useState("10");
  const [validateResult, setValidateResult] = useState<{ passed: boolean; message: string } | null>(null);

  function runValidate() {
    const val = Number(validateInput);
    setValidateResult(simulateValidate(val));
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold">🎨 Decorators</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900 text-orange-300 font-semibold">Advanced</span>
        </div>
        <p className="text-slate-400 mt-2">
          Decorators are <strong>functions that modify classes, methods, properties, or parameters</strong> at definition time.
          They are a Stage 3 TC39 proposal and require <code className="text-blue-400">experimentalDecorators: true</code> in tsconfig
          (legacy) or use the new TC39 decorator semantics in TypeScript 5+.
          Heavily used in <strong>NestJS</strong> and <strong>Angular</strong>.
        </p>
        <div className="mt-3 p-3 bg-orange-950 border border-orange-800 rounded-lg text-sm text-orange-300">
          Note: The interactive demos below <strong>simulate</strong> decorator behaviour in plain TypeScript (no special tsconfig needed).
          The code snippets show the actual decorator syntax.
        </div>
      </div>

      {/* ── Demo 1: @log ── */}
      <section className="mt-8 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 1 — Simulate @log Method Decorator</h2>
        <p className="text-slate-400 text-sm mb-4">
          A <code className="text-blue-400">@log</code> decorator wraps a method so every call is automatically logged
          with its arguments and return value.
        </p>

        <div className="flex gap-3 items-end flex-wrap mb-3">
          <div>
            <label className="text-slate-500 text-xs block mb-1">a</label>
            <input type="number" value={logA} onChange={(e) => setLogA(e.target.value)}
              className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-20" />
          </div>
          <div>
            <label className="text-slate-500 text-xs block mb-1">b</label>
            <input type="number" value={logB} onChange={(e) => setLogB(e.target.value)}
              className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-20" />
          </div>
          <button onClick={runLogDemo}
            className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors">
            Call add(a, b)
          </button>
        </div>

        <div className="p-3 bg-slate-900 rounded-lg min-h-[60px] font-mono text-xs">
          {logLines.length === 0
            ? <span className="text-slate-600">// Log output will appear here…</span>
            : logLines.map((line, i) => <div key={i} className="text-green-400">{line}</div>)
          }
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`function log(target: any, key: string, descriptor: PropertyDescriptor) {
  const original = descriptor.value;
  descriptor.value = function (...args: any[]) {
    const result = original.apply(this, args);
    console.log(\`[LOG] \${key}(\${args}) → \${result}\`);
    return result;
  };
}

class Calculator {
  @log
  add(a: number, b: number) { return a + b; }
}`}
        </pre>
      </section>

      {/* ── Demo 2: @readonly ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 2 — Simulate @readonly Property Decorator</h2>
        <p className="text-slate-400 text-sm mb-4">
          A <code className="text-blue-400">@readonly</code> decorator calls <code className="text-slate-300">Object.defineProperty</code>{" "}
          with <code className="text-slate-300">writable: false</code>, causing mutations to throw at runtime.
        </p>

        <div className="flex gap-3 flex-wrap mb-3">
          <div>
            <label className="text-slate-500 text-xs block mb-1">New value attempt</label>
            <input type="text" value={readonlyAttempt} onChange={(e) => setReadonlyAttempt(e.target.value)}
              placeholder="https://evil.com"
              className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-48" />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap mb-4">
          <button onClick={tryRead}
            className="px-4 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded-lg text-sm font-semibold transition-colors">
            Read API_URL
          </button>
          <button onClick={tryMutate}
            className="px-4 py-1.5 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm font-semibold transition-colors">
            Mutate API_URL (simulate)
          </button>
        </div>

        {readonlyResult.type && (
          <div className={`p-3 rounded-lg font-mono text-xs ${readonlyResult.type === "error" ? "bg-red-950 text-red-400" : "bg-slate-900 text-green-400"}`}>
            {readonlyResult.msg}
          </div>
        )}

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`function readonly(target: any, propertyKey: string) {
  Object.defineProperty(target, propertyKey, {
    writable: false,
    configurable: false,
  });
}

class Config {
  @readonly
  API_URL = "https://api.example.com";
}

const cfg = new Config();
cfg.API_URL = "https://evil.com";
// TypeError: Cannot assign to read only property 'API_URL'`}
        </pre>
      </section>

      {/* ── Demo 3: @validate ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 3 — Simulate @validate Parameter Decorator</h2>
        <p className="text-slate-400 text-sm mb-4">
          A <code className="text-blue-400">@validate</code> parameter decorator marks a parameter index so the method
          can check constraints before executing. Try a positive vs negative number:
        </p>

        <div className="flex gap-3 items-end flex-wrap mb-4">
          <div>
            <label className="text-slate-500 text-xs block mb-1">amount (must be positive)</label>
            <input type="number" value={validateInput} onChange={(e) => setValidateInput(e.target.value)}
              className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-28" />
          </div>
          <button onClick={runValidate}
            className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors">
            Run with @validate
          </button>
        </div>

        {validateResult && (
          <div className={`p-3 rounded-lg font-mono text-xs ${validateResult.passed ? "bg-slate-900 text-green-400" : "bg-red-950 text-red-400"}`}>
            {validateResult.message}
          </div>
        )}

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
{`function validate(target: any, key: string, paramIndex: number) {
  Reflect.defineMetadata("validate", paramIndex, target, key);
}

class PaymentService {
  charge(@validate amount: number) {
    if (amount <= 0) throw new Error("amount must be positive");
    // process payment…
  }
}`}
        </pre>
      </section>

      {/* ── Full syntax reference ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Full Decorator Syntax Reference</h2>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
          {decoratorSyntaxSnippet}
        </pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>What flag is needed?</strong> <code className="text-blue-300">experimentalDecorators: true</code> in tsconfig for legacy decorators. TypeScript 5+ has native Stage 3 decorator support.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Decorator types:</strong> Class, Method, Property, Accessor, and Parameter decorators — each receives different arguments.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Execution order:</strong> Parameter → Method → Property → Class decorators (inner to outer, bottom to top).</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Frameworks:</strong> NestJS uses decorators heavily (<code className="text-blue-300">@Controller</code>, <code className="text-blue-300">@Get</code>, <code className="text-blue-300">@Injectable</code>). Angular uses <code className="text-blue-300">@Component</code>, <code className="text-blue-300">@NgModule</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Not just metadata:</strong> Decorators can completely replace a method&apos;s implementation via the <code className="text-blue-300">PropertyDescriptor</code>.</span></li>
        </ul>
      </section>

      <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Decorators are functions that modify classes, methods, and properties at definition time. They require{" "}
        <code className="text-blue-300">experimentalDecorators: true</code> in tsconfig (legacy API) or TypeScript 5+ for the
        Stage 3 API. Used heavily in frameworks like NestJS and Angular for routing, dependency injection, and validation.
      </div>
    </div>
  );
}
