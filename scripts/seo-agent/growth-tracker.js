// ─── GROWTH PLAN TRACKER ─────────────────────────────────────────────────────
// Reads growth-plan.json, checks current keyword positions vs targets,
// and returns a scorecard for the weekly email report.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchKeywordMetrics } from "./gsc.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLAN_PATH = path.join(__dirname, "..", "growth-plan.json");
const STATE_PATH = path.join(__dirname, "growth-state.json");

function loadPlan() {
  return JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
}

function loadState() {
  if (!fs.existsSync(STATE_PATH)) return { baselineSet: false, baseline: {}, weeklySnapshots: [] };
  return JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
}

function saveState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

function currentPhase(plan) {
  const now = new Date();
  for (const phase of plan.phases) {
    if (now >= new Date(phase.startDate) && now <= new Date(phase.endDate)) return phase;
  }
  return plan.phases[plan.phases.length - 1];
}

function daysUntil(dateStr) {
  return Math.round((new Date(dateStr) - new Date()) / 86400000);
}

export async function runGrowthCheck(gscClicksTotal, gscImpressionsTotal) {
  const plan = loadPlan();
  const state = loadState();
  const today = new Date().toISOString().slice(0, 10);

  // Fetch current positions for all target keywords
  const keywords = plan.targetKeywords.map((k) => k.keyword);
  const metrics = await fetchKeywordMetrics(keywords, 28);

  const metricsMap = Object.fromEntries(metrics.map((m) => [m.keyword, m]));

  // Set baseline on first run
  if (!state.baselineSet) {
    state.baseline = {
      date: today,
      clicks: gscClicksTotal,
      impressions: gscImpressionsTotal,
      positions: Object.fromEntries(metrics.map((m) => [m.keyword, m.position])),
    };
    state.baselineSet = true;
    state.weeklySnapshots = [];
  }

  // Store weekly snapshot
  const snapshot = {
    date: today,
    clicks: gscClicksTotal,
    impressions: gscImpressionsTotal,
    positions: Object.fromEntries(metrics.map((m) => [m.keyword, m.position])),
  };
  state.weeklySnapshots.push(snapshot);
  if (state.weeklySnapshots.length > 52) state.weeklySnapshots.shift();

  saveState(state);

  // Build scorecard
  const phase = currentPhase(plan);
  const prevSnapshot = state.weeklySnapshots.length >= 2
    ? state.weeklySnapshots[state.weeklySnapshots.length - 2]
    : null;

  const keywordScores = plan.targetKeywords.map((target) => {
    const m = metricsMap[target.keyword] ?? { position: 100, impressions: 0, clicks: 0 };
    const prevPos = prevSnapshot?.positions?.[target.keyword] ?? null;
    const baselinePos = state.baseline?.positions?.[target.keyword] ?? null;
    const daysLeft = daysUntil(target.targetDate);
    const onTrack = m.position <= target.targetPosition + 5; // within 5 positions of target

    return {
      keyword: target.keyword,
      lang: target.lang,
      servicePage: target.servicePage,
      currentPosition: m.position >= 100 ? null : Math.round(m.position * 10) / 10,
      targetPosition: target.targetPosition,
      targetDate: target.targetDate,
      daysLeft,
      impressions: m.impressions,
      clicks: m.clicks,
      weekChange: prevPos ? Math.round((prevPos - m.position) * 10) / 10 : null,
      totalChange: baselinePos ? Math.round((baselinePos - m.position) * 10) / 10 : null,
      onTrack,
      status: m.position >= 100 ? "לא מדורג" : onTrack ? "✅ במסלול" : daysLeft < 30 ? "🔴 בסיכון" : "🟡 צריך האצה",
    };
  });

  // Traffic growth vs baseline
  const clicksGrowth = state.baseline.clicks > 0
    ? Math.round(((gscClicksTotal - state.baseline.clicks) / state.baseline.clicks) * 100)
    : null;
  const impressionsGrowth = state.baseline.impressions > 0
    ? Math.round(((gscImpressionsTotal - state.baseline.impressions) / state.baseline.impressions) * 100)
    : null;

  const keywordsInTop10 = keywordScores.filter((k) => k.currentPosition && k.currentPosition <= 10).length;
  const keywordsImprovedThisWeek = keywordScores.filter((k) => k.weekChange && k.weekChange > 0).length;
  const keywordsAtRisk = keywordScores.filter((k) => k.status === "🔴 בסיכון").length;

  return {
    phase,
    today,
    keywordScores,
    summary: {
      keywordsInTop10,
      keywordsImprovedThisWeek,
      keywordsAtRisk,
      clicksGrowth,
      impressionsGrowth,
      weeksTracked: state.weeklySnapshots.length,
    },
    kpis: plan.kpis,
    weeklyChecklist: plan.weeklyChecklist,
    nextPriorityContent: plan.contentCalendar.phase1Topics
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 3),
  };
}
