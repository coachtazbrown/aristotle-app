"use client";

import React, { useState } from "react";
import {
  Briefcase, Wrench, TrendingUp, Calculator, Crosshair,
  MessageSquareText, Target, ArrowRight,
  Send, Loader2, RefreshCw, ShieldCheck, CheckCircle2,
  Search, Download, Rocket, Activity, Layers,
} from "lucide-react";

/* ----------------------------------------------------------------------
   THE ARISTOTLE OPERATOR'S CONSOLE
   The business behind the machine. Win clients. Price the work.
   Run the numbers. Build to an exit. Matched set to the system build.
---------------------------------------------------------------------- */

const C = {
  navy: "#0B1E3B",
  navy2: "#0E2A50",
  panel: "#102E57",
  line: "rgba(150,185,230,0.18)",
  copper: "#C68B59",
  copperDk: "#9C6B3F",
  ice: "#E8EEF7",
  mut: "#9DB2CF",
  cream: "#F4EFE1",
  inkOnCream: "#1E2A3A",
  green: "#73C96B",
  blue: "#5BA3D0",
};

const MODEL = "claude-sonnet-4-6";

async function ask(messages, json = false) {
  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 1000, messages }),
  });
  if (!res.ok) throw new Error("Signal lost (" + res.status + "). Try again.");
  const data = await res.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
  if (!json) return text;
  const clean = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  return JSON.parse(clean);
}

/* ------------------------------- helpers ------------------------------ */

const num = (s) => parseFloat(String(s).replace(/[^0-9.]/g, "")) || 0;
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const usd2 = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const NAV = [
  { id: "overview", name: "The Business", icon: Briefcase },
  { id: "pricing", name: "Pricing Builder", icon: Calculator },
  { id: "leads", name: "Lead Economics", icon: TrendingUp },
  { id: "acquire", name: "Acquisition SOP", icon: Crosshair },
  { id: "pitch", name: "The Pitch", icon: MessageSquareText },
  { id: "exit", name: "Exit Math", icon: Rocket },
];

const INDUSTRIES = [
  "Med Spa", "HVAC Company", "Gym", "Dental Practice",
  "Chiropractic Clinic", "Roofing Company", "Real Estate Brokerage", "Insurance Agency",
];

/* ------------------------------- atoms ------------------------------- */

function Screws({ pad = 10 }) {
  const dot = { width: 6, height: 6, borderRadius: 9, background: C.copperDk, position: "absolute", boxShadow: "inset 0 1px 1px rgba(0,0,0,.5)" };
  return (
    <>
      <span style={{ ...dot, top: pad, left: pad }} />
      <span style={{ ...dot, top: pad, right: pad }} />
      <span style={{ ...dot, bottom: pad, left: pad }} />
      <span style={{ ...dot, bottom: pad, right: pad }} />
    </>
  );
}

function Panel({ children, style, screws = true, className = "" }) {
  return (
    <div
      className={"relative rounded-lg " + className}
      style={{
        background: C.panel,
        border: "1px solid " + C.line,
        boxShadow: "0 1px 0 rgba(255,255,255,.04) inset, 0 14px 30px rgba(0,0,0,.35)",
        ...style,
      }}
    >
      {screws && <Screws />}
      {children}
    </div>
  );
}

function Eyebrow({ children, color = C.copper }) {
  return (
    <div className="font-mono uppercase text-xs" style={{ letterSpacing: 2, color }}>
      {children}
    </div>
  );
}

function Btn({ children, onClick, disabled, tone = "copper", className = "" }) {
  const bg = tone === "copper" ? C.copper : "transparent";
  const col = tone === "copper" ? C.navy : C.ice;
  const bd = tone === "copper" ? C.copper : C.line;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={"font-mono uppercase text-xs px-4 py-2 rounded-md inline-flex items-center gap-2 transition " + className}
      style={{
        background: disabled ? "rgba(198,139,89,.25)" : bg,
        color: disabled ? C.mut : col,
        border: "1px solid " + (disabled ? C.line : bd),
        letterSpacing: 1.5,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function NumField({ label, value, onChange, prefix, suffix, hint }) {
  return (
    <div>
      <label className="font-mono uppercase text-xs block mb-1" style={{ color: C.mut, letterSpacing: 1 }}>{label}</label>
      <div className="flex items-center rounded-md overflow-hidden" style={{ background: C.navy2, border: "1px solid " + C.line }}>
        {prefix && <span className="px-2 text-sm" style={{ color: C.mut }}>{prefix}</span>}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode="decimal"
          className="bg-transparent px-2 py-2 text-sm outline-none w-full font-mono"
          style={{ color: C.ice }}
        />
        {suffix && <span className="px-2 text-sm" style={{ color: C.mut }}>{suffix}</span>}
      </div>
      {hint && <div className="text-xs mt-1" style={{ color: C.mut }}>{hint}</div>}
    </div>
  );
}

function Stat({ label, value, tone = "ice", big }) {
  const col = tone === "copper" ? C.copper : tone === "green" ? C.green : C.ice;
  return (
    <div className="rounded-md px-3 py-3" style={{ background: C.navy2, border: "1px solid " + C.line }}>
      <div className="font-mono uppercase text-xs" style={{ color: C.mut, letterSpacing: 1 }}>{label}</div>
      <div className="font-mono mt-1" style={{ color: col, fontSize: big ? 26 : 19, letterSpacing: .5 }}>{value}</div>
    </div>
  );
}

function Working({ label = "Computing" }) {
  return (
    <div className="inline-flex items-center gap-2 font-mono text-xs" style={{ color: C.copper, letterSpacing: 1 }}>
      <Loader2 size={14} className="animate-spin" /> {label}...
    </div>
  );
}

function ErrLine({ msg, onRetry }) {
  return (
    <div className="flex items-center justify-between rounded-md px-3 py-2 mt-3" style={{ background: "rgba(214,90,70,.12)", border: "1px solid rgba(214,90,70,.4)" }}>
      <span className="text-xs" style={{ color: "#E7A79B" }}>{msg}</span>
      <button onClick={onRetry} className="font-mono text-xs inline-flex items-center gap-1" style={{ color: C.copper }}>
        <RefreshCw size={12} /> RETRY
      </button>
    </div>
  );
}

function Note() {
  return (
    <Panel className="p-3 mt-4" screws={false}>
      <div className="flex items-center gap-2"><ShieldCheck size={14} style={{ color: C.green }} /><span className="font-mono text-xs" style={{ color: C.ice, letterSpacing: .5 }}>Human in the loop</span></div>
      <div className="text-xs mt-1" style={{ color: C.mut }}>These are decision tools, not promises. Numbers are starting points you set and defend. Disclose the AI, get consent, and let a person sign off before anything ships.</div>
    </Panel>
  );
}

/* ------------------------------ overview ------------------------------ */

function Overview({ go }) {
  const jobs = [
    { icon: Crosshair, t: "Win the client", d: "Find local owners already spending on marketing. Show them the leak. Sell the system, not a tool.", to: "acquire" },
    { icon: Wrench, t: "Run the machine", d: "Deploy the six employees. Seal the leaks first. Turn ads on last. Charge a retainer for the infrastructure.", to: "pricing" },
    { icon: TrendingUp, t: "Build to an exit", d: "Stack recurring revenue. Hold the contracts. Roll up three or four agencies and sell the asset at a higher multiple.", to: "exit" },
  ];
  return (
    <div>
      <Panel className="p-5">
        <Eyebrow>The operator role</Eyebrow>
        <h2 className="font-mono mt-1" style={{ fontSize: 22, color: C.ice }}>You are the AI Whisperer</h2>
        <p className="text-sm mt-2" style={{ color: C.mut, maxWidth: 640 }}>
          You do not sell software. You translate technology into money the owner can see. The product is an
          ironclad system. The business is recurring revenue you can sell later. This console runs the three jobs.
        </p>
      </Panel>

      <div className="grid md:grid-cols-3 gap-4 mt-4">
        {jobs.map((j, i) => {
          const Icon = j.icon;
          return (
            <Panel key={i} className="p-4">
              <div className="flex items-center gap-2"><Icon size={18} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.mut }}>STEP {i + 1}</span></div>
              <div className="font-mono mt-2" style={{ color: C.ice, fontSize: 16 }}>{j.t}</div>
              <div className="text-sm mt-1" style={{ color: C.mut }}>{j.d}</div>
              <button onClick={() => go(j.to)} className="font-mono text-xs mt-3 inline-flex items-center gap-1" style={{ color: C.copper }}>
                OPEN <ArrowRight size={12} />
              </button>
            </Panel>
          );
        })}
      </div>

      <Panel className="p-4 mt-4" screws={false}>
        <div className="grid sm:grid-cols-3 gap-3">
          <Stat label="Standard exit" value="4x profit" tone="copper" />
          <Stat label="Roll-up exit" value="8x to 15x" tone="green" />
          <Stat label="Ads fire" value="Last, not first" />
        </div>
      </Panel>

      <div className="text-center font-mono text-xs mt-6" style={{ color: C.mut, letterSpacing: 1 }}>
        MASTER THE BLUEPRINT. LEARN THE SALES. BUILD THE ASSET.
      </div>
    </div>
  );
}

/* ------------------------------ pricing ------------------------------- */

const TIERS = [
  { id: "starter", name: "Starter", count: 3, blurb: "Three employees. Plug the worst leaks fast.", setup: "1500", retainer: "1250" },
  { id: "core", name: "Core Machine", count: 5, blurb: "Five employees. The bucket holds water.", setup: "2500", retainer: "2000" },
  { id: "full", name: "Full Machine", count: 6, blurb: "All six. Leaks sealed, then ads flood it.", setup: "3500", retainer: "3000" },
];

function Pricing() {
  const [tier, setTier] = useState("core");
  const t = TIERS.find((x) => x.id === tier);
  const [setup, setSetup] = useState(t.setup);
  const [retainer, setRetainer] = useState(t.retainer);
  const [goal, setGoal] = useState("30000");

  const pick = (id) => {
    const nt = TIERS.find((x) => x.id === id);
    setTier(id);
    setSetup(nt.setup);
    setRetainer(nt.retainer);
  };

  const r = num(retainer);
  const s = num(setup);
  const acv = s + r * 12;
  const g = num(goal);
  const clients = r > 0 ? Math.ceil(g / r) : 0;
  const annualRecurring = clients * r * 12;

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-3">
        {TIERS.map((x) => {
          const on = x.id === tier;
          return (
            <button key={x.id} onClick={() => pick(x.id)} className="text-left">
              <div className="rounded-lg p-4 h-full" style={{ background: on ? C.navy2 : C.panel, border: "1px solid " + (on ? C.copper : C.line) }}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs" style={{ color: on ? C.copper : C.mut, letterSpacing: 1 }}>{x.name.toUpperCase()}</span>
                  {on && <CheckCircle2 size={15} style={{ color: C.copper }} />}
                </div>
                <div className="font-mono mt-2" style={{ color: C.ice, fontSize: 20 }}>{x.count} employees</div>
                <div className="text-xs mt-1" style={{ color: C.mut }}>{x.blurb}</div>
              </div>
            </button>
          );
        })}
      </div>

      <Panel className="p-4 mt-4">
        <Eyebrow>Set your numbers</Eyebrow>
        <div className="grid sm:grid-cols-3 gap-3 mt-3">
          <NumField label="Setup fee" value={setup} onChange={setSetup} prefix="$" />
          <NumField label="Monthly retainer" value={retainer} onChange={setRetainer} prefix="$" />
          <NumField label="Monthly revenue goal" value={goal} onChange={setGoal} prefix="$" />
        </div>
      </Panel>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        <Stat label="Recurring per client" value={usd(r) + "/mo"} />
        <Stat label="First year per client" value={usd(acv)} tone="copper" big />
        <Stat label="Clients to hit goal" value={String(clients)} />
        <Stat label="That goal as annual" value={usd(annualRecurring)} tone="green" />
      </div>

      <div className="text-xs mt-3" style={{ color: C.mut }}>
        Defaults are common starting ranges for this market, not fixed prices. You set the number and you defend it with the leak you sealed.
      </div>
      <Note />
    </div>
  );
}

/* ---------------------------- lead economics -------------------------- */

const CPL = [
  { name: "Insurance Agency", cpl: "1.66" },
  { name: "Real Estate Brokerage", cpl: "3.69" },
  { name: "Med Spa", cpl: "7.90" },
  { name: "Set your own", cpl: "5.00" },
];

function Leads() {
  const [ind, setInd] = useState("Med Spa");
  const found = CPL.find((x) => x.name === ind) || CPL[3];
  const [cpl, setCpl] = useState(found.cpl);
  const [spend, setSpend] = useState("1000");
  const [close, setClose] = useState("10");
  const [val, setVal] = useState("1200");

  const choose = (name) => {
    setInd(name);
    const f = CPL.find((x) => x.name === name);
    if (f && name !== "Set your own") setCpl(f.cpl);
  };

  const cplN = num(cpl);
  const leads = cplN > 0 ? num(spend) / cplN : 0;
  const newClients = leads * (num(close) / 100);
  const revenue = newClients * num(val);
  const known = ind !== "Set your own";

  return (
    <div>
      <Panel className="p-4">
        <Eyebrow>Industry</Eyebrow>
        <div className="flex flex-wrap gap-2 mt-3">
          {CPL.map((x) => {
            const on = x.name === ind;
            return (
              <button key={x.name} onClick={() => choose(x.name)} className="font-mono text-xs px-3 py-2 rounded-md"
                style={{ background: on ? C.copper : C.navy2, color: on ? C.navy : C.ice, border: "1px solid " + (on ? C.copper : C.line), letterSpacing: .5 }}>
                {x.name}
              </button>
            );
          })}
        </div>
        {known && (
          <div className="text-xs mt-3" style={{ color: C.mut }}>
            Cost per lead of {usd2(num(found.cpl))} for this industry comes from the blueprint. Override it any time you have real data.
          </div>
        )}
        <div className="grid sm:grid-cols-4 gap-3 mt-3">
          <NumField label="Cost per lead" value={cpl} onChange={(v) => { setCpl(v); setInd("Set your own"); }} prefix="$" />
          <NumField label="Monthly ad spend" value={spend} onChange={setSpend} prefix="$" />
          <NumField label="Lead to client" value={close} onChange={setClose} suffix="%" />
          <NumField label="Value of a client" value={val} onChange={setVal} prefix="$" />
        </div>
      </Panel>

      <div className="grid sm:grid-cols-3 gap-3 mt-4">
        <Stat label="Leads per month" value={Math.round(leads).toLocaleString("en-US")} />
        <Stat label="New clients" value={newClients.toFixed(1)} tone="copper" big />
        <Stat label="Revenue you create" value={usd(revenue)} tone="green" big />
      </div>

      <Panel className="p-4 mt-4" screws={false}>
        <div className="flex items-center gap-2"><Target size={15} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.ice, letterSpacing: .5 }}>The story you sell</span></div>
        <p className="text-sm mt-2" style={{ color: C.mut }}>
          The owner spends {usd(num(spend))} a month and the machine turns it into about {usd(revenue)} in new business.
          That gap is your retainer, justified. Cheap leads only matter once the bucket already holds water.
        </p>
      </Panel>
      <Note />
    </div>
  );
}

/* --------------------------- acquisition SOP -------------------------- */

function Acquire() {
  const steps = [
    { icon: Search, t: "Locate", d: "Search Google and LinkedIn for local owners in your eight target industries. You want businesses already spending on marketing, not the ones who need convincing that marketing exists." },
    { icon: Download, t: "Extract", d: "Open the Facebook Ad Library and pull the ones already running ads. A live ad is proof they have a budget and a pain. These are buyers, not suspects." },
    { icon: Rocket, t: "Deploy", d: "Approach with the leak, not a demo. Offer the system, backed by a track record of real ad spend behind the play. Lead with the result, name the leak, then book the call." },
  ];
  const checks = [
    "Pick one industry for the week. Niche beats broad.",
    "Build a list of 25 owners already running ads.",
    "Open every conversation with their biggest visible leak.",
    "Sell the machine and the retainer, never a single bot.",
    "Book the call. Let the console numbers carry the pitch.",
  ];
  return (
    <div>
      <div className="grid md:grid-cols-3 gap-4">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <Panel key={i} className="p-4">
              <div className="flex items-center gap-2"><Icon size={18} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.mut, letterSpacing: 1 }}>0{i + 1}</span></div>
              <div className="font-mono mt-2" style={{ color: C.ice, fontSize: 18 }}>{s.t}</div>
              <div className="text-sm mt-1" style={{ color: C.mut }}>{s.d}</div>
            </Panel>
          );
        })}
      </div>

      <Panel className="p-4 mt-4">
        <Eyebrow>Weekly run sheet</Eyebrow>
        <div className="mt-3 space-y-2">
          {checks.map((c, i) => (
            <div key={i} className="flex items-start gap-2">
              <CheckCircle2 size={15} style={{ color: C.green, marginTop: 2 }} />
              <span className="text-sm" style={{ color: C.ice }}>{c}</span>
            </div>
          ))}
        </div>
      </Panel>
      <Note />
    </div>
  );
}

/* ------------------------------- pitch -------------------------------- */

function Pitch({ industry, bizName }) {
  const [leak, setLeak] = useState("");
  const [card, setCard] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const run = async () => {
    setBusy(true); setErr(""); setCard(null);
    const p = `You are an AI agency operator writing a short cold outreach pitch to a local business owner.
Business type: ${industry}${bizName ? ", named " + bizName : ""}.
${leak ? "Their most likely leak: " + leak : "Pick their most likely revenue leak from missed calls, dead leads, slow web replies, or no reviews."}
Voice: plain, confident, human, zero hype, no jargon, no buzzwords. Short sentences. Never use an em dash.
Frame the business as a leaky bucket and yourself as the person who seals the leaks, not a software vendor.
Return ONLY valid JSON, no markdown, with keys:
{"opener": one warm human line that names the leaky bucket in plain words,
"leak_question": one sharp diagnostic question that exposes their biggest leak,
"reframe": two sentences on why one tool fails and a connected system wins,
"proof": one short result oriented line with a believable number,
"soft_cta": one low pressure ask for a 15 minute call}`;
    try {
      const j = await ask([{ role: "user", content: p }], true);
      setCard(j);
    } catch (e) {
      setErr(e.message || "Could not draft the pitch.");
    } finally {
      setBusy(false);
    }
  };

  const Row = ({ label, text }) => (
    <div className="mb-3">
      <div className="font-mono uppercase text-xs mb-1" style={{ color: C.copperDk, letterSpacing: 1 }}>{label}</div>
      <div className="text-sm" style={{ color: C.inkOnCream }}>{text}</div>
    </div>
  );

  return (
    <div>
      <Panel className="p-4">
        <Eyebrow>Target</Eyebrow>
        <div className="text-sm mt-1" style={{ color: C.mut }}>
          Writing for a <span style={{ color: C.ice }}>{industry}</span>{bizName ? <span style={{ color: C.ice }}> named {bizName}</span> : null}. Change it in the header.
        </div>
        <div className="mt-3">
          <label className="font-mono uppercase text-xs block mb-1" style={{ color: C.mut, letterSpacing: 1 }}>Their biggest leak (optional)</label>
          <input value={leak} onChange={(e) => setLeak(e.target.value)} placeholder="e.g. they never answer the phone"
            className="rounded-md px-3 py-2 text-sm outline-none w-full" style={{ background: C.navy2, color: C.ice, border: "1px solid " + C.line }} />
        </div>
        <div className="mt-3">
          <Btn onClick={run} disabled={busy}>
            {busy ? <><Loader2 size={14} className="animate-spin" /> DRAFTING</> : <><Send size={14} /> WRITE THE PITCH</>}
          </Btn>
        </div>
        {busy && <div className="mt-3"><Working label="Drafting the open" /></div>}
        {err && <ErrLine msg={err} onRetry={run} />}
      </Panel>

      {card && (
        <div className="mt-4 rounded-lg p-5" style={{ background: C.cream, border: "1px solid " + C.copperDk }}>
          <div className="font-mono uppercase text-xs mb-3" style={{ color: C.copperDk, letterSpacing: 2 }}>Draft script. Make it yours.</div>
          <Row label="Opener" text={card.opener} />
          <Row label="Diagnostic question" text={card.leak_question} />
          <Row label="The reframe" text={card.reframe} />
          <Row label="Proof" text={card.proof} />
          <Row label="Soft ask" text={card.soft_cta} />
        </div>
      )}
      <Note />
    </div>
  );
}

/* ------------------------------- exit --------------------------------- */

function Exit() {
  const [profit, setProfit] = useState("300000");
  const [agencies, setAgencies] = useState("3");

  const p = num(profit);
  const solo = p * 4;
  const a = Math.max(1, Math.round(num(agencies)));
  const combined = p * a;
  const rollLow = combined * 8;
  const rollHigh = combined * 15;
  const lift = solo > 0 ? rollHigh / (p * 4) : 0;

  return (
    <div>
      <Panel className="p-4">
        <Eyebrow>Your numbers</Eyebrow>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <NumField label="Annual profit per agency" value={profit} onChange={setProfit} prefix="$" hint="Owner profit the buyer is really paying for." />
          <NumField label="Agencies in the roll-up" value={agencies} onChange={setAgencies} suffix="biz" hint="Three to four is the play." />
        </div>
      </Panel>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <Panel className="p-4">
          <div className="flex items-center gap-2"><Briefcase size={16} style={{ color: C.mut }} /><span className="font-mono text-xs" style={{ color: C.mut, letterSpacing: 1 }}>STANDARD OPERATOR</span></div>
          <div className="font-mono mt-2" style={{ color: C.ice, fontSize: 28 }}>{usd(solo)}</div>
          <div className="text-xs mt-1" style={{ color: C.mut }}>One agency at a 4x multiple. The blueprint anchors this near a five million dollar exit.</div>
        </Panel>
        <Panel className="p-4" style={{ borderColor: C.copper }}>
          <div className="flex items-center gap-2"><Layers size={16} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.copper, letterSpacing: 1 }}>PORTFOLIO ROLL-UP</span></div>
          <div className="font-mono mt-2" style={{ color: C.green, fontSize: 28 }}>{usd(rollLow)} to {usd(rollHigh)}</div>
          <div className="text-xs mt-1" style={{ color: C.mut }}>{a} agencies combined, sold at an 8x to 15x multiple. Same cash flow, bigger asset.</div>
        </Panel>
      </div>

      <Panel className="p-4 mt-4" screws={false}>
        <div className="flex items-center gap-2"><TrendingUp size={15} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.ice, letterSpacing: .5 }}>The arbitrage</span></div>
        <p className="text-sm mt-2" style={{ color: C.mut }}>
          One agency sells at 4x. Bundle {a} of them and the multiple expands. The top of your roll-up range is about
          <span style={{ color: C.green }}> {lift ? lift.toFixed(1) : "0"}x</span> the value of selling a single shop alone.
          You are not just earning revenue. You are building something a larger buyer wants to own.
        </p>
      </Panel>
      <Note />
    </div>
  );
}

/* -------------------------------- app --------------------------------- */

export default function App() {
  const [industry, setIndustry] = useState("Med Spa");
  const [bizName, setBizName] = useState("");
  const [view, setView] = useState("overview");
  const item = NAV.find((n) => n.id === view);

  return (
    <div className="min-h-screen w-full" style={{ background: C.navy, color: C.ice,
      backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
      backgroundSize: "26px 26px" }}>
      <style>{`
        input::placeholder, textarea::placeholder{color:#6b7f9c}
      `}</style>

      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-5 mb-6" style={{ borderBottom: "1px solid " + C.line }}>
          <div>
            <Eyebrow>The business behind the machine</Eyebrow>
            <h1 className="font-mono mt-1" style={{ fontSize: 30, letterSpacing: 1, color: C.ice, lineHeight: 1.05 }}>
              THE OPERATOR'S CONSOLE
            </h1>
            <div className="text-sm mt-1" style={{ color: C.mut }}>Win the client. Price the work. Run the numbers. Build the asset.</div>
          </div>
          <div className="flex gap-2 items-end">
            <div>
              <span className="font-mono uppercase text-xs block mb-1" style={{ color: C.mut, letterSpacing: 1 }}>Business type</span>
              <select value={industry} onChange={(e) => setIndustry(e.target.value)}
                className="rounded-md px-3 py-2 text-sm outline-none font-mono"
                style={{ background: C.panel, color: C.ice, border: "1px solid " + C.line }}>
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <span className="font-mono uppercase text-xs block mb-1" style={{ color: C.mut, letterSpacing: 1 }}>Name (optional)</span>
              <input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="e.g. Glow Lab"
                className="rounded-md px-3 py-2 text-sm outline-none"
                style={{ background: C.panel, color: C.ice, border: "1px solid " + C.line, width: 150 }} />
            </div>
          </div>
        </div>

        {/* nav rail + content */}
        <div className="grid lg:grid-cols-5 gap-6">
          <nav className="lg:col-span-1">
            {NAV.map((n) => {
              const active = view === n.id;
              const Icon = n.icon;
              return (
                <button key={n.id} onClick={() => setView(n.id)} className="w-full text-left mb-1">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md"
                    style={{ background: active ? C.copper : "transparent", border: "1px solid " + (active ? C.copper : "transparent") }}>
                    <Icon size={15} style={{ color: active ? C.navy : C.mut }} />
                    <span className="text-xs flex-1 font-mono" style={{ color: active ? C.navy : C.mut, letterSpacing: .5 }}>{n.name}</span>
                  </div>
                </button>
              );
            })}
            <Panel className="p-3 mt-4" screws={false}>
              <div className="flex items-center gap-2"><Activity size={14} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.ice, letterSpacing: .5 }}>Matched set</span></div>
              <div className="text-xs mt-1" style={{ color: C.mut }}>This console runs the agency. The system build runs the product you sell into the client.</div>
            </Panel>
          </nav>

          <main className="lg:col-span-4">
            {view !== "overview" && item && (
              <div className="mb-4">
                <Eyebrow>{item.name}</Eyebrow>
                <h2 className="font-mono mt-1" style={{ fontSize: 22, color: C.ice, letterSpacing: .5 }}>{item.name}</h2>
              </div>
            )}

            {view === "overview" && <Overview go={setView} />}
            {view === "pricing" && <Pricing />}
            {view === "leads" && <Leads />}
            {view === "acquire" && <Acquire />}
            {view === "pitch" && <Pitch industry={industry} bizName={bizName} />}
            {view === "exit" && <Exit />}
          </main>
        </div>

        <div className="text-center font-mono text-xs mt-10 pt-5" style={{ color: C.mut, borderTop: "1px solid " + C.line, letterSpacing: 1 }}>
          MASTER THE BLUEPRINT. LEARN THE SALES. BUILD THE ASSET.
        </div>
      </div>
    </div>
  );
}
