// ─── RETROSPECTIVE — Global position tracking & self-improvement loop ────────
// Saves a snapshot of ALL keyword positions after each cycle.
// At the next cycle start, compares to the snapshot from ~4 weeks ago
// and produces a plain-text summary that feeds into Claude prompts,
// steering the agent toward what's working and away from what isn't.

import { google } from "googleapis";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { CONFIG, KEYWORD_TOPICS } from "./config.js";

function initFirebase() {
  if (getApps().length === 0) {
    initializeApp({ credential: cert(CONFIG.firebaseCredentials), projectId: CONFIG.firebaseProjectId });
  }
  return getFirestore();
}

// ── Fetch current positions for ALL tracked keywords from GSC ─────────────────

async function fetchAllCurrentPositions() {
  const auth = new google.auth.GoogleAuth({
    credentials: CONFIG.googleCredentials,
    scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
  });
  const gscClient = await auth.getClient();
  const webmasters = google.searchconsole({ version: "v1", auth: gscClient });

  const endDate = new Date();
  const startDate = new Date(Date.now() - 28 * 86400000);
  const fmt = (d) => d.toISOString().split("T")[0];

  const res = await webmasters.searchanalytics.query({
    siteUrl: CONFIG.gscSiteUrl,
    requestBody: {
      startDate: fmt(startDate),
      endDate: fmt(endDate),
      dimensions: ["query"],
      rowLimit: 2500,
    },
  });

  const rows = res.data?.rows ?? [];
  const byQuery = {};
  for (const row of rows) {
    byQuery[row.keys[0].toLowerCase()] = {
      position:    Math.round(row.position * 10) / 10,
      impressions: row.impressions,
      clicks:      row.clicks,
    };
  }

  const allKeywords = KEYWORD_TOPICS.flatMap((t) =>
    t.keywords.map((kw) => ({ kw, topicId: t.id, topicLabel: t.label }))
  );

  return allKeywords.map(({ kw, topicId, topicLabel }) => ({
    topicId,
    topicLabel,
    keyword: kw,
    ...(byQuery[kw.toLowerCase()] ?? { position: null, impressions: 0, clicks: 0 }),
  }));
}

// ── Save snapshot ─────────────────────────────────────────────────────────────

export async function saveGlobalSnapshot() {
  try {
    const db = initFirebase();
    const positions = await fetchAllCurrentPositions();
    await db.collection("keyword_snapshots").add({
      date:      Timestamp.now(),
      positions,
    });
    const ranked = positions.filter((p) => p.position !== null).length;
    console.log(`[retrospective] Snapshot saved — ${ranked}/${positions.length} keywords ranked`);
  } catch (err) {
    console.warn("[retrospective] Snapshot save failed:", err.message);
  }
}

// ── Build retrospective from latest vs ~4-week-old snapshot ───────────────────

export async function buildRetrospective() {
  try {
    const db = initFirebase();

    // Find a snapshot at least 21 days old (3 weeks minimum)
    const cutoff = new Date(Date.now() - 21 * 86400000);
    const snap = await db.collection("keyword_snapshots")
      .where("date", "<=", Timestamp.fromDate(cutoff))
      .orderBy("date", "desc")
      .limit(1)
      .get();

    if (snap.empty) {
      console.log("[retrospective] No historical snapshot yet — baseline will be saved after this cycle");
      return null;
    }

    const oldData   = snap.docs[0].data();
    const oldDate   = oldData.date.toDate().toISOString().split("T")[0];
    const oldByKw   = {};
    for (const row of (oldData.positions ?? [])) {
      oldByKw[row.keyword.toLowerCase()] = row;
    }

    const current = await fetchAllCurrentPositions();

    const winners = []; // improved ≥3 positions
    const losers  = []; // dropped  ≥3 positions
    const newlyRanked = []; // was null, now has a position

    for (const curr of current) {
      const prev = oldByKw[curr.keyword.toLowerCase()];
      if (!prev) continue;

      if (curr.position === null && prev.position !== null) continue; // fell out
      if (curr.position !== null && prev.position === null) {
        newlyRanked.push({ keyword: curr.keyword, topicId: curr.topicId, position: curr.position });
        continue;
      }
      if (curr.position === null) continue;

      const delta = prev.position - curr.position; // positive = improved (lower rank number)
      if (delta >= 3) {
        winners.push({ keyword: curr.keyword, topicId: curr.topicId, topicLabel: curr.topicLabel,
                       before: prev.position, after: curr.position, delta });
      } else if (delta <= -3) {
        losers.push({ keyword: curr.keyword, topicId: curr.topicId, topicLabel: curr.topicLabel,
                      before: prev.position, after: curr.position, dropped: Math.abs(delta) });
      }
    }

    winners.sort((a, b) => b.delta - a.delta);
    losers.sort((a, b) => b.dropped - a.dropped);

    // Build prompt summary for Claude
    const lines = [`SEO retrospective since ${oldDate}:`];

    if (winners.length) {
      lines.push(`✅ Improved: ${winners.slice(0, 4).map(w => `"${w.keyword}" pos ${w.before}→${w.after}`).join("; ")}.`);
      const topTopic = winners[0].topicLabel;
      lines.push(`Focus: "${topTopic}" content is gaining traction — prioritize this topic.`);
    }
    if (newlyRanked.length) {
      lines.push(`🆕 Newly ranked: ${newlyRanked.slice(0, 3).map(n => `"${n.keyword}" at pos ${n.position}`).join("; ")}.`);
    }
    if (losers.length) {
      lines.push(`⚠️ Dropped: ${losers.slice(0, 3).map(l => `"${l.keyword}" pos ${l.before}→${l.after}`).join("; ")}. Avoid these angles for now.`);
    }
    if (!winners.length && !losers.length && !newlyRanked.length) {
      lines.push("No significant position changes yet — maintain current strategy.");
    }

    const promptSummary = lines.join(" ");
    console.log(`[retrospective] ${winners.length} winners, ${losers.length} losers, ${newlyRanked.length} newly ranked since ${oldDate}`);

    return { winners, losers, newlyRanked, promptSummary, sinceDate: oldDate };
  } catch (err) {
    console.warn("[retrospective] Build failed:", err.message);
    return null;
  }
}
