// app.js - page code: talks to Supabase and draws the screen. The rules are in logic.js.

// 1. SETTINGS - paste your own values from Supabase (Project Settings > API Keys).
// Use ONLY the public publishable (anon) key. Never paste a secret or service_role key.
const SUPABASE_URL = "PASTE_PROJECT_URL_HERE";   // looks like https://abcdxyz.supabase.co
const SUPABASE_KEY = "PASTE_PUBLISHABLE_KEY_HERE";

const $ = (id) => document.getElementById(id);
const configured = SUPABASE_URL.startsWith("https://") && SUPABASE_KEY.length > 20;
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

let tickets = [];
let lastSig = "";
let myId = Number(store("kezek_my_ticket")) || 0; // highlights "your" ticket on this device

function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch (e) { /* storage blocked: ignore */ }
}

// 2. SMALL SCREEN HELPERS
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text; // textContent = safe, user names can't inject HTML
  return e;
}

function setState(text, kind) { // kind: loading | empty | error | ""
  const s = $("state");
  s.className = "state " + (kind || "");
  s.textContent = text;
  if (kind === "error" && configured) {
    const retry = el("button", "btn small", "Retry");
    retry.type = "button";
    retry.onclick = () => { setState("Loading the queue", "loading"); load(); };
    s.append(" ", retry);
  }
}

function say(text, ok) { // success / error message under the form
  const m = $("msg");
  m.className = "msg " + (ok ? "ok" : "bad");
  m.textContent = text;
}

// 3. DATABASE
function fetchAll() {
  return db.from("tickets").select("*").order("number", { ascending: false }).limit(1000);
}

async function load() {
  if (!db) return setState("Setup needed: paste your Supabase URL and key at the top of app.js.", "error");
  const { data, error } = await fetchAll();
  if (error) {
    lastSig = "";
    return setState("Could not load the queue: " + error.message, "error");
  }
  const sig = JSON.stringify(data.map((t) => [t.id, t.status]));
  if (sig === lastSig) return; // nothing changed: do not redraw
  lastSig = sig;
  tickets = data;
  draw();
}

async function takeTicket(e) {
  e.preventDefault();
  if (!db) return say("The database is not set up yet (see app.js).", false);
  const name = $("name").value.trim();
  const service = $("service").value;
  const problem = validateTicket(name, service);
  if (problem) return say(problem, false); // not saved
  $("take").disabled = true;
  say("Saving your ticket...", true);
  let done = null;
  for (let i = 0; i < 3 && !done; i++) { // retry if two people got the same number
    const { data: all, error: e1 } = await fetchAll();
    if (e1) { say("Could not save: " + e1.message, false); break; }
    const number = nextTicketNumber(all);
    const before = getWaiting(all).length;
    const { data, error } = await db.from("tickets")
      .insert({ name, service, status: "Waiting", number }).select().single();
    if (!error) done = { data, before };
    else if (error.code !== "23505") { say("Could not save: " + error.message, false); break; }
  }
  $("take").disabled = false;
  if (!done) return;
  myId = done.data.id;
  store("kezek_my_ticket", myId);
  $("name").value = "";
  say("Ticket No. " + done.data.number + " for " + name + ". People before you: " + done.before +
    ". Wait: " + formatWait(waitMinutes(done.before)) + ".", true);
  lastSig = "";
  load();
}

async function changeStatus(id, status) { // Served or Cancelled
  const { data, error } = await db.from("tickets").update({ status })
    .eq("id", id).eq("status", "Waiting").select();
  if (error) say("Error: " + error.message, false);
  else if (!data.length) say("Nothing changed: the ticket is not Waiting any more (or the update policy is missing).", false);
  else say("Ticket No. " + data[0].number + (status === "Served" ? " marked as Served." : " cancelled."), true);
  lastSig = "";
  load();
}

// 4. DRAWING
function row(t, current) {
  const li = el("li", "ticket" + (current && current.id === t.id ? " now" : "") + (t.id === myId ? " mine" : ""));
  const info = el("div", "info");
  info.append(el("strong", "", t.name + (t.id === myId ? " (you)" : "")), el("span", "dim", t.service));
  li.append(el("span", "num", "No. " + t.number), info,
    el("span", "wait", "Wait: " + formatWait(waitMinutes(peopleBefore(t, tickets)))));
  if (canChangeStatus(t)) {
    const acts = el("div", "acts");
    const served = el("button", "btn small", "Served");
    const cancel = el("button", "btn small danger", "Cancel");
    served.dataset.id = cancel.dataset.id = t.id;
    served.dataset.status = "Served";
    cancel.dataset.status = "Cancelled";
    acts.append(served, cancel);
    li.append(acts);
  }
  return li;
}

function draw() {
  const waiting = getWaiting(tickets);
  const current = nowServing(tickets);
  $("banner").hidden = !isLongQueue(tickets);
  $("now").textContent = current ? "No. " + current.number : "-";
  $("who").textContent = current ? current.name + " - " + current.service : "Nobody is being served.";
  $("stats").textContent = "Waiting " + waiting.length + " | Served " + countByStatus(tickets, "Served") +
    " | Cancelled " + countByStatus(tickets, "Cancelled");
  $("list").replaceChildren(...waiting.map((t) => row(t, current)));
  if (waiting.length) setState("", "");
  else setState("The queue is empty. Take the first ticket!", "empty");
}

// 5. START
SERVICES.forEach((s) => $("service").append(new Option(s, s)));
$("form").addEventListener("submit", takeTicket);
$("list").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-status]");
  if (!b) return;
  if (b.dataset.status === "Cancelled" && !confirm("Cancel this ticket?")) return;
  changeStatus(Number(b.dataset.id), b.dataset.status);
});
setState("Loading the queue", "loading");
load();
if (db) setInterval(load, 5000); // refresh every 5 seconds so the screen stays live
