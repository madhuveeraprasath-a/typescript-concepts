"use client";

import { useState } from "react";
import Link from "next/link";

// ---- Base types for demos ----
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

type Role = "admin" | "editor" | "viewer" | "guest";
type Permission = "read" | "write" | "delete" | "publish";

// ---- Code snippets ----
const partialRequiredCode = `interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

// Partial<T> — all properties become optional
type UserUpdate = Partial<User>;

// Can update just one field:
const patch: UserUpdate = { name: "Bob" };  // OK — others are optional

// Required<T> — all optional properties become required
interface Config {
  host?: string;
  port?: number;
  debug?: boolean;
}

type StrictConfig = Required<Config>;
// Now host, port, debug are ALL required`;

const pickOmitCode = `// Pick<T, K> — keep only listed keys
type UserPreview = Pick<User, "id" | "name">;
// { id: number; name: string }

// Useful for API responses — only expose safe fields
function getPublicProfile(user: User): UserPreview {
  return { id: user.id, name: user.name };
}

// Omit<T, K> — remove listed keys
type UserWithoutDates = Omit<User, "createdAt">;
// { id: number; name: string; email: string; role: string }

// Great for form state — omit server-generated fields
type UserCreateInput = Omit<User, "id" | "createdAt">;`;

const recordCode = `type Role = "admin" | "editor" | "viewer" | "guest";
type Permission = "read" | "write" | "delete" | "publish";

// Record<K, V> — typed dictionary
type RolePermissions = Record<Role, Permission[]>;

const permissions: RolePermissions = {
  admin:  ["read", "write", "delete", "publish"],
  editor: ["read", "write", "publish"],
  viewer: ["read"],
  guest:  [],
};

// Also useful for index structures:
type Cache<T> = Record<string, T>;
const userCache: Cache<User> = {};`;

const excludeExtractCode = `type AllEvents = "click" | "hover" | "focus" | "blur" | "submit";

// Exclude<T, U> — remove U members from T
type MouseEvents = Exclude<AllEvents, "focus" | "blur" | "submit">;
// "click" | "hover"

// Extract<T, U> — keep only members present in both T and U
type FormEvents = Extract<AllEvents, "focus" | "blur" | "submit" | "change">;
// "focus" | "blur" | "submit"

// NonNullable<T> — removes null and undefined
type SafeString = NonNullable<string | null | undefined>;
// string`;

const returnTypeParamsCode = `// ReturnType<F> — extract the return type of a function
function fetchUser() {
  return { id: 1, name: "Alice", active: true };
}
type FetchResult = ReturnType<typeof fetchUser>;
// { id: number; name: string; active: boolean }

// Parameters<F> — extract the parameter types as a tuple
function createUser(name: string, age: number, role: string): User {
  // ...
}
type CreateUserParams = Parameters<typeof createUser>;
// [name: string, age: number, role: string]

// Practical: re-use function signature for mocks
function mockCreate(...args: Parameters<typeof createUser>): User {
  const [name, , role] = args;
  return { id: 999, name, email: "", role, createdAt: "" };
}`;

const sampleUsers: User[] = [
  { id: 1, name: "Alice", email: "alice@example.com", role: "admin", createdAt: "2024-01-01" },
  { id: 2, name: "Bob",   email: "bob@example.com",   role: "editor", createdAt: "2024-02-15" },
  { id: 3, name: "Carol", email: "carol@example.com", role: "viewer", createdAt: "2024-03-20" },
];

const rolePermissions: Record<Role, Permission[]> = {
  admin:  ["read", "write", "delete", "publish"],
  editor: ["read", "write", "publish"],
  viewer: ["read"],
  guest:  [],
};

const permissionColors: Record<Permission, string> = {
  read:    "bg-blue-900/40 text-blue-300 border-blue-800",
  write:   "bg-green-900/40 text-green-300 border-green-800",
  delete:  "bg-red-900/40 text-red-300 border-red-800",
  publish: "bg-purple-900/40 text-purple-300 border-purple-800",
};

export default function UtilityTypesPage() {
  // Demo 1: Partial / Required
  const [updateField, setUpdateField] = useState<keyof User>("name");
  const [updateValue, setUpdateValue] = useState("Alice Updated");
  const [partialResult, setPartialResult] = useState<Partial<User> | null>(null);

  // Demo 2: Pick / Omit
  const [pickMode, setPickMode] = useState<"pick" | "omit">("pick");
  const [selectedFields, setSelectedFields] = useState<Set<keyof User>>(new Set(["id", "name"]));

  // Demo 3: Record
  const [selectedRole, setSelectedRole] = useState<Role>("admin");

  // Demo 4: Exclude / Extract
  type AllEvents = "click" | "hover" | "focus" | "blur" | "submit";
  const allEvents: AllEvents[] = ["click", "hover", "focus", "blur", "submit"];
  const [excludeFilter, setExcludeFilter] = useState<Set<AllEvents>>(new Set(["focus", "blur", "submit"]));

  // Demo 5: ReturnType / Parameters
  function fetchUser() { return { id: 1, name: "Alice", active: true }; }
  const returnTypeResult = fetchUser();

  function handlePartialUpdate() {
    const patch: Partial<User> = { [updateField]: updateValue };
    setPartialResult(patch);
  }

  function toggleField(field: keyof User) {
    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (next.has(field)) {
        next.delete(field);
      } else {
        next.add(field);
      }
      return next;
    });
  }

  function toggleEvent(ev: AllEvents) {
    setExcludeFilter((prev) => {
      const next = new Set(prev);
      if (next.has(ev)) {
        next.delete(ev);
      } else {
        next.add(ev);
      }
      return next;
    });
  }

  const userFields: (keyof User)[] = ["id", "name", "email", "role", "createdAt"];

  const transformedUsers = sampleUsers.map((u) => {
    const result: Partial<User> = {};
    if (pickMode === "pick") {
      userFields.forEach((f) => {
        if (selectedFields.has(f)) (result as Record<string, unknown>)[f] = u[f];
      });
    } else {
      userFields.forEach((f) => {
        if (!selectedFields.has(f)) (result as Record<string, unknown>)[f] = u[f];
      });
    }
    return result;
  });

  const excludeResult = allEvents.filter((e) => !excludeFilter.has(e));
  const extractResult = allEvents.filter((e) => excludeFilter.has(e));

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <div>
          <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-xs font-semibold bg-blue-500 text-white px-2 py-0.5 rounded">Core</span>
          </div>
          <h1 className="text-4xl font-bold mt-2">🛠️ Utility Types</h1>
          <p className="text-slate-400 mt-3 text-lg leading-relaxed">
            TypeScript ships with a set of generic utility types that transform existing types into new ones.
            Instead of rewriting type definitions, you compose them. This keeps your type definitions DRY and
            makes refactoring safer — change the base type once, everything derived updates automatically.
          </p>
        </div>

        {/* Code: Partial / Required */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Partial&lt;T&gt; and Required&lt;T&gt;</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{partialRequiredCode}</pre>
        </div>

        {/* Demo 1: Partial update */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Partial&lt;User&gt; for Update Payloads</h2>
          <p className="text-slate-400 text-sm">
            A PATCH/update payload only needs the fields being changed.
            <code className="text-blue-300"> Partial&lt;User&gt;</code> makes all fields optional — perfect for update operations.
          </p>
          <div className="flex gap-3 flex-wrap">
            <div className="space-y-1 flex-1 min-w-32">
              <label className="text-xs text-slate-400">Field to update</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={updateField}
                onChange={(e) => setUpdateField(e.target.value as keyof User)}
              >
                {userFields.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="space-y-1 flex-1 min-w-32">
              <label className="text-xs text-slate-400">New value</label>
              <input
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                value={updateValue}
                onChange={(e) => setUpdateValue(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handlePartialUpdate}
                className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
              >
                Create Patch
              </button>
            </div>
          </div>
          {partialResult && (
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1">
              <div className="text-xs text-slate-500 mb-2">// Partial&lt;User&gt; patch object — only 1 field set:</div>
              <pre className="text-xs text-slate-300">{JSON.stringify(partialResult, null, 2)}</pre>
              <div className="text-xs text-slate-500 mt-2">Other fields: undefined (optional in Partial&lt;User&gt;)</div>
            </div>
          )}
        </div>

        {/* Code: Pick / Omit */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Pick&lt;T, K&gt; and Omit&lt;T, K&gt;</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{pickOmitCode}</pre>
        </div>

        {/* Demo 2: Pick / Omit */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Pick and Omit on User</h2>
          <p className="text-slate-400 text-sm">
            Toggle fields and choose Pick (keep selected) or Omit (remove selected) to see how the user objects are transformed.
          </p>
          <div className="flex gap-2 mb-3">
            {(["pick", "omit"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setPickMode(m)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                  pickMode === m
                    ? "bg-blue-500 border-blue-400 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:border-blue-500"
                }`}
              >
                {m === "pick" ? "Pick<User, …>" : "Omit<User, …>"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {userFields.map((f) => (
              <button
                key={f}
                onClick={() => toggleField(f)}
                className={`px-3 py-1 rounded text-xs font-mono border transition-colors ${
                  selectedFields.has(f)
                    ? "bg-blue-500 border-blue-400 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:border-blue-500"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-500">
            {pickMode === "pick"
              ? `Pick<User, "${[...selectedFields].join('" | "')}">`
              : `Omit<User, "${[...selectedFields].join('" | "')}">`
            }
          </div>
          <div className="space-y-2">
            {transformedUsers.map((u, i) => (
              <div key={i} className="bg-slate-900 rounded-lg px-4 py-3 border border-slate-700 text-xs font-mono text-slate-300">
                {JSON.stringify(u)}
              </div>
            ))}
          </div>
        </div>

        {/* Code: Record */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Record&lt;K, V&gt;</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{recordCode}</pre>
        </div>

        {/* Demo 3: Record */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Record&lt;Role, Permission[]&gt;</h2>
          <p className="text-slate-400 text-sm">
            A <code className="text-blue-300">Record</code> is a typed dictionary. Here every <code className="text-blue-300">Role</code> must
            have a corresponding <code className="text-blue-300">Permission[]</code> entry — TS errors if any role is missing.
          </p>
          <div className="flex gap-2 flex-wrap">
            {(["admin", "editor", "viewer", "guest"] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRole(r)}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                  selectedRole === r
                    ? "bg-blue-500 border-blue-400 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:border-blue-500"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-2">
            <div className="text-xs text-slate-500 mb-2">permissions["{selectedRole}"]:</div>
            {rolePermissions[selectedRole].length === 0 ? (
              <div className="text-slate-500 text-sm">[] — no permissions</div>
            ) : (
              <div className="flex gap-2 flex-wrap">
                {rolePermissions[selectedRole].map((p) => (
                  <span key={p} className={`px-3 py-1 rounded border text-xs font-semibold ${permissionColors[p]}`}>
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>
          {/* All roles table */}
          <div className="grid gap-2">
            {(Object.entries(rolePermissions) as [Role, Permission[]][]).map(([role, perms]) => (
              <div key={role} className="flex items-center gap-3 bg-slate-900 rounded-lg px-3 py-2 border border-slate-800">
                <span className="text-blue-300 font-mono text-xs w-14">{role}</span>
                <div className="flex gap-1 flex-wrap">
                  {perms.length === 0
                    ? <span className="text-slate-600 text-xs">none</span>
                    : perms.map((p) => (
                        <span key={p} className={`px-2 py-0.5 rounded border text-xs ${permissionColors[p]}`}>{p}</span>
                      ))
                  }
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Code: Exclude / Extract */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Exclude&lt;T, U&gt; and Extract&lt;T, U&gt;</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{excludeExtractCode}</pre>
        </div>

        {/* Demo 4: Exclude / Extract */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-400">Demo: Filter Union Members</h2>
          <p className="text-slate-400 text-sm">
            Toggle events to include in the filter set. See how <code className="text-blue-300">Exclude</code> and <code className="text-blue-300">Extract</code> split the union.
          </p>
          <div className="space-y-1">
            <div className="text-xs text-slate-400">All events (click to toggle into filter):</div>
            <div className="flex gap-2 flex-wrap">
              {allEvents.map((e) => (
                <button
                  key={e}
                  onClick={() => toggleEvent(e)}
                  className={`px-3 py-1 rounded text-xs font-mono border transition-colors ${
                    excludeFilter.has(e)
                      ? "bg-purple-500 border-purple-400 text-white"
                      : "bg-slate-900 border-slate-700 text-slate-400 hover:border-blue-500"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <div className="text-blue-400 text-xs font-semibold mb-2">Exclude&lt;AllEvents, U&gt;</div>
              <div className="text-xs text-slate-500 mb-2">Members NOT in filter:</div>
              <div className="flex gap-1 flex-wrap">
                {excludeResult.length === 0
                  ? <span className="text-slate-600 text-xs">never (all excluded)</span>
                  : excludeResult.map((e) => (
                      <span key={e} className="px-2 py-0.5 rounded bg-blue-900/40 border border-blue-800 text-blue-300 text-xs font-mono">{e}</span>
                    ))
                }
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <div className="text-purple-400 text-xs font-semibold mb-2">Extract&lt;AllEvents, U&gt;</div>
              <div className="text-xs text-slate-500 mb-2">Members IN filter:</div>
              <div className="flex gap-1 flex-wrap">
                {extractResult.length === 0
                  ? <span className="text-slate-600 text-xs">never (none selected)</span>
                  : extractResult.map((e) => (
                      <span key={e} className="px-2 py-0.5 rounded bg-purple-900/40 border border-purple-800 text-purple-300 text-xs font-mono">{e}</span>
                    ))
                }
              </div>
            </div>
          </div>
        </div>

        {/* Code: ReturnType / Parameters */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">ReturnType&lt;F&gt; and Parameters&lt;F&gt;</h2>
          <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{returnTypeParamsCode}</pre>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-1 text-xs font-mono">
            <div className="text-slate-400 mb-1">// ReturnType&lt;typeof fetchUser&gt; at runtime:</div>
            <pre className="text-slate-300">{JSON.stringify(returnTypeResult, null, 2)}</pre>
          </div>
        </div>

        {/* Quick reference */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Quick Reference</h2>
          <div className="grid gap-2">
            {[
              { name: "Partial<T>",         desc: "All properties optional" },
              { name: "Required<T>",        desc: "All properties required" },
              { name: "Readonly<T>",        desc: "All properties readonly" },
              { name: "Pick<T, K>",         desc: "Keep only keys K" },
              { name: "Omit<T, K>",         desc: "Remove keys K" },
              { name: "Record<K, V>",       desc: "Typed dictionary" },
              { name: "Exclude<T, U>",      desc: "Remove union members assignable to U" },
              { name: "Extract<T, U>",      desc: "Keep union members assignable to U" },
              { name: "NonNullable<T>",     desc: "Remove null and undefined" },
              { name: "ReturnType<F>",      desc: "Return type of function F" },
              { name: "Parameters<F>",      desc: "Parameter types of function F as tuple" },
              { name: "ConstructorParameters<C>", desc: "Constructor parameter types" },
              { name: "InstanceType<C>",    desc: "Instance type of constructor C" },
              { name: "Awaited<T>",         desc: "Unwrap Promise type recursively" },
            ].map(({ name, desc }) => (
              <div key={name} className="flex gap-4 items-center p-2 bg-slate-900 rounded-lg">
                <code className="text-blue-300 text-xs font-mono w-48 shrink-0">{name}</code>
                <span className="text-slate-400 text-xs">{desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interview tips */}
        <div className="bg-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-xl font-semibold text-blue-400">Interview Tips</h2>
          <ul className="space-y-2 text-slate-400 text-sm list-disc list-inside">
            <li><strong className="text-slate-200">Partial for PATCH APIs:</strong> when updating a resource, use <code className="text-blue-300">Partial&lt;T&gt;</code> for the request body — only send what changed.</li>
            <li><strong className="text-slate-200">Omit for security:</strong> use <code className="text-blue-300">Omit&lt;User, "passwordHash"&gt;</code> to ensure sensitive fields never appear in public-facing types.</li>
            <li><strong className="text-slate-200">Record for exhaustive maps:</strong> <code className="text-blue-300">Record&lt;Role, string&gt;</code> forces you to handle every role — TS errors if a key is missing.</li>
            <li><strong className="text-slate-200">ReturnType for coupling:</strong> if a function's return type changes, every <code className="text-blue-300">ReturnType&lt;typeof fn&gt;</code> reference updates automatically.</li>
            <li><strong className="text-slate-200">Composition:</strong> utility types compose — <code className="text-blue-300">Partial&lt;Pick&lt;User, "name" | "email"&gt;&gt;</code> gives you optional name and email only.</li>
          </ul>
        </div>

        {/* Key point */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-blue-400 font-semibold">Key point: </span>
          <span className="text-slate-300">
            Utility types transform existing types. Instead of rewriting types, compose them.
            Use <code className="text-blue-300">Partial&lt;User&gt;</code> for update payloads,{" "}
            <code className="text-blue-300">Pick&lt;User, "id" | "name"&gt;</code> for API responses — DRY types mean
            a change to the base type automatically propagates everywhere it's used.
          </span>
        </div>
      </div>
    </div>
  );
}
