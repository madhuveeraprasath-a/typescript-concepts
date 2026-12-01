"use client";

import { useState } from "react";
import Link from "next/link";

// ---- Types used by demos ----
interface User {
  readonly id: number;
  name: string;
  email: string;
  role?: string;
}

interface Animal {
  name: string;
  sound(): string;
}

interface Dog extends Animal {
  breed: string;
  fetch(): string;
}

// Class implementing interface
class ServiceDog implements Dog {
  name: string;
  breed: string;

  constructor(name: string, breed: string) {
    this.name = name;
    this.breed = breed;
  }

  sound(): string {
    return "Woof!";
  }

  fetch(): string {
    return `${this.name} fetches the ball!`;
  }
}

// ---- Code snippets ----
const interfaceSyntaxCode = `interface User {
  readonly id: number;   // cannot be changed after creation
  name: string;
  email: string;
  role?: string;         // optional — may be undefined
}

// Valid — role is optional
const alice: User = { id: 1, name: "Alice", email: "alice@example.com" };

// Valid — with optional role
const bob: User = { id: 2, name: "Bob", email: "bob@example.com", role: "admin" };

// Error — cannot assign to readonly property
// alice.id = 99;  ✗`;

const extendingCode = `interface Animal {
  name: string;
  sound(): string;
}

// Dog extends Animal — inherits all properties + adds its own
interface Dog extends Animal {
  breed: string;
  fetch(): string;
}

const rex: Dog = {
  name: "Rex",
  breed: "Labrador",
  sound: () => "Woof!",
  fetch: () => "Rex fetches the ball!",
};`;

const implementsCode = `interface Dog {
  name: string;
  breed: string;
  sound(): string;
  fetch(): string;
}

// Class must satisfy the entire interface contract
class ServiceDog implements Dog {
  constructor(public name: string, public breed: string) {}

  sound(): string { return "Woof!"; }
  fetch(): string { return \`\${this.name} fetches!\`; }
}

const buddy = new ServiceDog("Buddy", "Golden Retriever");
buddy.sound();  // "Woof!"
buddy.fetch();  // "Buddy fetches!"`;

const declarationMergingCode = `// Declaration merging — unique to interfaces
interface Config {
  host: string;
}

interface Config {
  port: number;   // merged into the same Config type
}

// Now Config requires BOTH host and port
const cfg: Config = { host: "localhost", port: 3000 };

// Types CANNOT be merged this way:
// type Config = { host: string };
// type Config = { port: number };  ✗ Duplicate identifier`;

export default function InterfacesPage() {
  const [userForm, setUserForm] = useState({ name: "Alice", email: "alice@example.com", role: "" });
  const [createdUser, setCreatedUser] = useState<User | null>(null);
  const [userError, setUserError] = useState("");

  const [dogName, setDogName] = useState("Buddy");
  const [dogBreed, setDogBreed] = useState("Golden Retriever");
  const [dogOutput, setDogOutput] = useState<{ sound: string; fetch: string } | null>(null);

  function handleCreateUser() {
    if (!userForm.name.trim() || !userForm.email.trim()) {
      setUserError("Name and email are required.");
      return;
    }
    if (!userForm.email.includes("@")) {
      setUserError("Email must contain @.");
      return;
    }
    setUserError("");
    const user: User = {
      id: Math.floor(Math.random() * 1000) + 1,
      name: userForm.name.trim(),
      email: userForm.email.trim(),
      ...(userForm.role.trim() ? { role: userForm.role.trim() } : {}),
    };
    setCreatedUser(user);
  }

  function handleDogDemo() {
    const dog = new ServiceDog(dogName.trim() || "Rex", dogBreed.trim() || "Labrador");
    setDogOutput({ sound: dog.sound(), fetch: dog.fetch() });
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <div>
          <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold bg-blue-500 text-white px-2 py-0.5 rounded">Core</span>
          </div>
          <h1 className="text-4xl font-bold mt-2">📋 Interfaces</h1>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            Interfaces define the shape of objects — their properties, types, and methods.
            They act as contracts: any value that satisfies the interface can be used wherever that interface is expected.
            Interfaces support optional properties, readonly fields, extension, and even declaration merging.
          </p>
        </div>

        {/* Code: syntax */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interface Syntax: optional & readonly</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{interfaceSyntaxCode}</pre>
        </div>

        {/* Demo 1: Create a User */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Create a User object</h2>
          <p className="text-slate-400 text-sm">
            Fill in the fields to create a <code className="text-blue-300">User</code> object at runtime.
            The <code className="text-blue-300">id</code> is <code className="text-blue-300">readonly</code> (assigned at creation),
            and <code className="text-blue-300">role</code> is optional.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-400">name <span className="text-red-400">*</span></label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={userForm.name}
                onChange={(e) => setUserForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">email <span className="text-red-400">*</span></label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={userForm.email}
                onChange={(e) => setUserForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400">role <span className="text-slate-500">(optional)</span></label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={userForm.role}
                onChange={(e) => setUserForm((f) => ({ ...f, role: e.target.value }))}
                placeholder="admin, user, …"
              />
            </div>
          </div>
          {userError && <p className="text-red-400 text-xs">{userError}</p>}
          <button
            onClick={handleCreateUser}
            className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
          >
            Create User
          </button>
          {createdUser && (
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-2">
              <div className="text-green-400 text-xs font-semibold mb-2">✓ User created — conforms to User interface</div>
              <div className="grid gap-1 text-xs font-mono">
                <div><span className="text-slate-500">id</span>     <span className="text-blue-300 ml-2">(readonly)</span>: <span className="text-green-400">{createdUser.id}</span></div>
                <div><span className="text-slate-500">name</span>   : <span className="text-green-400">"{createdUser.name}"</span></div>
                <div><span className="text-slate-500">email</span>  : <span className="text-green-400">"{createdUser.email}"</span></div>
                {createdUser.role
                  ? <div><span className="text-slate-500">role</span>   <span className="text-blue-300 ml-2">(optional)</span>: <span className="text-green-400">"{createdUser.role}"</span></div>
                  : <div><span className="text-slate-500">role</span>   : <span className="text-slate-500">undefined (not set)</span></div>
                }
              </div>
            </div>
          )}
        </div>

        {/* Code: extending */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Extending Interfaces</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{extendingCode}</pre>
        </div>

        {/* Demo 2: implements */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Class implements Interface</h2>
          <p className="text-slate-400 text-sm">
            A class using <code className="text-blue-300">implements</code> must satisfy every member of the interface —
            the compiler enforces it at the class definition.
          </p>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{implementsCode}</pre>
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-32 space-y-1">
              <label className="text-xs text-slate-400">Dog name</label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={dogName}
                onChange={(e) => setDogName(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-32 space-y-1">
              <label className="text-xs text-slate-400">Breed</label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={dogBreed}
                onChange={(e) => setDogBreed(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleDogDemo}
                className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                Instantiate
              </button>
            </div>
          </div>
          {dogOutput && (
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1 text-sm font-mono">
              <div><span className="text-slate-400">sound():</span> <span className="text-green-400">"{dogOutput.sound}"</span></div>
              <div><span className="text-slate-400">fetch():</span> <span className="text-green-400">"{dogOutput.fetch}"</span></div>
            </div>
          )}
        </div>

        {/* Declaration merging */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Declaration Merging (Interface-only feature)</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{declarationMergingCode}</pre>
        </div>

        {/* Interview tips */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interview Tips</h2>
          <ul className="space-y-2 text-slate-400 text-sm list-disc list-inside">
            <li><strong className="text-slate-200">interface vs type:</strong> Both describe object shapes. Interfaces can be merged (declaration merging) and extended with <code className="text-blue-300">extends</code>. Types are more flexible — they can represent unions and primitives.</li>
            <li><strong className="text-slate-200">readonly:</strong> prevents reassignment after object creation. For arrays, use <code className="text-blue-300">ReadonlyArray&lt;T&gt;</code> or <code className="text-blue-300">readonly T[]</code>.</li>
            <li><strong className="text-slate-200">optional (?):</strong> the property may be <code className="text-blue-300">undefined</code>. Accessing it requires a nullish check.</li>
            <li><strong className="text-slate-200">implements:</strong> at the class level, tells TS to enforce the interface contract. The interface is erased at runtime — it's purely a compile-time tool.</li>
            <li><strong className="text-slate-200">Structural typing:</strong> TS checks shape, not name. Any object with the right shape satisfies an interface — no explicit "implements" needed for object literals.</li>
          </ul>
        </div>

        {/* Key point */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-blue-400 font-semibold">Key point: </span>
          <span className="text-slate-300">
            Interfaces define contracts. They're open (can be merged/extended later) and are preferred for
            describing object shapes in public APIs. TypeScript uses structural typing — if an object has the
            right shape, it satisfies the interface, even without an explicit <code className="text-blue-300">implements</code> declaration.
          </span>
        </div>
      </div>
    </div>
  );
}
