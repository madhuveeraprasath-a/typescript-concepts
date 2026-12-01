"use client";

import { useState } from "react";
import Link from "next/link";

// ── Runtime simulation of declaration merging concepts ──

// Interface merging simulation: combine two separate "declarations"
const interfaceA = { name: "string", age: "number" };
const interfaceB = { email: "string", createdAt: "Date" };
const merged = { ...interfaceA, ...interfaceB };

const interfaceMergingSnippet = `// Declare the SAME interface name twice — TypeScript merges them:
interface User {
  name: string;
  age: number;
}

interface User {
  email: string;
  createdAt: Date;
}

// TypeScript sees ONE merged interface:
// interface User {
//   name: string;
//   age: number;
//   email: string;
//   createdAt: Date;
// }

const user: User = {
  name: "Alice",
  age: 30,
  email: "alice@example.com",
  createdAt: new Date(),
}; // ✅ All four properties required`;

const moduleAugSnippet = `// In src/types/express.d.ts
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

// In your route handler:
app.use((req: Request, res, next) => {
  req.user = { id: "1", email: "a@b.com", role: "admin" };
  next();
});

app.get("/me", (req: Request, res) => {
  // ✅ TypeScript knows req.user exists and has .id, .email, .role
  res.json(req.user);
});`;

const globalAugSnippet = `// In src/types/global.d.ts

declare global {
  interface Window {
    analytics: {
      track(event: string, props?: Record<string, unknown>): void;
    };
    __APP_VERSION__: string;
  }

  // Add to NodeJS global (for Node projects):
  namespace NodeJS {
    interface ProcessEnv {
      DATABASE_URL: string;
      API_KEY: string;
      NODE_ENV: "development" | "production" | "test";
    }
  }
}

export {}; // Required: makes this a module file so global augmentation works

// Usage:
window.analytics.track("page_view");     // ✅
const v = window.__APP_VERSION__;         // string ✅
const url = process.env.DATABASE_URL;     // string ✅ (not string | undefined)`;

const namespaceClassSnippet = `// Namespace + Class merging (static-side pattern)
// The class and the namespace share the same name:

class Animal {
  constructor(public name: string) {}
  speak(): string {
    return \`\${this.name} makes a sound\`;
  }
}

namespace Animal {
  // This becomes a static property: Animal.defaultName
  export const defaultName = "Unknown";

  // A utility type scoped to Animal:
  export type Kind = "mammal" | "bird" | "reptile";
}

// Usage:
const a = new Animal("Dog");
console.log(a.speak());                      // "Dog makes a sound"
console.log(Animal.defaultName);             // "Unknown" (from namespace)
const kind: Animal.Kind = "mammal";          // ✅ type from namespace`;

export default function DeclarationMergingPage() {
  const [mergeTab, setMergeTab] = useState<"interface" | "module" | "global" | "namespace">("interface");
  const [userInput, setUserInput] = useState({ name: "Alice", age: "30", email: "alice@example.com" });
  const [mergeResult, setMergeResult] = useState<string | null>(null);

  const [reqFields, setReqFields] = useState({ id: "usr-1", email: "alice@example.com", role: "admin" });
  const [reqResult, setReqResult] = useState<string | null>(null);

  const [windowTrack, setWindowTrack] = useState("page_view");
  const [windowResult, setWindowResult] = useState<string | null>(null);

  function runInterfaceMerge() {
    const { name, age, email } = userInput;
    if (!name || !age || !email) {
      setMergeResult("Error: all fields required by merged User interface");
      return;
    }
    setMergeResult(JSON.stringify({ name, age: Number(age), email, createdAt: new Date().toISOString() }, null, 2));
  }

  function runModuleAug() {
    const { id, email, role } = reqFields;
    setReqResult(`req.user = ${JSON.stringify({ id, email, role }, null, 2)}\nTypeScript knows the shape via module augmentation ✓`);
  }

  function runWindowAug() {
    setWindowResult(`window.analytics.track("${windowTrack}")\n// TypeScript knows analytics.track(event: string) exists ✓\n// No "Property does not exist on type Window" error!`);
  }

  const snippets: Record<"interface" | "module" | "global" | "namespace", string> = {
    interface: interfaceMergingSnippet,
    module: moduleAugSnippet,
    global: globalAugSnippet,
    namespace: namespaceClassSnippet,
  };

  const tabLabels: Array<{ key: "interface" | "module" | "global" | "namespace"; label: string }> = [
    { key: "interface", label: "Interface" },
    { key: "module", label: "Module Aug" },
    { key: "global", label: "Global Aug" },
    { key: "namespace", label: "NS + Class" },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-2">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-bold">🔀 Declaration Merging</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900 text-orange-300 font-semibold">Advanced</span>
        </div>
        <p className="text-slate-400 mt-2">
          TypeScript allows multiple declarations with the same name to be <strong>merged</strong> into a single definition.
          This is the mechanism behind extending third-party library types — without forking their source code.
        </p>
      </div>

      {/* ── Demo 1: Interface Merging (interactive) ── */}
      <section className="mt-8 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 1 — Interface Merging</h2>
        <p className="text-slate-400 text-sm mb-4">
          Declaring the same interface name twice automatically merges the properties. Fill in all fields (required by the merged type):
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="text-slate-500 text-xs block mb-1">name <span className="text-slate-600">(User #1)</span></label>
            <input type="text" value={userInput.name}
              onChange={(e) => setUserInput((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="text-slate-500 text-xs block mb-1">age <span className="text-slate-600">(User #1)</span></label>
            <input type="number" value={userInput.age}
              onChange={(e) => setUserInput((p) => ({ ...p, age: e.target.value }))}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="text-slate-500 text-xs block mb-1">email <span className="text-slate-600">(User #2)</span></label>
            <input type="text" value={userInput.email}
              onChange={(e) => setUserInput((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
        </div>

        <button onClick={runInterfaceMerge}
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors mb-4">
          Create merged User object
        </button>

        {mergeResult && (
          <pre className="text-xs font-mono bg-slate-900 p-3 rounded-lg text-green-400">{mergeResult}</pre>
        )}

        <div className="mt-4 p-3 bg-slate-700 rounded-lg text-xs text-slate-300">
          <div className="text-blue-400 font-semibold mb-2">Merged interface (what TypeScript sees):</div>
          <div className="font-mono space-y-0.5">
            {Object.entries(merged).map(([k, v]) => (
              <div key={k}><span className="text-slate-400">  </span><span className="text-blue-300">{k}</span>: <span className="text-green-300">{v}</span>;</div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Demo 2: Module Augmentation (Express Request) ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 2 — Module Augmentation: Express Request</h2>
        <p className="text-slate-400 text-sm mb-4">
          Add a <code className="text-blue-400">user</code> property to Express&apos;s <code className="text-blue-400">Request</code>{" "}
          type via <code className="text-slate-300">declare module &quot;express&quot;</code>. Simulate middleware setting <code className="text-blue-300">req.user</code>:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="text-slate-500 text-xs block mb-1">id</label>
            <input type="text" value={reqFields.id}
              onChange={(e) => setReqFields((p) => ({ ...p, id: e.target.value }))}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="text-slate-500 text-xs block mb-1">email</label>
            <input type="text" value={reqFields.email}
              onChange={(e) => setReqFields((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="text-slate-500 text-xs block mb-1">role</label>
            <select value={reqFields.role} onChange={(e) => setReqFields((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none">
              <option value="admin">admin</option>
              <option value="user">user</option>
            </select>
          </div>
        </div>

        <button onClick={runModuleAug}
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors mb-4">
          Simulate req.user assignment
        </button>

        {reqResult && (
          <pre className="text-xs font-mono bg-slate-900 p-3 rounded-lg text-green-400">{reqResult}</pre>
        )}
      </section>

      {/* ── Demo 3: Global augmentation ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-1">Demo 3 — Global Augmentation: Window</h2>
        <p className="text-slate-400 text-sm mb-4">
          Use <code className="text-blue-400">declare global &#123; interface Window &#123; … &#125; &#125;</code>{" "}
          to add properties to the global <code className="text-blue-300">Window</code> type:
        </p>

        <div className="flex gap-3 items-end flex-wrap mb-4">
          <div>
            <label className="text-slate-500 text-xs block mb-1">event name</label>
            <input type="text" value={windowTrack} onChange={(e) => setWindowTrack(e.target.value)}
              className="px-3 py-1.5 bg-slate-700 text-slate-100 rounded-lg text-sm font-mono border border-slate-600 focus:border-blue-500 outline-none w-40" />
          </div>
          <button onClick={runWindowAug}
            className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-colors">
            Simulate window.analytics.track(…)
          </button>
        </div>

        {windowResult && (
          <pre className="text-xs font-mono bg-slate-900 p-3 rounded-lg text-green-400">{windowResult}</pre>
        )}
      </section>

      {/* ── Code Reference Tabs ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Code Patterns</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {tabLabels.map(({ key, label }) => (
            <button key={key} onClick={() => setMergeTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${mergeTab === key ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
              {label}
            </button>
          ))}
        </div>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">
          {snippets[mergeTab]}
        </pre>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mt-6 p-5 bg-slate-800 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Interfaces merge, type aliases don&apos;t:</strong> Two <code className="text-blue-300">interface Foo</code> declarations merge. Two <code className="text-blue-300">type Foo = …</code> declarations cause a compile error.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Method signatures in merged interfaces:</strong> Duplicate method signatures create overloads. The most recently declared signature has the highest overload priority.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Module augmentation file must be a module:</strong> The file containing <code className="text-blue-300">declare module "pkg" &#123;…&#125;</code> must have at least one <code className="text-blue-300">import</code>/<code className="text-blue-300">export</code>.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Global augmentation file must end with export &#123;&#125;:</strong> Otherwise TypeScript treats it as a script, not a module, and the global block won&apos;t work correctly.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong>Real-world use:</strong> Adding <code className="text-blue-300">user</code> to Express <code className="text-blue-300">Request</code>, adding custom matchers to Jest <code className="text-blue-300">expect</code>, extending <code className="text-blue-300">process.env</code> types.</span></li>
        </ul>
      </section>

      <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        Interfaces with the same name merge automatically — type aliases do not. This is the mechanism used to
        extend third-party library types (e.g., adding <code className="text-blue-300">user</code> to Express&apos;s{" "}
        <code className="text-blue-300">Request</code>) without modifying the original source. Use{" "}
        <code className="text-blue-300">declare module "pkg" &#123;…&#125;</code> for module augmentation and{" "}
        <code className="text-blue-300">declare global &#123;…&#125;</code> for global type additions.
      </div>
    </div>
  );
}
