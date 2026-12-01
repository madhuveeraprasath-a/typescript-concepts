"use client";

import { useState } from "react";
import Link from "next/link";

// ── Namespace simulation: plain objects mirror what TS namespaces compile to ──

const ValidationNS = {
  Rules: {
    isEmail: (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s),
    isMinLength: (s: string, min: number) => s.length >= min,
  },
  Errors: {
    InvalidEmail: "Must be a valid email address",
    TooShort: (min: number) => `Must be at least ${min} characters`,
  },
};

const namespaceSyntax = `// TypeScript namespace syntax
namespace Validation {
  export interface StringValidator {
    isAcceptable(s: string): boolean;
  }

  const lettersRegexp = /^[A-Za-z]+$/;

  export class LettersOnlyValidator implements StringValidator {
    isAcceptable(s: string) {
      return lettersRegexp.test(s);
    }
  }
}

// What this compiles to at runtime (ES5):
var Validation;
(function (Validation) {
  var lettersRegexp = /^[A-Za-z]+$/;
  class LettersOnlyValidator {
    isAcceptable(s) { return lettersRegexp.test(s); }
  }
  Validation.LettersOnlyValidator = LettersOnlyValidator;
})(Validation || (Validation = {}));`;

const moduleAugmentationSnippet = `// Extending Express Request to carry a typed user object
// In your type declarations file: src/types/express.d.ts

import { Request } from "express";

declare module "express" {
  interface Request {
    user?: {
      id: string;
      email: string;
      role: "admin" | "user";
    };
  }
}

// Now in your route handler — TypeScript knows about req.user:
app.get("/profile", (req: Request, res) => {
  if (req.user?.role === "admin") {
    res.json({ data: "secret" });
  }
});`;

const ambientSnippet = `// ambient-example.d.ts  — no implementation, type-only

// 1. Ambient module — tell TS about a non-TS library
declare module "my-untyped-lib" {
  export function doSomething(x: number): string;
  export const VERSION: string;
}

// 2. Ambient global variable — injected by the HTML page
declare const __APP_VERSION__: string;
declare const __DEV__: boolean;

// 3. Ambient global augmentation — add to Window
declare global {
  interface Window {
    analytics: {
      track(event: string, props?: Record<string, unknown>): void;
    };
  }
}

// Usage (no runtime import needed):
const v = __APP_VERSION__; // string
window.analytics.track("page_view");`;

const moduleAugLive = {
  before: `// Without augmentation, TS only knows:
// req.body, req.params, req.query…
app.get("/me", (req) => {
  // Error: Property 'user' does not exist on type 'Request'
  return req.user?.email;
});`,
  after: `// After declare module "express" { interface Request { user?: User } }
app.get("/me", (req) => {
  // ✅ TypeScript now knows req.user is { id, email, role }
  return req.user?.email; // string | undefined
});`,
};

export default function NamespacesModulesPage() {
  const [nsInput, setNsInput] = useState("hello@example.com");
  const [nsResult, setNsResult] = useState<{ email: boolean; length: boolean; msg: string[] } | null>(null);

  const [augView, setAugView] = useState<"before" | "after">("before");
  const [ambientTab, setAmbientTab] = useState<"module" | "global" | "window">("module");

  function runNamespaceDemo() {
    const isEmail = ValidationNS.Rules.isEmail(nsInput);
    const isLong = ValidationNS.Rules.isMinLength(nsInput, 6);
    const msgs: string[] = [];
    if (!isEmail) msgs.push(ValidationNS.Errors.InvalidEmail);
    if (!isLong) msgs.push(ValidationNS.Errors.TooShort(6));
    setNsResult({ email: isEmail, length: isLong, msg: msgs });
  }

  const ambientSnippets: Record<"module" | "global" | "window", string> = {
    module: `// Tell TS about an untyped JS library
declare module "my-untyped-lib" {
  export function doSomething(x: number): string;
  export const VERSION: string;
}

// Now you can import it with types:
import { doSomething } from "my-untyped-lib";
const result: string = doSomething(42); // ✅`,

    global: `// Ambient globals injected by webpack/vite DefinePlugin
declare const __APP_VERSION__: string;
declare const __DEV__: boolean;

// Use anywhere without import:
console.log(__APP_VERSION__); // "1.0.0"
if (__DEV__) console.log("dev mode");`,

    window: `// Add properties to the global Window type
declare global {
  interface Window {
    analytics: {
      track(event: string, props?: Record<string, unknown>): void;
    };
  }
}

// Now TS knows about window.analytics:
window.analytics.track("signup", { plan: "pro" }); // ✅`,
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold">📁 Namespaces &amp; Modules</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900 text-orange-300 font-semibold">Advanced</span>
        </div>
        <p className="text-slate-400 mt-2">
          TypeScript has two ways to organise code: <strong>namespaces</strong> (the original TS-only system,
          now largely obsolete) and <strong>ES modules</strong> (the standard). The important modern skill is{" "}
          <strong>module augmentation</strong> — extending existing library types — and{" "}
          <strong>ambient declarations</strong> — describing types for code that has no TypeScript source.
        </p>
      </div>

      {/* ── Demo 1: Namespace live simulation ── */}
      <section className="mt-8 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 1 — Namespace: Validation Logic</h2>
        <p className="text-slate-400 text-sm mb-4">
          Namespaces create nested object structures. This demo simulates a <code className="text-blue-400">Validation</code>{" "}
          namespace with a <code className="text-blue-400">Rules</code> sub-namespace and an <code className="text-blue-400">Errors</code> sub-namespace:
        </p>

        <div className="flex gap-3 items-end flex-wrap mb-3">
          <div className="flex-1 min-w-0">
            <label className="text-slate-500 text-xs block mb-1">Input string</label>
            <input type="text" value={nsInput} onChange={(e) => setNsInput(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
          <button onClick={runNamespaceDemo}
            className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors">
            Validate
          </button>
        </div>

        {nsResult && (
          <div className="space-y-2">
            <div className={`p-2 rounded-lg text-xs font-mono ${nsResult.email ? "bg-slate-900 text-green-400" : "bg-red-950 text-red-400"}`}>
              Validation.Rules.isEmail("{nsInput}") → {String(nsResult.email)}
            </div>
            <div className={`p-2 rounded-lg text-xs font-mono ${nsResult.length ? "bg-slate-900 text-green-400" : "bg-red-950 text-red-400"}`}>
              Validation.Rules.isMinLength("{nsInput}", 6) → {String(nsResult.length)}
            </div>
            {nsResult.msg.length > 0
              ? nsResult.msg.map((m, i) => (
                  <div key={i} className="p-2 bg-orange-950 text-orange-300 rounded-lg text-xs">
                    Validation.Errors: {m}
                  </div>
                ))
              : <div className="p-2 bg-slate-900 text-green-400 rounded-lg text-xs">All validations passed ✓</div>
            }
          </div>
        )}

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {namespaceSyntax}
        </pre>
      </section>

      {/* ── Demo 2: Module Augmentation ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 2 — Module Augmentation: Extend Express Request</h2>
        <p className="text-slate-400 text-sm mb-4">
          Without touching Express source code, you can add <code className="text-blue-400">user</code> to its{" "}
          <code className="text-blue-400">Request</code> type. Toggle to see before/after:
        </p>

        <div className="flex gap-2 mb-4">
          {(["before", "after"] as const).map((v) => (
            <button key={v} onClick={() => setAugView(v)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-colors ${augView === v ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
              {v}
            </button>
          ))}
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
          {moduleAugLive[augView]}
        </pre>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {moduleAugmentationSnippet}
        </pre>
      </section>

      {/* ── Demo 3: Ambient Declarations ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 3 — Ambient Declarations</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-blue-400">declare</code> creates type definitions without runtime code — used in{" "}
          <code className="text-slate-300">.d.ts</code> files. Choose a pattern:
        </p>

        <div className="flex gap-2 mb-4">
          {([
            { key: "module", label: "declare module" },
            { key: "global", label: "declare const" },
            { key: "window", label: "declare global" },
          ] as const).map(({ key, label }) => (
            <button key={key} onClick={() => setAmbientTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${ambientTab === key ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
              {label}
            </button>
          ))}
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
          {ambientSnippets[ambientTab]}
        </pre>

        <div className="mt-4 p-3 bg-slate-700 rounded-lg text-xs text-slate-300">
          <span className="text-blue-400 font-semibold">When to use each:</span>
          <div className="mt-1 space-y-1">
            <div><code className="text-blue-300">declare module</code> — typing an untyped npm package</div>
            <div><code className="text-blue-300">declare const</code> — globals injected by build tools (webpack DefinePlugin, Vite)</div>
            <div><code className="text-blue-300">declare global</code> — adding to Window, globalThis, or built-in interfaces</div>
          </div>
        </div>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mt-4">
          {ambientSnippet}
        </pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Namespaces vs modules:</strong> Namespaces are TypeScript&apos;s legacy system. Modern code uses ES modules (<code className="text-blue-300">import</code>/<code className="text-blue-300">export</code>). Avoid namespaces in new projects.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>What namespaces compile to:</strong> An IIFE that builds up a plain JS object — no special runtime.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Module augmentation:</strong> Uses <code className="text-blue-300">declare module "pkg" &#123; … &#125;</code> inside a file that itself has at least one <code className="text-blue-300">import</code>/<code className="text-blue-300">export</code> (making it a module file).</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>.d.ts files:</strong> Declaration files contain only types — zero runtime output. DefinitelyTyped (<code className="text-blue-300">@types/*</code>) packages are entirely <code className="text-blue-300">.d.ts</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Triple-slash directives:</strong> <code className="text-blue-300">/// &lt;reference types="node" /&gt;</code> pulls in ambient type definitions without an import.</span></li>
        </ul>
      </section>

      <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Namespaces are TypeScript&apos;s old module system — avoid them in modern code and use ES modules instead.
        Module augmentation lets you add types to existing libraries (e.g. extending Express&apos;s <code className="text-blue-300">Request</code>)
        without forking their source. <code className="text-blue-300">declare</code> creates type-only definitions
        with zero runtime output — the foundation of all <code className="text-blue-300">.d.ts</code> files.
      </div>
    </div>
  );
}
