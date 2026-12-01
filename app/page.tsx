import Link from "next/link";

const concepts = [
  // Core Types
  { id: "01-basic-types", title: "Basic Types", tag: "Core", emoji: "🔤", desc: "string, number, boolean, null, undefined, any, unknown, never, void" },
  { id: "02-interfaces", title: "Interfaces", tag: "Core", emoji: "📋", desc: "interface syntax, optional/readonly, extending, implements" },
  { id: "03-type-aliases", title: "Type Aliases", tag: "Core", emoji: "🏷️", desc: "type keyword, objects, unions, intersections, vs interface" },
  { id: "04-union-intersection", title: "Union & Intersection", tag: "Core", emoji: "⊕", desc: "A | B, A & B, narrowing, combining types" },
  { id: "05-generics", title: "Generics", tag: "Core", emoji: "🧬", desc: "Generic functions, classes, constraints, defaults" },
  { id: "06-utility-types", title: "Utility Types", tag: "Core", emoji: "🛠️", desc: "Partial, Required, Pick, Omit, Record, Exclude, Extract, ReturnType" },
  // Type System
  { id: "07-type-guards", title: "Type Guards", tag: "TypeSystem", emoji: "🛡️", desc: "typeof, instanceof, in, is, discriminated unions narrowing" },
  { id: "08-enums", title: "Enums", tag: "TypeSystem", emoji: "📌", desc: "Numeric, string enums, const enum, enum pitfalls" },
  { id: "09-tuples", title: "Tuples", tag: "TypeSystem", emoji: "📦", desc: "Fixed-length arrays, labeled tuples, rest in tuples" },
  { id: "10-readonly-const", title: "Readonly & Const", tag: "TypeSystem", emoji: "🔒", desc: "readonly, as const, Readonly<T>, ReadonlyArray" },
  { id: "11-mapped-types", title: "Mapped Types", tag: "TypeSystem", emoji: "🗺️", desc: "{ [K in keyof T]: ... }, Readonly, Partial, Record internals" },
  { id: "12-conditional-types", title: "Conditional Types", tag: "TypeSystem", emoji: "❓", desc: "T extends U ? X : Y, distributive conditional, NonNullable" },
  // Advanced
  { id: "13-infer", title: "infer Keyword", tag: "Advanced", emoji: "🔍", desc: "infer in conditional types, ReturnType, Parameters, UnpackPromise" },
  { id: "14-decorators", title: "Decorators", tag: "Advanced", emoji: "🎨", desc: "Class, method, property decorators, experimentalDecorators" },
  { id: "15-namespaces-modules", title: "Namespaces & Modules", tag: "Advanced", emoji: "📁", desc: "namespace, module augmentation, ambient declarations" },
  { id: "16-declaration-merging", title: "Declaration Merging", tag: "Advanced", emoji: "🔀", desc: "Interface merging, module augmentation, global augmentation" },
  { id: "17-discriminated-unions", title: "Discriminated Unions", tag: "Advanced", emoji: "🎯", desc: "Literal type tags, exhaustive checks, switch narrowing" },
  { id: "18-template-literal-types", title: "Template Literal Types", tag: "Advanced", emoji: "💬", desc: "Uppercase, Lowercase, Capitalize, string pattern types" },
  // Patterns
  { id: "19-satisfies", title: "satisfies Operator", tag: "Patterns", emoji: "✅", desc: "satisfies vs as, type-safe widening, autocomplete preservation" },
  { id: "20-typeof-keyof", title: "typeof & keyof", tag: "Patterns", emoji: "🔑", desc: "typeof for types, keyof for property keys, indexed access T[K]" },
  { id: "21-index-signatures", title: "Index Signatures", tag: "Patterns", emoji: "📇", desc: "[key: string]: T, Record<K,V>, dynamic object shapes" },
  { id: "22-function-overloads", title: "Function Overloads", tag: "Patterns", emoji: "🔄", desc: "Multiple call signatures, implementation signature, overload order" },
  { id: "23-classes-access", title: "Classes & Access Modifiers", tag: "Patterns", emoji: "🏛️", desc: "public, private, protected, #private, abstract, override" },
  { id: "24-strict-mode", title: "Strict Mode", tag: "Patterns", emoji: "⚡", desc: "strictNullChecks, noImplicitAny, strictFunctionTypes, tsconfig" },
];

const tagColor: Record<string, string> = {
  Core: "bg-blue-900 text-blue-300",
  TypeSystem: "bg-purple-900 text-purple-300",
  Advanced: "bg-orange-900 text-orange-300",
  Patterns: "bg-green-900 text-green-300",
};

export default function Home() {
  return (
    <div>
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-white mb-2">𝚃𝚂 TypeScript Concepts</h1>
        <p className="text-slate-400 text-lg">24 essential TypeScript concepts with live demos — built for interview prep.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {Object.entries(tagColor).map(([tag, cls]) => (
            <span key={tag} className={`text-xs px-2 py-1 rounded-full font-semibold ${cls}`}>{tag}</span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {concepts.map((c, i) => (
          <Link key={c.id} href={`/${c.id}`}
            className="group block p-5 rounded-xl border border-slate-700 bg-slate-800 hover:border-blue-500 transition-all">
            <div className="flex items-start gap-3">
              <span className="text-2xl">{c.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-slate-400 text-xs font-mono">#{String(i + 1).padStart(2, "0")}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${tagColor[c.tag]}`}>{c.tag}</span>
                </div>
                <div className="font-bold text-white group-hover:text-blue-400 transition-colors">{c.title}</div>
                <div className="text-slate-400 text-sm mt-0.5">{c.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 text-center text-slate-600 text-sm">
        Built with Next.js · App Router · TypeScript · Tailwind CSS
      </div>
    </div>
  );
}
