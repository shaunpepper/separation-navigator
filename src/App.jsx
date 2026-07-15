import React, { useState, useEffect, useRef, useCallback } from "react";
import { sGet, sSet } from "./storage.js";

/* ————— Theme ————— */
const T = {
  paper: "#F2F3EF",
  card: "#FBFBF8",
  ink: "#22302E",
  faint: "#6B7472",
  line: "#DCDED6",
  a: "#3F6C8C", // Party A — lake
  b: "#B07A33", // Party B — amber
  both: "#4E7A63", // agreement — where the two meet
  bothSoft: "#E4EDE7",
  danger: "#8C4A3F",
};

const FontStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Public+Sans:wght@400;500;600;700&display=swap');
    .sn-display { font-family: 'Fraunces', Georgia, serif; }
    .sn-body { font-family: 'Public Sans', -apple-system, sans-serif; }
    .sn-fade { animation: snfade .4s ease both; }
    @keyframes snfade { from { opacity: 0; transform: translateY(4px);} to { opacity: 1; transform: none;} }
    @media (prefers-reduced-motion: reduce) { .sn-fade { animation: none; } }
    button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
      outline: 2px solid ${"#3F6C8C"}; outline-offset: 2px;
    }
  `}</style>
);

/* ————— Province & territory data ————— */
const PROVINCES = {
  BC: { name: "British Columbia", court: "Supreme Court of British Columbia (Provincial Court for some family matters)", statute: "Family Law Act (BC)", property: "Family property and family debt are generally split equally; property brought into the relationship and gifts/inheritances are 'excluded property' (growth in value is shared).", commonLaw: "Couples who live together 2+ years are 'spouses' with property rights — a 2-year time limit applies after separation to make property claims.", filing: "File a Notice of Joint Family Claim (or sole claim) in BC Supreme Court. Justice Services Branch offers free family mediation intake." },
  AB: { name: "Alberta", court: "Court of King's Bench of Alberta", statute: "Family Property Act (Alberta)", property: "Property acquired during the relationship is presumptively split equally; exemptions for pre-relationship property, gifts and inheritances.", commonLaw: "Since 2020 the Family Property Act covers Adult Interdependent Partners (generally 3 years cohabiting, or a child together, or a signed agreement).", filing: "File in Court of King's Bench. Parenting After Separation course is required in most divorce files involving children." },
  SK: { name: "Saskatchewan", court: "Court of King's Bench for Saskatchewan (Family Law Division)", statute: "The Family Property Act (Saskatchewan)", property: "Family property divided equally, with the family home given special protection regardless of whose name it's in.", commonLaw: "Common-law spouses (2+ years cohabiting) have the same property rights as married spouses.", filing: "File a Petition (or Joint Petition) for divorce in King's Bench. Mandatory early family dispute resolution applies in most centres." },
  MB: { name: "Manitoba", court: "Court of King's Bench (Family Division)", statute: "The Family Property Act (Manitoba)", property: "Equal sharing of the value of family assets acquired during cohabitation/marriage through an accounting and equalization.", commonLaw: "Common-law partners (3 years cohabiting, or 1 year with a child, or registered) share family property rights.", filing: "File in the Family Division. Manitoba requires the 'For the Sake of the Children' program when children are involved." },
  ON: { name: "Ontario", court: "Superior Court of Justice (Family Court)", statute: "Family Law Act (Ontario)", property: "Married spouses don't divide property itself — each calculates 'net family property' and the wealthier spouse pays an equalization payment. The matrimonial home has special status.", commonLaw: "Common-law partners have NO automatic property equalization rights in Ontario — claims rely on trust law. Support rights do exist after 3 years (or a child + a relationship of some permanence).", filing: "File an Application (Form 8 or joint 8A) in Superior Court. A Mandatory Information Program session is required in most contested cases." },
  QC: { name: "Quebec", court: "Superior Court of Québec (Family Division)", statute: "Civil Code of Québec", property: "Married spouses divide the 'family patrimony' (home, furniture, vehicles, pensions) equally regardless of marriage contract, plus their matrimonial regime.", commonLaw: "De facto (common-law) spouses have no matrimonial property regime. A new 'parental union' regime (June 2025) gives common-law parents of a child born after that date some shared-patrimony protections.", filing: "File a joint or unilateral application for divorce in Superior Court. Quebec requires a free parenting/mediation information session when children are involved, and subsidizes family mediation." },
  NB: { name: "New Brunswick", court: "Court of King's Bench (Family Division)", statute: "Marital Property Act (NB)", property: "Marital property divided equally on marriage breakdown; non-marital property can be divided where equity requires.", commonLaw: "Common-law partners are not covered by the Marital Property Act — property claims rely on trust law; support rights exist after 3 years (or a child together).", filing: "File in the Family Division. NB offers free Family Advice Lawyers and a mandatory parent information program in many files." },
  NS: { name: "Nova Scotia", court: "Supreme Court of Nova Scotia (Family Division)", statute: "Matrimonial Property Act (NS)", property: "Matrimonial assets (broadly defined) divided equally unless equal division would be unfair; business assets treated separately.", commonLaw: "Common-law couples can register a domestic partnership to access the Act; otherwise property claims rely on trust law. Support rights arise after 2 years.", filing: "File a Petition (or Joint Petition) for Divorce in the Family Division. Parent Information Program required where children are involved." },
  PE: { name: "Prince Edward Island", court: "Supreme Court of Prince Edward Island", statute: "Family Law Act (PEI)", property: "Family assets divided equally between married spouses, with judicial discretion for fairness.", commonLaw: "Common-law partners (3 years, or a child together) have support rights but no automatic property division.", filing: "File a Petition for Divorce in the Supreme Court. PEI offers free 'Positive Parenting From Two Homes' programming." },
  NL: { name: "Newfoundland and Labrador", court: "Supreme Court of Newfoundland and Labrador (Family Division where available)", statute: "Family Law Act (NL)", property: "Matrimonial assets divided equally; the matrimonial home is shared regardless of title.", commonLaw: "Common-law partners (2 years, or a child + relationship of some permanence) have support rights; property division isn't automatic.", filing: "File an Originating Application for divorce. Family Justice Services provides free mediation and parent information sessions." },
  YT: { name: "Yukon", court: "Supreme Court of Yukon", statute: "Family Property and Support Act (Yukon)", property: "Family assets divided equally between married spouses, with fairness-based adjustments available.", commonLaw: "Common-law partners can apply for support; property division relies on trust claims unless agreed.", filing: "File a Petition for Divorce in the Supreme Court of Yukon. Yukon offers free family mediation services." },
  NT: { name: "Northwest Territories", court: "Supreme Court of the Northwest Territories", statute: "Family Law Act (NWT)", property: "Family property equalized similarly to Ontario's model.", commonLaw: "Partners who cohabited 2+ years (or have a child together) are 'spouses' with property and support rights.", filing: "File a Petition for Divorce in the Supreme Court. The Court offers family mediation through court services." },
  NU: { name: "Nunavut", court: "Nunavut Court of Justice", statute: "Family Law Act (Nunavut)", property: "Family property equalization between spouses, modelled on the NWT/Ontario approach.", commonLaw: "Partners who cohabited 2+ years (or have a child together) have spousal property and support rights.", filing: "File in the Nunavut Court of Justice — a unified court handling all family matters. Court workers can help with forms." },
};

/* ————— The journey ————— */
const STAGES = [
  {
    id: "ground", n: "I", title: "Grounding & the separation date",
    why: "Your date of separation matters legally — it starts the one-year clock for a no-fault divorce and often fixes the valuation date for property.",
    tasks: [
      { id: "date", label: "Agree on and write down your date of separation", joint: true },
      { id: "safety", label: "Confirm everyone is safe (if there has been family violence, pause this process and get individual help)", joint: false },
      { id: "support", label: "Line up personal support — a counsellor, doctor, or trusted people", joint: false },
      { id: "docs", label: "Gather key documents: tax returns (3 years), pay stubs, bank/investment statements, mortgage, pensions, insurance", joint: false },
    ],
  },
  {
    id: "now", n: "II", title: "Stabilize living & money",
    why: "You can be 'separated' under one roof. The goal here is interim stability, not final decisions.",
    tasks: [
      { id: "housing", label: "Decide interim living arrangements (who stays, who moves, or separate spaces under one roof)", joint: true },
      { id: "accounts", label: "Review joint accounts, credit cards, and lines of credit — agree how they'll be handled for now", joint: true },
      { id: "budget", label: "Each build a realistic monthly budget for your separate households", joint: false },
      { id: "benefits", label: "Notify CRA of your change in marital status (after 90 days separated) — affects benefits like CCB and GST credit", joint: false },
    ],
  },
  {
    id: "kids", n: "III", title: "Children first", childrenOnly: true,
    why: "The Divorce Act now uses 'parenting time' and 'decision-making responsibility,' and every decision is measured against the best interests of the child.",
    tasks: [
      { id: "tell", label: "Plan how you'll tell the kids — together if possible, blame-free, with reassurance", joint: true },
      { id: "schedule", label: "Draft an interim parenting time schedule (regular weeks, holidays, transitions)", joint: true },
      { id: "decisions", label: "Agree how major decisions (health, education, culture, religion) will be made", joint: true },
      { id: "course", label: "Complete your province's parenting-after-separation program if required", joint: false },
    ],
  },
  {
    id: "disclosure", n: "IV", title: "Full financial disclosure",
    why: "Complete, honest disclosure is the foundation of any enforceable agreement — courts can set aside agreements built on hidden assets.",
    tasks: [
      { id: "income", label: "Exchange income proof: last 3 years of tax returns and Notices of Assessment, recent pay stubs", joint: false },
      { id: "assets", label: "Exchange a sworn/complete list of all assets and debts, with values at separation", joint: false },
      { id: "pension", label: "Request pension and RRSP/TFSA statements and (if needed) pension valuations", joint: false },
      { id: "confirm", label: "Both confirm disclosure feels complete and nothing is missing", joint: true },
    ],
  },
  {
    id: "supportcalc", n: "V", title: "Child & spousal support",
    why: "Child support follows the Federal Child Support Guidelines tables (it's the child's right, not negotiable away). Spousal support usually references the Spousal Support Advisory Guidelines.",
    tasks: [
      { id: "cs", label: "Calculate table child support using the federal Guidelines and your incomes", joint: true, childrenOnly: true },
      { id: "s7", label: "Agree how special expenses (childcare, medical, activities) are shared — usually proportional to income", joint: true, childrenOnly: true },
      { id: "ss", label: "Discuss whether spousal support applies (entitlement, amount, duration) using SSAG ranges as a reference", joint: true },
    ],
  },
  {
    id: "property", n: "VI", title: "Property & debt division",
    why: "This is where provinces differ most. Check the Your Province tab for how your regime works before dividing anything.",
    tasks: [
      { id: "home", label: "Decide the family home: sell, one buys out the other, or a deferred plan", joint: true },
      { id: "split", label: "Work through division of remaining assets and debts under your province's rules", joint: true },
      { id: "cpp", label: "Discuss CPP credit splitting and any pension division paperwork", joint: true },
    ],
  },
  {
    id: "agreement", n: "VII", title: "The separation agreement",
    why: "A written agreement covering parenting, support, and property. Independent legal advice (ILA) for each of you makes it far more durable.",
    tasks: [
      { id: "draft", label: "Draft the separation agreement (mediator, lawyer, or reviewed template)", joint: true },
      { id: "ila", label: "Each get independent legal advice from your own lawyer before signing", joint: false },
      { id: "sign", label: "Sign the agreement with witnesses; each keep an original", joint: true },
    ],
  },
  {
    id: "file", n: "VIII", title: "Filing for divorce",
    why: "Divorce itself is federal (Divorce Act). One of you must have ordinarily lived in the province for at least 1 year before filing. A joint application is usually the smoothest path.",
    tasks: [
      { id: "forms", label: "Complete your province's divorce application forms (joint application if you agree on everything)", joint: true },
      { id: "filefee", label: "File at the correct court and pay the filing fee (fee waivers exist for low income)", joint: true },
      { id: "serve", label: "If filing solo: arrange proper service on your former partner", joint: false },
    ],
  },
  {
    id: "final", n: "IX", title: "Waiting & finalization",
    why: "The most common ground is one full year of separation. After the divorce order, there's a 31-day appeal period before it takes effect.",
    tasks: [
      { id: "year", label: "Reach one full year separated (you can file before, but the order issues after)", joint: true },
      { id: "order", label: "Receive the divorce order from the court", joint: true },
      { id: "cert", label: "After 31 days, request your Certificate of Divorce — needed to remarry", joint: false },
      { id: "admin", label: "Update wills, beneficiaries, insurance, emergency contacts, and ID", joint: false },
    ],
  },
];

const jKey = (c) => `sepjourney-${c}`;
const cKey = (c) => `sepjourney-${c}-chat`;
const meKey = (c) => `sepjourney-${c}-me`;

function newCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

/* ————— Small pieces ————— */
const PartyDot = ({ who, on, size = 10 }) => (
  <span aria-hidden style={{
    display: "inline-block", width: size, height: size, borderRadius: 99,
    background: on ? (who === "A" ? T.a : T.b) : "transparent",
    border: `1.5px solid ${who === "A" ? T.a : T.b}`, opacity: on ? 1 : 0.45,
  }} />
);

const Tag = ({ children, color = T.faint, bg = "transparent", border = T.line }) => (
  <span className="sn-body" style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color, background: bg, border: `1px solid ${border}`, borderRadius: 99, padding: "2px 9px" }}>{children}</span>
);

/* ————— Landing / setup ————— */
function Landing({ onReady }) {
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [name, setName] = useState("");
  const [prov, setProv] = useState("BC");
  const [kids, setKids] = useState(true);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const create = async () => {
    if (!name.trim()) { setErr("Add your first name so your partner knows who's here."); return; }
    setBusy(true);
    const c = newCode();
    const journey = {
      code: c, province: prov, hasChildren: kids, createdAt: Date.now(),
      parties: { A: { name: name.trim() }, B: null }, checks: {},
    };
    await sSet(jKey(c), journey);
    await sSet(cKey(c), []);
    await sSet(meKey(c), "A");
    onReady(c, "A");
  };

  const join = async () => {
    const c = code.trim().toUpperCase();
    if (!name.trim() || !c) { setErr("Enter your name and the invite code."); return; }
    setBusy(true);
    const j = await sGet(jKey(c), true);
    if (!j) { setErr("No journey found with that code — check it with your partner."); setBusy(false); return; }
    let slot = null;
    if (j.parties.A?.name === name.trim()) slot = "A";
    else if (j.parties.B?.name === name.trim()) slot = "B";
    else if (!j.parties.B) { slot = "B"; j.parties.B = { name: name.trim() }; await sSet(jKey(c), j); }
    else { setErr("Both spots are taken. Use the exact name you joined with before."); setBusy(false); return; }
    await sSet(meKey(c), slot);
    onReady(c, slot);
  };

  const input = { width: "100%", padding: "11px 13px", borderRadius: 10, border: `1px solid ${T.line}`, background: T.card, color: T.ink, fontSize: 15 };

  return (
    <div className="sn-fade" style={{ maxWidth: 620, margin: "0 auto", padding: "56px 20px 80px" }}>
      <p className="sn-body" style={{ color: T.both, fontWeight: 700, letterSpacing: "0.12em", fontSize: 12, textTransform: "uppercase", margin: 0 }}>Canada · Separation to divorce</p>
      <h1 className="sn-display" style={{ fontSize: 44, fontWeight: 500, lineHeight: 1.1, margin: "10px 0 14px", color: T.ink }}>
        Two people.<br />One clear path through.
      </h1>
      <p className="sn-body" style={{ color: T.faint, fontSize: 16, lineHeight: 1.6, maxWidth: 480 }}>
        A shared roadmap from the day you separate to a finalized divorce — built for both of you to work through together, with an AI mediator to keep conversations constructive.
      </p>

      {!mode && (
        <div style={{ display: "flex", gap: 12, marginTop: 30, flexWrap: "wrap" }}>
          <button onClick={() => setMode("create")} className="sn-body" style={{ background: T.ink, color: T.paper, border: "none", borderRadius: 10, padding: "13px 22px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Start a shared journey</button>
          <button onClick={() => setMode("join")} className="sn-body" style={{ background: "transparent", color: T.ink, border: `1.5px solid ${T.ink}`, borderRadius: 10, padding: "13px 22px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Join with an invite code</button>
        </div>
      )}

      {mode === "create" && (
        <div className="sn-fade sn-body" style={{ marginTop: 30, display: "grid", gap: 14, maxWidth: 440 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>Your first name
            <input style={{ ...input, marginTop: 6 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jordan" />
          </label>
          <label style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>Province or territory
            <select style={{ ...input, marginTop: 6 }} value={prov} onChange={(e) => setProv(e.target.value)}>
              {Object.entries(PROVINCES).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}
            </select>
          </label>
          <label style={{ fontSize: 14, color: T.ink, display: "flex", gap: 10, alignItems: "center" }}>
            <input type="checkbox" checked={kids} onChange={(e) => setKids(e.target.checked)} /> We have children together
          </label>
          <button disabled={busy} onClick={create} style={{ background: T.ink, color: T.paper, border: "none", borderRadius: 10, padding: "13px 22px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>{busy ? "Creating…" : "Create & get invite code"}</button>
        </div>
      )}

      {mode === "join" && (
        <div className="sn-fade sn-body" style={{ marginTop: 30, display: "grid", gap: 14, maxWidth: 440 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>Your first name
            <input style={{ ...input, marginTop: 6 }} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>Invite code
            <input style={{ ...input, marginTop: 6, letterSpacing: "0.2em", textTransform: "uppercase" }} value={code} onChange={(e) => setCode(e.target.value)} placeholder="6 characters" />
          </label>
          <button disabled={busy} onClick={join} style={{ background: T.ink, color: T.paper, border: "none", borderRadius: 10, padding: "13px 22px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>{busy ? "Joining…" : "Join journey"}</button>
        </div>
      )}

      {err && <p className="sn-body" style={{ color: T.danger, fontSize: 14, marginTop: 14 }}>{err}</p>}

      <div className="sn-body" style={{ marginTop: 44, borderTop: `1px solid ${T.line}`, paddingTop: 18, fontSize: 13, color: T.faint, lineHeight: 1.6 }}>
        <p style={{ margin: "0 0 6px" }}><strong style={{ color: T.ink }}>This is an educational guide, not legal advice.</strong> Each of you should get independent legal advice before signing anything.</p>
        <p style={{ margin: 0 }}>If there has been family violence or you feel unsafe, shared mediation isn't the right tool — speak with a lawyer, call 211, or contact your local victim services.</p>
      </div>
    </div>
  );
}

/* ————— Main app ————— */
export default function SeparationNavigator() {
  const [session, setSession] = useState(null); // {code, me}
  const [journey, setJourney] = useState(null);
  const [chat, setChat] = useState([]);
  const [tab, setTab] = useState("journey");
  const [openStage, setOpenStage] = useState("ground");
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const chatEnd = useRef(null);
  const pollRef = useRef(null);

  const refresh = useCallback(async (code) => {
    const j = await sGet(jKey(code), true);
    const c = await sGet(cKey(code), true);
    if (j) setJourney(j);
    if (c) setChat(c);
  }, []);

  useEffect(() => {
    if (!session) return;
    refresh(session.code);
    pollRef.current = setInterval(() => refresh(session.code), 6000);
    return () => clearInterval(pollRef.current);
  }, [session, refresh]);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [chat, thinking]);

  if (!session) return (
    <div className="sn-body" style={{ minHeight: "100vh", background: T.paper }}>
      <FontStyles /><Landing onReady={(code, me) => setSession({ code, me })} />
    </div>
  );
  if (!journey) return (
    <div className="sn-body" style={{ minHeight: "100vh", background: T.paper, display: "grid", placeItems: "center", color: T.faint }}>
      <FontStyles />Loading your journey…
    </div>
  );

  const me = session.me;
  const other = me === "A" ? "B" : "A";
  const prov = PROVINCES[journey.province];
  const stages = STAGES.filter((s) => !s.childrenOnly || journey.hasChildren);
  const stageTasks = (s) => s.tasks.filter((t) => !t.childrenOnly || journey.hasChildren);

  const isChecked = (sid, tid, who) => !!journey.checks?.[`${sid}.${tid}.${who}`];
  const toggle = async (sid, tid) => {
    const fresh = (await sGet(jKey(session.code), true)) || journey;
    const k = `${sid}.${tid}.${me}`;
    fresh.checks = { ...(fresh.checks || {}), [k]: !fresh.checks?.[k] };
    setJourney({ ...fresh });
    await sSet(jKey(session.code), fresh);
  };

  const stageStats = (s) => {
    const ts = stageTasks(s);
    let mine = 0, theirs = 0, both = 0;
    ts.forEach((t) => {
      const a = isChecked(s.id, t.id, me), b = isChecked(s.id, t.id, other);
      if (a) mine++; if (b) theirs++; if (a && b) both++;
    });
    return { total: ts.length, mine, theirs, both, done: both === ts.length };
  };
  const totals = stages.reduce((acc, s) => { const st = stageStats(s); acc.total += st.total; acc.both += st.both; return acc; }, { total: 0, both: 0 });

  /* — chat — */
  const postMessage = async (author, name, text) => {
    const fresh = (await sGet(cKey(session.code), true)) || [];
    const next = [...fresh, { author, name, text, ts: Date.now() }];
    setChat(next);
    await sSet(cKey(session.code), next);
    return next;
  };

  const askMediator = async (history) => {
    setThinking(true);
    try {
      const checklistSummary = stages.map((s) => { const st = stageStats(s); return `${s.title}: ${st.both}/${st.total} jointly complete`; }).join("; ");
      const system = `You are a warm, rigorously neutral family mediator helping two separating partners in ${prov.name}, Canada work toward a finalized divorce. Partner A is ${journey.parties.A?.name || "Partner A"}; Partner B is ${journey.parties.B?.name || "Partner B"}. ${journey.hasChildren ? "They have children together — always centre the best interests of the children." : "They do not have children together."}

Province context: ${prov.statute}. ${prov.property} ${prov.commonLaw}

Their progress: ${checklistSummary}.

Rules: Stay strictly neutral — never take sides. Reframe blame into interests and needs. Ask clarifying questions when positions are vague. Reference Canadian norms (Divorce Act 1-year separation, Federal Child Support Guidelines, SSAG, full financial disclosure, independent legal advice before signing). You are not a lawyer and this is not legal advice — say so when a question needs one, and recommend each get independent legal advice for final agreements. If anyone mentions violence, threats, or feeling unsafe, gently pause mediation and point them to individual supports (211, local victim services, a lawyer). Keep replies under 180 words, plain language, and end with one concrete next step or question when useful.`;

      const msgs = history.slice(-24).map((m) => m.author === "mediator"
        ? { role: "assistant", content: m.text }
        : { role: "user", content: `${m.name}: ${m.text}` });
      // API requires alternating-ish; merge consecutive user turns
      const merged = [];
      msgs.forEach((m) => {
        const last = merged[merged.length - 1];
        if (last && last.role === m.role) last.content += "\n" + m.content;
        else merged.push({ ...m });
      });

      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
      if (!apiKey) {
        await postMessage("mediator", "Mediator", "The mediator isn't configured yet — add VITE_ANTHROPIC_API_KEY to a .env file (see README). For production, route this call through a small serverless proxy instead of the browser.");
        setThinking(false); return;
      }
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system, messages: merged }),
      });
      const data = await res.json();
      const text = (data.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n").trim();
      await postMessage("mediator", "Mediator", text || "I wasn't able to respond just now — try again in a moment.");
    } catch {
      await postMessage("mediator", "Mediator", "I hit a connection issue — please try again.");
    } finally { setThinking(false); }
  };

  const send = async (withMediator) => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const history = await postMessage(me, journey.parties[me]?.name || me, text);
    if (withMediator) await askMediator(history);
  };

  /* — render — */
  const pct = totals.total ? Math.round((totals.both / totals.total) * 100) : 0;

  return (
    <div className="sn-body" style={{ minHeight: "100vh", background: T.paper, color: T.ink }}>
      <FontStyles />
      <header style={{ borderBottom: `1px solid ${T.line}`, background: T.card }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "18px 20px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h1 className="sn-display" style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Separation Navigator</h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: T.faint }}>
                {prov.name} · Invite code <strong style={{ letterSpacing: "0.12em" }}>{journey.code}</strong>
              </p>
            </div>
            <div style={{ display: "flex", gap: 14, alignItems: "center", fontSize: 13 }}>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}><PartyDot who="A" on /> {journey.parties.A?.name}{me === "A" && " (you)"}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}><PartyDot who="B" on={!!journey.parties.B} /> {journey.parties.B?.name || "Waiting to join…"}{me === "B" && " (you)"}</span>
            </div>
          </div>

          {/* confluence progress: two strands that become one */}
          <div style={{ margin: "16px 0 0" }} aria-label={`Overall progress ${pct}%`}>
            <div style={{ position: "relative", height: 10, borderRadius: 99, background: "#E7E8E2", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${totals.total ? (stages.reduce((a, s) => a + stageStats(s).mine, 0) / totals.total) * 100 : 0}%`, background: me === "A" ? T.a : T.b, opacity: 0.55, borderRadius: 99 }} />
              <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${totals.total ? (stages.reduce((a, s) => a + stageStats(s).theirs, 0) / totals.total) * 100 : 0}%`, background: me === "A" ? T.b : T.a, opacity: 0.55, borderRadius: 99 }} />
              <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${pct}%`, background: T.both, borderRadius: 99, transition: "width .5s ease" }} />
            </div>
            <p style={{ fontSize: 12, color: T.faint, margin: "6px 0 0" }}>{pct}% jointly confirmed — the solid line only grows where <em>both</em> of you have checked off a step.</p>
          </div>

          <nav style={{ display: "flex", gap: 4, marginTop: 14 }}>
            {[["journey", "Journey"], ["mediator", "Mediator"], ["province", "Your province"]].map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} style={{
                padding: "10px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer",
                background: "transparent", border: "none", color: tab === k ? T.ink : T.faint,
                borderBottom: `2.5px solid ${tab === k ? T.both : "transparent"}`,
              }}>{l}</button>
            ))}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px 90px" }}>
        {tab === "journey" && (
          <div className="sn-fade" style={{ display: "grid", gap: 12 }}>
            {stages.map((s) => {
              const st = stageStats(s);
              const open = openStage === s.id;
              return (
                <section key={s.id} style={{ background: T.card, border: `1px solid ${st.done ? T.both : T.line}`, borderRadius: 14, overflow: "hidden" }}>
                  <button onClick={() => setOpenStage(open ? null : s.id)} style={{ width: "100%", textAlign: "left", background: "transparent", border: "none", cursor: "pointer", padding: "16px 18px", display: "flex", gap: 14, alignItems: "baseline" }}>
                    <span className="sn-display" style={{ fontSize: 15, color: st.done ? T.both : T.faint, width: 26 }}>{s.n}</span>
                    <span style={{ flex: 1 }}>
                      <span className="sn-display" style={{ fontSize: 19, fontWeight: 600, color: T.ink }}>{s.title}</span>
                      <span style={{ display: "block", fontSize: 12.5, color: T.faint, marginTop: 3 }}>{st.both}/{st.total} steps confirmed by both</span>
                    </span>
                    {st.done ? <Tag color="#fff" bg={T.both} border={T.both}>Complete</Tag> : <span style={{ color: T.faint, fontSize: 18 }}>{open ? "–" : "+"}</span>}
                  </button>
                  {open && (
                    <div style={{ padding: "0 18px 18px 58px" }}>
                      <p style={{ fontSize: 14, color: T.faint, lineHeight: 1.6, margin: "0 0 14px", maxWidth: 640 }}>{s.why}</p>
                      <div style={{ display: "grid", gap: 8 }}>
                        {stageTasks(s).map((t) => {
                          const mineOn = isChecked(s.id, t.id, me);
                          const theirsOn = isChecked(s.id, t.id, other);
                          const agreed = mineOn && theirsOn;
                          return (
                            <div key={t.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: agreed ? T.bothSoft : "transparent", border: `1px solid ${agreed ? T.both : T.line}`, borderRadius: 10, padding: "10px 12px" }}>
                              <input type="checkbox" checked={mineOn} onChange={() => toggle(s.id, t.id)} style={{ marginTop: 3, width: 16, height: 16, accentColor: me === "A" ? T.a : T.b, cursor: "pointer" }} aria-label={`Mark: ${t.label}`} />
                              <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5 }}>{t.label}</p>
                                {t.joint && <p style={{ margin: "3px 0 0", fontSize: 11.5, color: T.faint }}>Joint decision — both of you confirm when you truly agree.</p>}
                              </div>
                              <span style={{ display: "flex", gap: 5, marginTop: 4 }} title={`${journey.parties.A?.name || "A"} / ${journey.parties.B?.name || "B"}`}>
                                <PartyDot who="A" on={me === "A" ? mineOn : theirsOn} />
                                <PartyDot who="B" on={me === "B" ? mineOn : theirsOn} />
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
            <p style={{ fontSize: 12.5, color: T.faint, lineHeight: 1.6, marginTop: 8 }}>
              Educational roadmap only — provincial procedures change and your situation is unique. Each of you should get independent legal advice before signing a separation agreement or filing.
            </p>
          </div>
        )}

        {tab === "mediator" && (
          <div className="sn-fade" style={{ display: "flex", flexDirection: "column", height: "min(62vh, 560px)", background: T.card, border: `1px solid ${T.line}`, borderRadius: 14 }}>
            <div style={{ flex: 1, overflowY: "auto", padding: 18, display: "grid", gap: 10, alignContent: "start" }}>
              {chat.length === 0 && (
                <div style={{ color: T.faint, fontSize: 14, lineHeight: 1.7, maxWidth: 520 }}>
                  <p className="sn-display" style={{ fontSize: 18, color: T.ink, margin: "0 0 6px" }}>This is your shared table.</p>
                  Both of you see everything written here — there are no private channels. Talk through a decision, then use <strong>Send & ask mediator</strong> to bring in a neutral voice that knows {prov.name}'s framework. Good starters: the parenting schedule, how to split the home, or what "fair" support looks like.
                </div>
              )}
              {chat.map((m, i) => {
                const isMed = m.author === "mediator";
                const mine = m.author === me;
                return (
                  <div key={i} style={{ justifySelf: isMed ? "stretch" : mine ? "end" : "start", maxWidth: isMed ? "100%" : "78%" }}>
                    <p style={{ margin: "0 0 3px", fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", color: isMed ? T.both : m.author === "A" ? T.a : T.b }}>{m.name}{isMed && " · neutral"}</p>
                    <div style={{ background: isMed ? T.bothSoft : "#fff", border: `1px solid ${isMed ? T.both : T.line}`, borderLeft: isMed ? `3px solid ${T.both}` : `3px solid ${m.author === "A" ? T.a : T.b}`, borderRadius: 10, padding: "10px 13px", fontSize: 14.5, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{m.text}</div>
                  </div>
                );
              })}
              {thinking && <p style={{ color: T.both, fontSize: 13, fontStyle: "italic" }}>Mediator is considering…</p>}
              <div ref={chatEnd} />
            </div>
            <div style={{ borderTop: `1px solid ${T.line}`, padding: 12, display: "grid", gap: 8 }}>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Write to your partner and the mediator…" style={{ width: "100%", resize: "vertical", padding: "10px 12px", borderRadius: 10, border: `1px solid ${T.line}`, fontSize: 14.5, fontFamily: "inherit", boxSizing: "border-box" }} />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => send(false)} disabled={thinking} style={{ background: "transparent", border: `1.5px solid ${T.ink}`, color: T.ink, borderRadius: 9, padding: "9px 16px", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>Send to partner</button>
                <button onClick={() => send(true)} disabled={thinking} style={{ background: T.both, border: "none", color: "#fff", borderRadius: 9, padding: "9px 16px", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>Send & ask mediator</button>
              </div>
              <p style={{ margin: 0, fontSize: 11.5, color: T.faint }}>The mediator is an AI, stays neutral, and doesn't give legal advice. If anyone feels unsafe, pause and seek individual support (call 211).</p>
            </div>
          </div>
        )}

        {tab === "province" && (
          <div className="sn-fade" style={{ display: "grid", gap: 14, maxWidth: 700 }}>
            <h2 className="sn-display" style={{ fontSize: 28, fontWeight: 600, margin: 0 }}>{prov.name}</h2>
            {[["Where you file", prov.court], ["Key provincial law", prov.statute], ["How property divides", prov.property], ["Common-law partners", prov.commonLaw], ["Filing notes", prov.filing],
              ["Federal layer (everywhere in Canada)", "Divorce itself falls under the federal Divorce Act: the usual ground is one full year of separation, one spouse must have lived in the province for a year before filing, child support follows the Federal Child Support Guidelines, and a divorce takes effect 31 days after the order."]].map(([h, b]) => (
              <section key={h} style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 14, padding: "16px 18px" }}>
                <h3 style={{ margin: "0 0 6px", fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: T.both }}>{h}</h3>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65 }}>{b}</p>
              </section>
            ))}
            <p style={{ fontSize: 12.5, color: T.faint, lineHeight: 1.6 }}>Summaries only — statutes, fees, and required programs change. Verify with your province's court services or a family lawyer.</p>
          </div>
        )}
      </main>
    </div>
  );
}
