"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Database, Star, Globe, Phone, GraduationCap, Megaphone,
  Gauge, Plug, Lock, Send, Loader2, ArrowRight,
  CheckCircle2, ShieldCheck, AlertTriangle, RefreshCw, Activity,
  Sparkles, X,
} from "lucide-react";

/* ----------------------------------------------------------------------
   THE ARISTOTLE SYSTEM
   Six AI employees. One ironclad machine. Plug the leaks, then scale.
   Every employee below makes a live call to Claude and actually works.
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

const INDUSTRIES = [
  "Med Spa", "HVAC Company", "Gym", "Dental Practice",
  "Chiropractic Clinic", "Roofing Company", "Real Estate Brokerage", "Insurance Agency",
];

const EMP = [
  { id: "reactivate", n: 1, name: "Database Reactivator", icon: Database,
    role: "Wakes up dead leads over SMS for zero ad spend.",
    stat: "Owners follow up with new leads only 27% of the time." },
  { id: "reviews", n: 2, name: "Reviews & Referrals", icon: Star,
    role: "Turns happy customers into 5 star proof and free leads.",
    stat: "98% of buyers read reviews. Only 11% of staff ever ask." },
  { id: "nurture", n: 3, name: "Website Lead Nurturer", icon: Globe,
    role: "Texts web leads back in under 5 minutes and books them.",
    stat: "Replying in under 5 minutes lifts conversion by 400%." },
  { id: "reception", n: 4, name: "AI Receptionist", icon: Phone,
    role: "Answers the calls staff miss and books them on the spot.",
    stat: "62% of inbound calls to local businesses go unanswered." },
  { id: "trainer", n: 5, name: "Sales Trainer", icon: GraduationCap,
    role: "Role plays with staff and grades every call 1 to 10.",
    stat: "Real sales training lifts revenue by 50% or more." },
  { id: "ads", n: 6, name: "Paid Ads Amplifier", icon: Megaphone,
    role: "Fires only after the leaks are sealed, then floods the machine.",
    stat: "70% of owners run ads before fixing the leaks. That is why ads fail." },
];
const CORE_IDS = ["reactivate", "reviews", "nurture", "reception", "trainer"];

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

function Field({ label, value, onChange, placeholder }) {
  return (
    <label className="block mb-3">
      <span className="font-mono uppercase text-xs block mb-1" style={{ color: C.mut, letterSpacing: 1 }}>{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md px-3 py-2 text-sm outline-none"
        style={{ background: C.navy, color: C.ice, border: "1px solid " + C.line }}
      />
    </label>
  );
}

function LED({ on }) {
  return (
    <span
      className={on ? "led-on" : ""}
      style={{ width: 9, height: 9, borderRadius: 9, display: "inline-block",
        background: on ? C.green : C.copperDk,
        boxShadow: on ? "0 0 8px " + C.green : "none" }}
    />
  );
}

function Working({ label = "Transmitting" }) {
  return (
    <div className="flex items-center gap-2 font-mono text-xs py-2" style={{ color: C.copper }}>
      <Loader2 size={14} className="animate-spin" /> {label} ...
    </div>
  );
}

function ErrLine({ msg, onRetry }) {
  return (
    <div className="flex items-center gap-2 text-xs font-mono mt-2" style={{ color: "#E2A0A0" }}>
      <AlertTriangle size={14} /> {msg}
      {onRetry && (
        <button onClick={onRetry} className="underline inline-flex items-center gap-1" style={{ color: C.copper }}>
          <RefreshCw size={11} /> retry
        </button>
      )}
    </div>
  );
}

/* SMS bubble on a printed-paper surface */
function Bubble({ side, who, text }) {
  const mine = side === "biz";
  return (
    <div className="flex flex-col mb-2" style={{ alignItems: mine ? "flex-start" : "flex-end" }}>
      <span className="font-mono text-xs mb-1" style={{ color: "#7C8AA0", letterSpacing: .5 }}>{who}</span>
      <div className="px-3 py-2 rounded-2xl text-sm" style={{
        maxWidth: "82%",
        background: mine ? C.navy : "#DCD3BE",
        color: mine ? C.ice : C.inkOnCream,
        borderTopLeftRadius: mine ? 4 : 16,
        borderTopRightRadius: mine ? 16 : 4,
      }}>{text}</div>
    </div>
  );
}

function Paper({ children, title }) {
  return (
    <div className="rounded-lg p-4" style={{ background: C.cream, color: C.inkOnCream, border: "1px solid " + C.copperDk }}>
      {title && (
        <div className="font-mono uppercase text-xs mb-3 pb-2" style={{ color: C.copperDk, letterSpacing: 1.5, borderBottom: "1px dashed rgba(0,0,0,.18)" }}>{title}</div>
      )}
      {children}
    </div>
  );
}

/* shared chat shell for the conversational employees */
function Chat({ emp, ctx, online, markOnline, kickoffPrompt, youLabel, themLabel, placeholder, footerNote }) {
  const [msgs, setMsgs] = useState([]); // {role, content}
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [started, setStarted] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  async function start() {
    setBusy(true); setErr("");
    try {
      const first = [{ role: "user", content: kickoffPrompt }];
      const reply = await ask(first);
      setMsgs([{ role: "user", content: kickoffPrompt }, { role: "assistant", content: reply }]);
      setStarted(true);
      markOnline(emp.id);
    } catch (e) { setErr(e.message || "Connection failed."); }
    setBusy(false);
  }

  async function send() {
    const t = draft.trim();
    if (!t || busy) return;
    setDraft(""); setErr("");
    const next = [...msgs, { role: "user", content: t }];
    setMsgs(next); setBusy(true);
    try {
      const reply = await ask(next);
      setMsgs([...next, { role: "assistant", content: reply }]);
    } catch (e) { setErr(e.message || "Connection failed."); }
    setBusy(false);
  }

  // hide the very first user message (it is the hidden instruction kickoff)
  const visible = msgs.slice(1);

  return (
    <div>
      {!started ? (
        <Btn onClick={start} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Plug size={14} />}
          {busy ? "Connecting" : "Bring this employee online"}
        </Btn>
      ) : (
        <Paper>
          <div className="overflow-y-auto pr-1" style={{ maxHeight: 360 }}>
            {visible.map((m, i) => (
              <Bubble key={i} side={m.role === "assistant" ? "biz" : "you"}
                who={m.role === "assistant" ? themLabel : youLabel} text={m.content} />
            ))}
            {busy && <div className="font-mono text-xs py-1" style={{ color: "#7C8AA0" }}>... typing</div>}
            <div ref={endRef} />
          </div>
          <div className="flex gap-2 mt-3 pt-3" style={{ borderTop: "1px dashed rgba(0,0,0,.18)" }}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={placeholder}
              className="flex-1 rounded-md px-3 py-2 text-sm outline-none"
              style={{ background: "#fff", color: C.inkOnCream, border: "1px solid " + C.copperDk }}
            />
            <button onClick={send} disabled={busy} className="rounded-md px-3"
              style={{ background: C.copper, color: C.navy, opacity: busy ? .5 : 1 }}>
              <Send size={16} />
            </button>
          </div>
          {footerNote && <div className="font-mono text-xs mt-2" style={{ color: "#7C8AA0" }}>{footerNote}</div>}
        </Paper>
      )}
      {err && <ErrLine msg={err} onRetry={started ? send : start} />}
    </div>
  );
}

/* ------------------------------ employees ------------------------------ */

function Reactivate({ ctx, markOnline, emp }) {
  const [name, setName] = useState("");
  const [interest, setInterest] = useState("");
  const [when, setWhen] = useState("");
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function run() {
    setBusy(true); setErr(""); setOut(null);
    const p = `You are the Database Reactivation employee in The Aristotle System for a ${ctx.industry}${ctx.bizName ? " named " + ctx.bizName : ""}.
Write an SMS sequence that wakes up a cold, dusty lead who never booked.
Lead name: ${name || "there"}
They were interested in: ${interest || "your services"}
Last contact: ${when || "a while"} ago.
Sound like a real person texting, not a marketer. Short texts. The first one feels one to one, not blasted. Drive toward a booking. No em dashes. American English.
Return ONLY valid JSON, no markdown, no preamble:
{"sequence":[{"day":"Day 0","text":"..."},{"day":"Day 2","text":"..."},{"day":"Day 5","text":"..."},{"day":"Day 9","text":"..."}],"why":"one short sentence on why this works"}`;
    try {
      const j = await ask([{ role: "user", content: p }], true);
      setOut(j); markOnline(emp.id);
    } catch (e) { setErr("Could not build the sequence. " + (e.message || "")); }
    setBusy(false);
  }

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Panel className="p-5">
        <Eyebrow>Input: one dead lead</Eyebrow>
        <div className="mt-3">
          <Field label="Lead name" value={name} onChange={setName} placeholder="e.g. Marcus" />
          <Field label="What they wanted" value={interest} onChange={setInterest} placeholder={"e.g. a " + ctx.industry.toLowerCase() + " consult"} />
          <Field label="How long since contact" value={when} onChange={setWhen} placeholder="e.g. 8 months" />
          <Btn onClick={run} disabled={busy}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {busy ? "Working" : "Generate reactivation sequence"}
          </Btn>
          {err && <ErrLine msg={err} onRetry={run} />}
        </div>
      </Panel>
      <div>
        {!out && !busy && <Placeholder icon={Database} text="The SMS reactivation thread will print here, ready to send." />}
        {busy && <Panel className="p-5"><Working label="Re-engaging the lead" /></Panel>}
        {out && (
          <Paper title="SMS reactivation thread">
            {out.sequence?.map((s, i) => (
              <div key={i} className="mb-2">
                <div className="font-mono text-xs mb-1" style={{ color: C.copperDk }}>{s.day}</div>
                <Bubble side="biz" who={ctx.bizName || ctx.industry} text={s.text} />
              </div>
            ))}
            {out.why && <div className="text-xs mt-2 pt-2" style={{ borderTop: "1px dashed rgba(0,0,0,.18)", color: "#4A5566" }}><b>Why it works:</b> {out.why}</div>}
          </Paper>
        )}
      </div>
    </div>
  );
}

function Reviews({ ctx, markOnline, emp }) {
  const [name, setName] = useState("");
  const [svc, setSvc] = useState("");
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function run() {
    setBusy(true); setErr(""); setOut(null);
    const p = `You are the Reviews and Referrals employee in The Aristotle System for a ${ctx.industry}${ctx.bizName ? " named " + ctx.bizName : ""}.
A customer named ${name || "your client"} just finished ${svc || "their visit"} and was happy.
Write three short SMS messages. Human voice. No em dashes.
Return ONLY valid JSON, no markdown:
{"reviewRequest":"text asking for a Google review with an easy [review link]","replyToReview":"warm text to send right after they leave a 5 star review","referralAsk":"text that asks them to send a friend and offers a small genuine thank you"}`;
    try { const j = await ask([{ role: "user", content: p }], true); setOut(j); markOnline(emp.id); }
    catch (e) { setErr("Could not build the flow. " + (e.message || "")); }
    setBusy(false);
  }

  const steps = out ? [
    { t: "1. Ask for the review", k: "reviewRequest" },
    { t: "2. Reply when it lands", k: "replyToReview" },
    { t: "3. Ask for the referral", k: "referralAsk" },
  ] : [];

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Panel className="p-5">
        <Eyebrow>Input: one happy customer</Eyebrow>
        <div className="mt-3">
          <Field label="Customer name" value={name} onChange={setName} placeholder="e.g. Dana" />
          <Field label="What they got" value={svc} onChange={setSvc} placeholder={"e.g. a service at your " + ctx.industry.toLowerCase()} />
          <Btn onClick={run} disabled={busy}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {busy ? "Working" : "Build review and referral flow"}
          </Btn>
          {err && <ErrLine msg={err} onRetry={run} />}
          <div className="text-xs font-mono mt-4" style={{ color: C.mut }}>{emp.stat}</div>
        </div>
      </Panel>
      <div>
        {!out && !busy && <Placeholder icon={Star} text="A 3 step flow prints here: get the review, reply, then turn it into a referral." />}
        {busy && <Panel className="p-5"><Working label="Composing the flow" /></Panel>}
        {out && (
          <Paper title="Reviews and referrals flow">
            {steps.map((s, i) => (
              <div key={i} className="mb-3">
                <div className="font-mono text-xs mb-1" style={{ color: C.copperDk }}>{s.t}</div>
                <Bubble side="biz" who={ctx.bizName || ctx.industry} text={out[s.k]} />
              </div>
            ))}
          </Paper>
        )}
      </div>
    </div>
  );
}

function Nurture({ ctx, online, markOnline, emp }) {
  const [name, setName] = useState("");
  const [svc, setSvc] = useState("");
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);

  const kickoff = `You are the Website Lead Nurturing employee in The Aristotle System for a ${ctx.industry}${ctx.bizName ? " named " + ctx.bizName : ""}. You reply to web form leads by SMS within five minutes. You are warm, fast, human, and you drive toward a booked appointment. Keep every text short like a real text. Ask one question at a time. No em dashes.
A new web lead just came in.
Name: ${name || "Website visitor"}
Interested in: ${svc || "your services"}
Their message: "${msg || "Saw your site, want more info."}"
Send your first SMS now. Output only the SMS text.`;

  if (!ready) {
    return (
      <Panel className="p-5" style={{ maxWidth: 520 }}>
        <Eyebrow>Simulate a web form submission</Eyebrow>
        <div className="mt-3">
          <Field label="Lead name" value={name} onChange={setName} placeholder="e.g. Priya" />
          <Field label="Interested in" value={svc} onChange={setSvc} placeholder={"e.g. pricing for a " + ctx.industry.toLowerCase()} />
          <Field label="Their message" value={msg} onChange={setMsg} placeholder="e.g. Do you have any openings this week?" />
          <Btn onClick={() => setReady(true)}><ArrowRight size={14} /> Drop the lead into the machine</Btn>
        </div>
      </Panel>
    );
  }
  return (
    <div style={{ maxWidth: 620 }}>
      <Chat emp={emp} ctx={ctx} online={online} markOnline={markOnline}
        kickoffPrompt={kickoff} youLabel={(name || "Lead") + " (you)"} themLabel="Lead Nurturer"
        placeholder="Reply as the lead..." footerNote="You are the lead now. Watch it qualify you and push for a time." />
    </div>
  );
}

function Reception({ ctx, online, markOnline, emp }) {
  const kickoff = `You are the AI Receptionist in The Aristotle System answering the phone for a ${ctx.industry}${ctx.bizName ? " named " + ctx.bizName : ""}. The staff missed the call so you picked up within ten seconds. You are friendly, clear, and efficient. Greet, answer questions, book an appointment, then say you will text a confirmation. Speak naturally like a phone call with short turns. No em dashes.
The call just connected. Give your opening greeting now. Output only what you say on the call.`;
  return (
    <div style={{ maxWidth: 620 }}>
      <Chat emp={emp} ctx={ctx} online={online} markOnline={markOnline}
        kickoffPrompt={kickoff} youLabel="Caller (you)" themLabel="Receptionist"
        placeholder="Speak as the caller..." footerNote="The staff missed it. You are the caller. See how fast it books you." />
    </div>
  );
}

function Trainer({ ctx, online, markOnline, emp }) {
  const [msgs, setMsgs] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const [err, setErr] = useState("");
  const [card, setCard] = useState(null);
  const [grading, setGrading] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const kickoff = `You are a sales training partner in The Aristotle System for a ${ctx.industry}${ctx.bizName ? " named " + ctx.bizName : ""}. Play a realistic prospect for a staff member to practice on. Pick one common objection for this kind of business (price, timing, or trust) and hold it politely until they handle it well. Stay in character as the prospect, short realistic turns. No em dashes.
Start with a short, slightly guarded opening line as the prospect. Output only the prospect's words.`;

  async function start() {
    setBusy(true); setErr("");
    try {
      const first = [{ role: "user", content: kickoff }];
      const reply = await ask(first);
      setMsgs([{ role: "user", content: kickoff }, { role: "assistant", content: reply }]);
      setStarted(true); markOnline(emp.id);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  async function send() {
    const t = draft.trim(); if (!t || busy) return;
    setDraft(""); setErr("");
    const next = [...msgs, { role: "user", content: t }];
    setMsgs(next); setBusy(true);
    try { const reply = await ask(next); setMsgs([...next, { role: "assistant", content: reply }]); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  }
  async function grade() {
    setGrading(true); setErr(""); setCard(null);
    const transcript = msgs.slice(1).map((m) => (m.role === "user" ? "Staff: " : "Prospect: ") + m.content).join("\n");
    const p = `You are the Sales Trainer in The Aristotle System. Grade this practice sales call for a ${ctx.industry}. Staff lines are the trainee. Prospect lines are the practice partner.
Transcript:
${transcript}
Score each skill 1 to 10. Be fair but honest. No em dashes.
Return ONLY valid JSON, no markdown:
{"overall":7,"dimensions":[{"name":"Active Listening","score":7},{"name":"Objection Handling","score":6},{"name":"Closing","score":7},{"name":"Empathy","score":8},{"name":"Product Knowledge","score":7}],"wins":["..."],"fixes":["..."],"tip":"one specific coaching tip"}`;
    try { const j = await ask([{ role: "user", content: p }], true); setCard(j); }
    catch (e) { setErr("Could not grade the call. " + (e.message || "")); }
    setGrading(false);
  }

  const visible = msgs.slice(1);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div>
        <Eyebrow>Live role play</Eyebrow>
        <div className="mt-3">
          {!started ? (
            <Btn onClick={start} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Plug size={14} />}
              {busy ? "Connecting" : "Start a practice call"}
            </Btn>
          ) : (
            <Paper>
              <div className="overflow-y-auto pr-1" style={{ maxHeight: 320 }}>
                {visible.map((m, i) => (
                  <Bubble key={i} side={m.role === "assistant" ? "you" : "biz"}
                    who={m.role === "assistant" ? "Prospect" : "Staff (you)"} text={m.content} />
                ))}
                {busy && <div className="font-mono text-xs py-1" style={{ color: "#7C8AA0" }}>... thinking</div>}
                <div ref={endRef} />
              </div>
              <div className="flex gap-2 mt-3 pt-3" style={{ borderTop: "1px dashed rgba(0,0,0,.18)" }}>
                <input value={draft} onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder="Pitch and handle the objection..."
                  className="flex-1 rounded-md px-3 py-2 text-sm outline-none"
                  style={{ background: "#fff", color: C.inkOnCream, border: "1px solid " + C.copperDk }} />
                <button onClick={send} disabled={busy} className="rounded-md px-3" style={{ background: C.copper, color: C.navy, opacity: busy ? .5 : 1 }}><Send size={16} /></button>
              </div>
            </Paper>
          )}
          {started && (
            <div className="mt-3">
              <Btn tone="ghost" onClick={grade} disabled={grading || visible.length < 2}>
                {grading ? <Loader2 size={14} className="animate-spin" /> : <ClipboardCheck />}
                {grading ? "Grading" : "Grade this call"}
              </Btn>
            </div>
          )}
          {err && <ErrLine msg={err} onRetry={started ? send : start} />}
        </div>
      </div>
      <div>
        {!card && !grading && <Placeholder icon={GraduationCap} text="Run a few turns, then grade the call. A 1 to 10 scorecard prints here." />}
        {grading && <Panel className="p-5"><Working label="Reviewing the transcript" /></Panel>}
        {card && <Scorecard card={card} />}
      </div>
    </div>
  );
}

function ClipboardCheck() {
  return <CheckCircle2 size={14} />;
}

function Scorecard({ card }) {
  return (
    <Paper title={"Call scorecard"}>
      <div className="flex items-end gap-3 mb-4">
        <div className="font-mono" style={{ fontSize: 46, lineHeight: 1, color: C.copperDk }}>{card.overall}<span style={{ fontSize: 20, color: "#8a93a3" }}>/10</span></div>
        <div className="text-xs" style={{ color: "#4A5566" }}>overall</div>
      </div>
      {card.dimensions?.map((d, i) => (
        <div key={i} className="mb-2">
          <div className="flex justify-between text-xs font-mono mb-1" style={{ color: C.inkOnCream }}>
            <span>{d.name}</span><span style={{ color: C.copperDk }}>{d.score}/10</span>
          </div>
          <div style={{ height: 7, borderRadius: 6, background: "rgba(0,0,0,.1)" }}>
            <div style={{ height: 7, borderRadius: 6, width: (d.score * 10) + "%", background: C.copper }} />
          </div>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-3 mt-3 text-xs" style={{ color: "#3a4554" }}>
        <div>
          <div className="font-mono uppercase mb-1" style={{ color: C.green, letterSpacing: 1 }}>Wins</div>
          {(card.wins || []).map((w, i) => <div key={i} className="mb-1">+ {w}</div>)}
        </div>
        <div>
          <div className="font-mono uppercase mb-1" style={{ color: C.copperDk, letterSpacing: 1 }}>Fix next</div>
          {(card.fixes || []).map((w, i) => <div key={i} className="mb-1">- {w}</div>)}
        </div>
      </div>
      {card.tip && <div className="text-xs mt-3 pt-2" style={{ borderTop: "1px dashed rgba(0,0,0,.18)", color: "#3a4554" }}><b>Coaching tip:</b> {card.tip}</div>}
    </Paper>
  );
}

function PaidAds({ ctx, online, markOnline, emp, pluggedCount, go }) {
  const [offer, setOffer] = useState("");
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const unlocked = pluggedCount >= 5;

  async function run() {
    setBusy(true); setErr(""); setOut(null);
    const p = `You are the Paid Ads employee in The Aristotle System for a ${ctx.industry}${ctx.bizName ? " named " + ctx.bizName : ""}. The five lead leaks are sealed, so ads are now safe to run.
Goal or offer: ${offer || "more booked appointments"}
Write Facebook and Instagram ad creative plus the SMS nurture that catches every click. Human voice. No em dashes.
Return ONLY valid JSON, no markdown:
{"ads":[{"hook":"scroll stopping first line","body":"two or three sentence body","cta":"button text"},{"hook":"...","body":"...","cta":"..."},{"hook":"...","body":"...","cta":"..."}],"nurture":[{"when":"Instant","text":"..."},{"when":"5 min","text":"..."},{"when":"1 hour","text":"..."},{"when":"Next day","text":"..."}],"targeting":"one line on who to target","warning":"one line on why this fails without the first five employees"}`;
    try { const j = await ask([{ role: "user", content: p }], true); setOut(j); markOnline(emp.id); }
    catch (e) { setErr("Could not build the campaign. " + (e.message || "")); }
    setBusy(false);
  }

  if (!unlocked) {
    return (
      <Panel className="p-6" style={{ maxWidth: 620 }}>
        <div className="flex items-center gap-2"><Lock size={18} style={{ color: C.copper }} /><Eyebrow>Locked by design</Eyebrow></div>
        <div className="mt-3 text-sm" style={{ color: C.ice }}>
          Ads come last. This employee will not fire until the five leaks are sealed. {pluggedCount} of 5 are sealed right now.
        </div>
        <div className="mt-2 text-sm" style={{ color: C.mut }}>
          Spending on ads before the machine is ironclad just pours more water into a leaky bucket. Bring the first five online, then come back.
        </div>
        <div className="mt-4"><Btn onClick={() => go("dashboard")}><Gauge size={14} /> Back to the machine</Btn></div>
      </Panel>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Panel className="p-5">
        <div className="flex items-center gap-2 mb-2"><CheckCircle2 size={16} style={{ color: C.green }} /><Eyebrow color={C.green}>Leaks sealed. Amplifier armed.</Eyebrow></div>
        <Field label="Your offer or goal" value={offer} onChange={setOffer} placeholder={"e.g. 20 new " + ctx.industry.toLowerCase() + " bookings this month"} />
        <Btn onClick={run} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Megaphone size={14} />}
          {busy ? "Building" : "Generate the campaign"}
        </Btn>
        {err && <ErrLine msg={err} onRetry={run} />}
      </Panel>
      <div>
        {!out && !busy && <Placeholder icon={Megaphone} text="Three ad variants plus the SMS nurture that catches every click print here." />}
        {busy && <Panel className="p-5"><Working label="Drafting creative" /></Panel>}
        {out && (
          <div className="grid gap-3">
            {out.ads?.map((a, i) => (
              <Paper key={i} title={"Ad variant " + (i + 1)}>
                <div className="text-sm font-semibold mb-1">{a.hook}</div>
                <div className="text-sm mb-2" style={{ color: "#3a4554" }}>{a.body}</div>
                <span className="inline-block font-mono text-xs px-3 py-1 rounded" style={{ background: C.copper, color: C.navy }}>{a.cta}</span>
              </Paper>
            ))}
            <Paper title="SMS nurture that catches the clicks">
              {out.nurture?.map((n, i) => (
                <div key={i} className="mb-2">
                  <div className="font-mono text-xs mb-1" style={{ color: C.copperDk }}>{n.when}</div>
                  <Bubble side="biz" who={ctx.bizName || ctx.industry} text={n.text} />
                </div>
              ))}
              {out.targeting && <div className="text-xs mt-1"><b>Target:</b> {out.targeting}</div>}
              {out.warning && <div className="text-xs mt-1" style={{ color: C.copperDk }}><b>Reality check:</b> {out.warning}</div>}
            </Paper>
          </div>
        )}
      </div>
    </div>
  );
}

function Placeholder({ icon: Icon, text }) {
  return (
    <div className="rounded-lg p-8 flex flex-col items-center justify-center text-center"
      style={{ border: "1px dashed " + C.line, color: C.mut, minHeight: 220 }}>
      <Icon size={26} style={{ color: C.copperDk, marginBottom: 10 }} />
      <div className="text-sm" style={{ maxWidth: 320 }}>{text}</div>
    </div>
  );
}

/* ------------------------------ dashboard ------------------------------ */

function LeakyBucket({ plugged }) {
  // 5 holes; plug them as employees come online
  const holes = [
    { x: 70, y: 150 }, { x: 110, y: 175 }, { x: 150, y: 160 }, { x: 95, y: 200 }, { x: 140, y: 200 },
  ];
  return (
    <svg viewBox="0 0 240 270" style={{ width: "100%", maxWidth: 230 }}>
      {/* bucket body */}
      <path d="M40 95 L200 95 L182 250 L58 250 Z" fill="#16365f" stroke={C.line} strokeWidth="2" />
      <ellipse cx="120" cy="95" rx="80" ry="16" fill="#1c4070" stroke={C.line} strokeWidth="2" />
      <ellipse cx="120" cy="95" rx="64" ry="11" fill="#0c2547" />
      {/* water line */}
      <path d="M58 250 L182 250 L176 200 L64 200 Z" fill={C.blue} opacity="0.35" />
      {/* holes */}
      {holes.map((h, i) => {
        const sealed = i < plugged;
        return (
          <g key={i}>
            <circle cx={h.x} cy={h.y} r="7" fill={sealed ? C.copper : "#06182e"} stroke={sealed ? C.copperDk : "#000"} strokeWidth="1.5" />
            {sealed
              ? <circle cx={h.x} cy={h.y} r="3" fill={C.green} />
              : <path d={`M${h.x} ${h.y + 6} q -3 14 -1 22`} stroke={C.blue} strokeWidth="3" fill="none" opacity="0.7" />}
          </g>
        );
      })}
      <text x="120" y="272" textAnchor="middle" fontFamily="monospace" fontSize="11" fill={C.mut}>{plugged}/5 leaks sealed</text>
    </svg>
  );
}

function FlowNode({ label, onClick, tone = "panel" }) {
  const isOut = tone === "out";
  return (
    <button onClick={onClick} disabled={!onClick}
      className="font-mono text-xs px-3 py-2 rounded-md w-full text-center"
      style={{
        background: isOut ? C.navy : C.panel,
        color: isOut ? C.green : C.ice,
        border: "1px solid " + (isOut ? "rgba(115,201,107,.4)" : C.line),
        cursor: onClick ? "pointer" : "default",
        letterSpacing: .5,
      }}>{label}</button>
  );
}

function Dashboard({ online, go, pluggedCount }) {
  const inputs = [
    { label: "Dead Leads", id: "reactivate" },
    { label: "Web Traffic", id: "nurture" },
    { label: "Missed Calls", id: "reception" },
    { label: "Paid Ads", id: "ads" },
  ];
  return (
    <div>
      <div className="grid lg:grid-cols-3 gap-5">
        {/* signature: the bucket */}
        <Panel className="p-5 flex flex-col items-center">
          <Eyebrow>The leaky bucket</Eyebrow>
          <div className="my-2"><LeakyBucket plugged={pluggedCount} /></div>
          <div className="w-full mt-1">
            <div className="flex items-center gap-2 mb-2"><Gauge size={15} style={{ color: C.copper }} /><span className="font-mono text-xs" style={{ color: C.mut, letterSpacing: 1 }}>SYSTEM INTEGRITY</span></div>
            <div style={{ height: 9, borderRadius: 6, background: "rgba(0,0,0,.3)" }}>
              <div style={{ height: 9, borderRadius: 6, width: (pluggedCount / 5) * 100 + "%", background: pluggedCount >= 5 ? C.green : C.copper, transition: "width .5s" }} />
            </div>
            <div className="text-xs mt-2" style={{ color: C.mut }}>
              {pluggedCount >= 5 ? "Ironclad. The amplifier is unlocked." : "Activate each employee to seal a leak. Ads unlock at 5 of 5."}
            </div>
          </div>
        </Panel>

        {/* the assembled machine */}
        <Panel className="p-5 lg:col-span-2">
          <Eyebrow>The Aristotle machine, fully assembled</Eyebrow>
          <div className="grid grid-cols-4 gap-2 mt-4 mb-3">
            {inputs.map((n) => <FlowNode key={n.id} label={n.label} onClick={() => go(n.id)} />)}
          </div>
          <div className="flex justify-center mb-3"><ArrowRight size={18} style={{ color: C.copper, transform: "rotate(90deg)" }} /></div>
          <div className="grid grid-cols-3 gap-2 items-center">
            <FlowNode label="Qualify" onClick={() => go("nurture")} />
            <FlowNode label="Book" onClick={() => go("reception")} />
            <FlowNode label="Train Staff" onClick={() => go("trainer")} />
          </div>
          <div className="flex justify-center my-3"><ArrowRight size={18} style={{ color: C.copper, transform: "rotate(90deg)" }} /></div>
          <div className="grid grid-cols-3 gap-2">
            <FlowNode label="Secured Revenue" tone="out" />
            <FlowNode label="5 Star Reviews" tone="out" onClick={() => go("reviews")} />
            <FlowNode label="Organic Referrals" tone="out" onClick={() => go("reviews")} />
          </div>
          <div className="text-xs mt-4 pt-3" style={{ borderTop: "1px solid " + C.line, color: C.mut }}>
            You are not selling a chatbot. You are installing an ironclad business infrastructure. That is why it earns a premium retainer.
          </div>
        </Panel>
      </div>

      {/* roster */}
      <div className="mt-6">
        <Eyebrow>The workforce. Click any employee to put them to work.</Eyebrow>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
          {EMP.map((e) => {
            const on = !!online[e.id];
            const locked = e.id === "ads" && pluggedCount < 5;
            const Icon = e.icon;
            return (
              <button key={e.id} onClick={() => go(e.id)} className="text-left">
                <Panel className="p-4" style={{ height: "100%", opacity: locked ? .7 : 1 }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-1 rounded" style={{ background: C.navy, color: C.copper, border: "1px solid " + C.line }}>#{e.n}</span>
                      <Icon size={18} style={{ color: C.copper }} />
                    </div>
                    <div className="flex items-center gap-1">
                      {locked ? <Lock size={13} style={{ color: C.mut }} /> : <LED on={on} />}
                      <span className="font-mono text-xs" style={{ color: on ? C.green : C.mut }}>{locked ? "LOCKED" : on ? "ONLINE" : "IDLE"}</span>
                    </div>
                  </div>
                  <div className="font-semibold text-sm" style={{ color: C.ice }}>{e.name}</div>
                  <div className="text-xs mt-1" style={{ color: C.mut }}>{e.role}</div>
                </Panel>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- app --------------------------------- */

export default function App() {
  const [industry, setIndustry] = useState("Med Spa");
  const [bizName, setBizName] = useState("");
  const [view, setView] = useState("dashboard");
  const [online, setOnline] = useState({});
  const markOnline = (id) => setOnline((o) => ({ ...o, [id]: true }));
  const pluggedCount = CORE_IDS.filter((id) => online[id]).length;
  const ctx = { industry, bizName };
  const emp = EMP.find((e) => e.id === view);

  return (
    <div className="min-h-screen w-full" style={{ background: C.navy, color: C.ice,
      backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
      backgroundSize: "26px 26px" }}>
      <style>{`
        @keyframes ledpulse {0%,100%{opacity:1}50%{opacity:.35}}
        .led-on{animation:ledpulse 1.6s ease-in-out infinite}
        @media (prefers-reduced-motion: reduce){ .led-on{animation:none} }
        input::placeholder, textarea::placeholder{color:#6b7f9c}
      `}</style>

      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-5 mb-6" style={{ borderBottom: "1px solid " + C.line }}>
          <div>
            <Eyebrow>Blueprint, built and operational</Eyebrow>
            <h1 className="font-mono mt-1" style={{ fontSize: 30, letterSpacing: 1, color: C.ice, lineHeight: 1.05 }}>
              THE ARISTOTLE SYSTEM
            </h1>
            <div className="text-sm mt-1" style={{ color: C.mut }}>Six AI employees. One ironclad machine. Seal the leaks, then scale.</div>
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
            <button onClick={() => setView("dashboard")} className="w-full text-left mb-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-md font-mono text-xs"
                style={{ background: view === "dashboard" ? C.copper : "transparent", color: view === "dashboard" ? C.navy : C.ice, border: "1px solid " + (view === "dashboard" ? C.copper : C.line), letterSpacing: 1 }}>
                <Activity size={15} /> THE MACHINE
              </div>
            </button>
            <div className="font-mono text-xs mb-1 mt-3 px-1" style={{ color: C.mut, letterSpacing: 1 }}>WORKFORCE</div>
            {EMP.map((e) => {
              const on = !!online[e.id];
              const locked = e.id === "ads" && pluggedCount < 5;
              const active = view === e.id;
              const Icon = e.icon;
              return (
                <button key={e.id} onClick={() => setView(e.id)} className="w-full text-left mb-1">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md"
                    style={{ background: active ? C.panel : "transparent", border: "1px solid " + (active ? C.line : "transparent") }}>
                    <Icon size={15} style={{ color: active ? C.copper : C.mut }} />
                    <span className="text-xs flex-1" style={{ color: active ? C.ice : C.mut }}>{e.name}</span>
                    {locked ? <Lock size={11} style={{ color: C.mut }} /> : <LED on={on} />}
                  </div>
                </button>
              );
            })}
            <Panel className="p-3 mt-4" screws={false}>
              <div className="flex items-center gap-2"><ShieldCheck size={14} style={{ color: C.green }} /><span className="font-mono text-xs" style={{ color: C.ice, letterSpacing: .5 }}>Human in the loop</span></div>
              <div className="text-xs mt-1" style={{ color: C.mut }}>Every message is drafted for a person to approve. Get SMS consent and disclose AI before you send. That is the responsible build.</div>
            </Panel>
          </nav>

          <main className="lg:col-span-4">
            {view !== "dashboard" && emp && (
              <div className="flex items-start justify-between mb-4">
                <div>
                  <Eyebrow>Employee #{emp.n}</Eyebrow>
                  <h2 className="font-mono mt-1" style={{ fontSize: 22, color: C.ice, letterSpacing: .5 }}>{emp.name}</h2>
                  <div className="text-sm mt-1" style={{ color: C.mut, maxWidth: 560 }}>{emp.role}</div>
                  <div className="text-xs font-mono mt-2" style={{ color: C.copper }}>{emp.stat}</div>
                </div>
                <button onClick={() => setView("dashboard")} className="rounded-md p-2" style={{ border: "1px solid " + C.line, color: C.mut }}><X size={16} /></button>
              </div>
            )}

            {view === "dashboard" && <Dashboard online={online} go={setView} pluggedCount={pluggedCount} />}
            {view === "reactivate" && <Reactivate ctx={ctx} markOnline={markOnline} emp={emp} />}
            {view === "reviews" && <Reviews ctx={ctx} markOnline={markOnline} emp={emp} />}
            {view === "nurture" && <Nurture ctx={ctx} online={online} markOnline={markOnline} emp={emp} />}
            {view === "reception" && <Reception ctx={ctx} online={online} markOnline={markOnline} emp={emp} />}
            {view === "trainer" && <Trainer ctx={ctx} online={online} markOnline={markOnline} emp={emp} />}
            {view === "ads" && <PaidAds ctx={ctx} online={online} markOnline={markOnline} emp={emp} pluggedCount={pluggedCount} go={setView} />}
          </main>
        </div>

        <div className="text-center font-mono text-xs mt-10 pt-5" style={{ color: C.mut, borderTop: "1px solid " + C.line, letterSpacing: 1 }}>
          MASTER THE BLUEPRINT. SEAL THE LEAKS. BUILD THE ASSET.
        </div>
      </div>
    </div>
  );
}
