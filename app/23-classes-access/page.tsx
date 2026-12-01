"use client";

import { useState } from "react";
import Link from "next/link";

// ── BankAccount for interactive demo ─────────────────────────────────────────
class BankAccount {
  readonly owner: string;
  #balance: number;           // JS private field — runtime enforced
  protected accountType: string;

  constructor(owner: string, initialBalance: number) {
    this.owner = owner;
    this.#balance = initialBalance;
    this.accountType = "checking";
  }

  deposit(amount: number): string {
    if (amount <= 0) return "Error: amount must be positive";
    this.#balance += amount;
    return `Deposited $${amount}. Balance: $${this.#balance}`;
  }

  withdraw(amount: number): string {
    if (amount <= 0) return "Error: amount must be positive";
    if (amount > this.#balance) return `Error: insufficient funds (balance: $${this.#balance})`;
    this.#balance -= amount;
    return `Withdrew $${amount}. Balance: $${this.#balance}`;
  }

  getBalance(): number {
    return this.#balance;
  }

  getSummary(): string {
    return `${this.owner}'s ${this.accountType} account — Balance: $${this.#balance}`;
  }
}

class SavingsAccount extends BankAccount {
  private interestRate: number;

  constructor(owner: string, initialBalance: number, rate: number) {
    super(owner, initialBalance);
    this.accountType = "savings"; // ✅ protected — accessible in subclass
    this.interestRate = rate;
  }

  applyInterest(): string {
    const interest = Math.floor(this.getBalance() * this.interestRate);
    return this.deposit(interest) + ` (interest at ${this.interestRate * 100}%)`;
  }

  // Can't do: this.#balance — private field not accessible in subclass ✅
}

// ── Abstract class ────────────────────────────────────────────────────────────
abstract class Shape {
  abstract area(): number;
  abstract perimeter(): number;

  describe(): string {
    return `Area: ${this.area().toFixed(2)}, Perimeter: ${this.perimeter().toFixed(2)}`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) { super(); }
  override area(): number { return Math.PI * this.radius ** 2; }
  override perimeter(): number { return 2 * Math.PI * this.radius; }
}

class Rectangle extends Shape {
  constructor(private width: number, private height: number) { super(); }
  override area(): number { return this.width * this.height; }
  override perimeter(): number { return 2 * (this.width + this.height); }
}

type TransactionType = "deposit" | "withdraw" | "interest";

interface Transaction {
  type: TransactionType;
  amount: number;
  result: string;
}

export default function ClassesAccessPage() {
  const [account] = useState(() => new BankAccount("Alice", 1000));
  const [savings] = useState(() => new SavingsAccount("Bob", 500, 0.05));
  const [balance, setBalance] = useState(1000);
  const [savingsBalance, setSavingsBalance] = useState(500);
  const [amount, setAmount] = useState("100");
  const [log, setLog] = useState<Transaction[]>([]);
  const [selectedShape, setSelectedShape] = useState<"circle" | "rect">("circle");
  const [radius, setRadius] = useState("5");
  const [width, setWidth] = useState("4");
  const [height, setHeight] = useState("6");

  function doTransaction(type: TransactionType) {
    const n = Number(amount);
    let result = "";
    if (type === "deposit") {
      result = account.deposit(n);
      setBalance(account.getBalance());
    } else if (type === "withdraw") {
      result = account.withdraw(n);
      setBalance(account.getBalance());
    } else {
      result = savings.applyInterest();
      setSavingsBalance(savings.getBalance());
    }
    setLog((prev) => [{ type, amount: n, result }, ...prev].slice(0, 6));
  }

  function getShapeDesc(): string {
    if (selectedShape === "circle") {
      const r = Number(radius);
      if (isNaN(r) || r <= 0) return "Invalid radius";
      return new Circle(r).describe();
    } else {
      const w = Number(width);
      const h = Number(height);
      if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return "Invalid dimensions";
      return new Rectangle(w, h).describe();
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-blue-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold text-white mt-4 mb-1">🏛️ Classes &amp; Access Modifiers</h1>
      <p className="text-slate-400 mb-8">
        TypeScript extends JavaScript classes with access modifiers (<code className="text-blue-300">public</code>,{" "}
        <code className="text-blue-300">private</code>, <code className="text-blue-300">protected</code>),
        abstract classes, <code className="text-blue-300">readonly</code> properties, and the <code className="text-blue-300">override</code> keyword.
      </p>

      {/* ── Demo 1: Access modifiers ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">1. Access Modifiers</h2>
        <p className="text-slate-400 text-sm mb-3">
          Three modifiers control visibility. All are erased at runtime (except <code className="text-blue-300">#private</code>).
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`class BankAccount {
  public owner: string;         // accessible everywhere (default)
  private tsBalance: number;    // TypeScript-only: class body only
  protected accountType: string;// class body + subclasses
  readonly id: string;          // can't be reassigned after construction
  #balance: number;             // JS private: truly runtime-enforced

  constructor(owner: string, balance: number) {
    this.owner = owner;
    this.tsBalance = balance;
    this.#balance = balance;
    this.accountType = "checking";
    this.id = Math.random().toString(36).slice(2);
  }
}

const acc = new BankAccount("Alice", 1000);
acc.owner           // ✅ public
acc.tsBalance       // ❌ TS Error: private
acc.#balance        // ❌ Syntax Error: private field
acc.accountType     // ❌ TS Error: protected`}</pre>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-3 py-2 border border-slate-700">Modifier</th>
                <th className="text-left px-3 py-2 border border-slate-700">Class body</th>
                <th className="text-left px-3 py-2 border border-slate-700">Subclass</th>
                <th className="text-left px-3 py-2 border border-slate-700">Outside</th>
                <th className="text-left px-3 py-2 border border-slate-700">Runtime</th>
              </tr>
            </thead>
            <tbody>
              {[
                { mod: "public", cls: "✅", sub: "✅", out: "✅", rt: "visible" },
                { mod: "private", cls: "✅", sub: "❌", out: "❌", rt: "visible (TS only)" },
                { mod: "protected", cls: "✅", sub: "✅", out: "❌", rt: "visible (TS only)" },
                { mod: "#private", cls: "✅", sub: "❌", out: "❌", rt: "truly hidden ✅" },
                { mod: "readonly", cls: "read ✅", sub: "read ✅", out: "read ✅", rt: "mutable (TS only)" },
              ].map((row) => (
                <tr key={row.mod} className="border-b border-slate-700">
                  <td className="px-3 py-2 border border-slate-700 font-mono text-blue-300">{row.mod}</td>
                  <td className="px-3 py-2 border border-slate-700">{row.cls}</td>
                  <td className="px-3 py-2 border border-slate-700">{row.sub}</td>
                  <td className="px-3 py-2 border border-slate-700">{row.out}</td>
                  <td className="px-3 py-2 border border-slate-700 text-slate-400 text-xs">{row.rt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Demo 2: #private vs private ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">2. <code className="text-blue-300">#private</code> vs <code className="text-blue-300">private</code> Keyword</h2>
        <p className="text-slate-400 text-sm mb-3">
          The <code className="text-blue-300">private</code> keyword is a TypeScript-only compile-time check.
          <code className="text-blue-300"> #private</code> fields are native JavaScript (ES2022) — truly inaccessible at runtime.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`class Counter {
  private tsCount = 0;  // TS-only: erased at runtime
  #jsCount = 0;         // JS native: truly private

  increment() {
    this.tsCount++;
    this.#jsCount++;
  }
}

const c = new Counter();
// At runtime (after TS compilation):
(c as any).tsCount       // 0 — accessible! TS private is not enforced
(c as any)["#jsCount"]   // undefined — truly inaccessible ✅

// In class hierarchies:
class Sub extends Counter {
  show() {
    // this.tsCount  // ❌ TS Error
    // this.#jsCount // ❌ Syntax Error (not in scope)
  }
}`}</pre>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm space-y-1">
          <div><span className="text-slate-400">private: </span><span className="text-blue-400">TypeScript compile-time only. Accessible via <code className="text-blue-300">(obj as any).field</code> at runtime.</span></div>
          <div><span className="text-slate-400">#private: </span><span className="text-blue-400">JavaScript-native. Truly inaccessible outside the class — even with any cast or Reflect.</span></div>
          <div><span className="text-slate-400">Recommendation: </span><span className="text-blue-400">Use <code className="text-blue-300">#private</code> for truly sensitive state, <code className="text-blue-300">private</code> for most class internals.</span></div>
        </div>
      </section>

      {/* ── Demo 3: Abstract class ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">3. <code className="text-blue-300">abstract</code> Class &amp; <code className="text-blue-300">override</code></h2>
        <p className="text-slate-400 text-sm mb-3">
          Abstract classes cannot be instantiated directly. They define a contract — subclasses must implement all
          abstract methods. Use <code className="text-blue-300">override</code> to safely mark overridden methods.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto border border-slate-700 mb-3">{`abstract class Shape {
  abstract area(): number;
  abstract perimeter(): number;

  // Concrete method — usable by all subclasses
  describe(): string {
    return \`Area: \${this.area().toFixed(2)}, Perimeter: \${this.perimeter().toFixed(2)}\`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) { super(); }
  override area(): number { return Math.PI * this.radius ** 2; }
  override perimeter(): number { return 2 * Math.PI * this.radius; }
}

class Rectangle extends Shape {
  constructor(private width: number, private height: number) { super(); }
  override area(): number { return this.width * this.height; }
  override perimeter(): number { return 2 * (this.width + this.height); }
}

new Shape()      // ❌ Error: Cannot create an instance of an abstract class
new Circle(5)    // ✅`}</pre>
        <div className="flex gap-2 mb-3">
          <button onClick={() => setSelectedShape("circle")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${selectedShape === "circle" ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
            Circle
          </button>
          <button onClick={() => setSelectedShape("rect")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${selectedShape === "rect" ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>
            Rectangle
          </button>
        </div>
        {selectedShape === "circle" ? (
          <div className="flex gap-2 mb-3">
            <input value={radius} onChange={(e) => setRadius(e.target.value)}
              placeholder="Radius" className="w-32 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono" />
          </div>
        ) : (
          <div className="flex gap-2 mb-3">
            <input value={width} onChange={(e) => setWidth(e.target.value)}
              placeholder="Width" className="w-28 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono" />
            <input value={height} onChange={(e) => setHeight(e.target.value)}
              placeholder="Height" className="w-28 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono" />
          </div>
        )}
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 text-sm">
          <span className="text-slate-400">shape.describe() → </span>
          <span className="text-blue-400 font-mono">{getShapeDesc()}</span>
        </div>
      </section>

      {/* ── Interactive: BankAccount ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-2">4. Interactive: BankAccount with <code className="text-blue-300">#private</code> Balance</h2>
        <p className="text-slate-400 text-sm mb-3">
          The balance is a <code className="text-blue-300">#private</code> field — only accessible via
          <code className="text-blue-300"> deposit()</code>, <code className="text-blue-300">withdraw()</code>,
          and <code className="text-blue-300">getBalance()</code>.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
            <div className="text-sm text-slate-400 mb-1">Alice's Checking Account</div>
            <div className="text-2xl font-bold text-blue-400">${balance}</div>
            <div className="text-xs text-slate-500 mt-1">#balance (JS private field)</div>
          </div>
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
            <div className="text-sm text-slate-400 mb-1">Bob's Savings Account (5% interest)</div>
            <div className="text-2xl font-bold text-blue-400">${savingsBalance}</div>
            <div className="text-xs text-slate-500 mt-1">protected accountType: "savings"</div>
          </div>
        </div>
        <div className="flex gap-2 mb-3 flex-wrap">
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount"
            className="w-28 bg-slate-700 text-white px-3 py-2 rounded-lg text-sm border border-slate-600 focus:outline-none focus:border-blue-500 font-mono"
          />
          <button onClick={() => doTransaction("deposit")}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            Deposit (Alice)
          </button>
          <button onClick={() => doTransaction("withdraw")}
            className="bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            Withdraw (Alice)
          </button>
          <button onClick={() => doTransaction("interest")}
            className="bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            Apply Interest (Bob)
          </button>
        </div>
        {log.length > 0 && (
          <ul className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
            {log.map((t, i) => (
              <li key={i} className="px-4 py-2 border-b border-slate-700 last:border-0 text-xs font-mono">
                <span className="text-blue-400">[{t.type}]</span>{" "}
                <span className="text-slate-300">{t.result}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-3">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">private vs #private:</strong> <code>private</code> is erased at compile time — it can be bypassed with <code>as any</code>. <code>#private</code> is enforced at runtime by the JavaScript engine.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">abstract forces implementation:</strong> If a subclass doesn't implement all abstract methods, TypeScript throws a compile error. It's a contract, not optional.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">override keyword:</strong> Added in TS 4.3. With <code>noImplicitOverride</code>, you must mark every overriding method with <code>override</code> — prevents silent bugs when a base method is renamed.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">readonly on class props:</strong> Can only be assigned in the constructor. Useful for IDs and immutable config set at construction time.</span></li>
          <li className="flex gap-2"><span className="text-blue-400 mt-0.5">•</span><span><strong className="text-slate-200">Parameter shorthand:</strong> <code>constructor(private x: number)</code> declares and assigns a private property in one go — a very common TypeScript idiom.</span></li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-blue-400 font-semibold">Key point:</span>{" "}
        <code className="text-blue-300">private</code> is TypeScript-only (erased at runtime).{" "}
        <code className="text-blue-300">#private</code> is JavaScript-native and enforced at runtime.{" "}
        <code className="text-blue-300">abstract</code> forces subclasses to implement methods. Use{" "}
        <code className="text-blue-300">override</code> to explicitly mark overridden methods and catch renames.
      </div>
    </div>
  );
}
