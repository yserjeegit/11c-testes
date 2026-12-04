// Sends test results to a Google Sheet (Apps Script web app).
// Never throws: a failed send must not break the test. Failed sends are queued
// in localStorage and retried on the next page load / next result.
import { SHEET_URL } from "./config.js";

const QKEY = "11c:outbox";
const readQ = () => { try { return JSON.parse(localStorage.getItem(QKEY)) || []; } catch { return []; } };
const writeQ = (q) => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-50))); } catch {} };

async function post(payload) {
  // text/plain + no-cors avoids a CORS preflight, which Apps Script does not answer.
  await fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), keepalive: true });
}

let flushing = false;
export async function flush() {
  if (!SHEET_URL || flushing || !navigator.onLine) return;
  flushing = true;
  try {
    let q = readQ();
    while (q.length) {
      try { await post(q[0]); } catch { break; }
      q = readQ(); q.shift(); writeQ(q);
    }
  } finally { flushing = false; }
}

export function report(payload) {
  if (!SHEET_URL) return;
  try {
    const q = readQ(); q.push({ ...payload, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }); writeQ(q);
    flush().catch(() => {});
  } catch {}
}

window.addEventListener("online", () => flush().catch(() => {}));
