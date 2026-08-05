const SCENE_TAB_ORDER = ["all", "re", "anteiku", "no-org", "aogiri", "ccg"];
const SCENE_TAB_LABELS = { all: "All Characters", re: ":RE", anteiku: "Anteiku", "no-org": "No Org", aogiri: "Aogiri Tree", ccg: "CCG" };
const SCENE_TAB_SET = new Set(SCENE_TAB_ORDER);
const SCENE_SCOPE_TIE_PRIORITY = { all: 0, re: 1 };
const SCENE_RANK_ORDER = ["N", "N+", "R", "R+", "SR", "SR+", "SSR", "SSR+", "UR", "UR+", "LR"];
const SCENE_TOUR_STORAGE_KEY = "xiii-scene-tour-seen-v1";
const SCENE_LOCK_STORAGE_KEY = "xiii-scene-locked-v1";
const SCENE_RESET_BACKUP_STORAGE_KEY = "xiii-scene-reset-backup-v1";

const sceneTourSteps = [
  {
    eyebrow: "Quick introduction",
    title: "Welcome to the Scene Simulator",
    description: "Learn how to compare upgrades and spend Scene Score where it gives your team the most Combat Power."
  },
  {
    target: ".scene-wallet",
    eyebrow: "Track your plan",
    title: "Score used and CP gained",
    description: "These totals update as you enhance Scenes. Each Score currency stays separate, while Team CP gained shows the combined benefit of your current plan."
  },
  {
    target: ".scene-tab-control",
    eyebrow: "Choose your collection",
    title: "Scene tabs and active factions",
    description: "Select an in-game Scene tab, deactivate collections you do not use, or enable “Show all scenes” to compare every active tab together."
  },
  {
    target: ".scene-controls",
    eyebrow: "Find the best upgrade",
    title: "Search, sort, and match your team",
    description: "Sort by maximum CP or CP per Score, search Scene IDs and unlock conditions, then set how many matching units receive the stat bonus."
  },
  {
    target: ".scene-grid .scene-card",
    eyebrow: "Enhance a Scene",
    title: "Open any Scene box node",
    description: "Each card shows its current stat, CP gained, next-upgrade value, and required Score. Top 1–5 badges identify the best next CP per Score in your active view. Use the top-right switch to keep locked nodes together at the bottom."
  }
];

const sceneTourState = { index: 0, restoreFocus: null, layoutTimer: 0 };

const sceneSimulatorState = {
  data: null,
  levels: {},
  lockedIds: new Set(),
  selectedTab: "all",
  enabledTabs: new Set(SCENE_TAB_ORDER),
  showAllEnabled: false,
  query: "",
  sort: "max-cp",
  teamSize: 5,
  activeId: ""
};

const numberFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const formatNumber = value => numberFormatter.format(Math.round(Number(value) || 0));
const sceneRankClass = rank => String(rank).toLowerCase().replace("+", "-plus");
const escapeHtml = value => String(value ?? "").replace(/[&<>'"]/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "'": "&#39;",
  '"': "&quot;"
})[character]);

function checkResponse(response) {
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response;
}

function sceneCurrentLevel(scene) {
  return Math.max(1, Math.min(scene.maxLevel, Number(sceneSimulatorState.levels[scene.id]) || 1));
}

function sceneCurrentStep(scene) {
  return scene.levels[sceneCurrentLevel(scene) - 1];
}

function sceneIsLocked(sceneOrId) {
  const sceneId = typeof sceneOrId === "string" ? sceneOrId : sceneOrId?.id;
  return sceneSimulatorState.lockedIds.has(sceneId);
}

function sceneScoreTotal(costs = []) {
  return costs.reduce((sum, cost) => sum + Number(cost.amount || 0), 0);
}

function sceneCpGained(scene) {
  const level = sceneCurrentLevel(scene);
  const perUnit = scene.levels.slice(0, level - 1).reduce((sum, step) => sum + Number(step.cpPerUnit || 0), 0);
  return perUnit * sceneSimulatorState.teamSize;
}

function sceneNextCp(scene) {
  const step = sceneCurrentStep(scene);
  return step?.max ? 0 : Number(step?.cpPerUnit || 0) * sceneSimulatorState.teamSize;
}

function sceneNextEfficiency(scene) {
  const step = sceneCurrentStep(scene);
  const score = sceneScoreTotal(step?.costs);
  return score ? sceneNextCp(scene) / score : 0;
}

function sceneRecommendationRanks() {
  const candidates = sceneSimulatorState.data.scenes.filter(scene => {
    if (!SCENE_TAB_SET.has(scene.category) || sceneIsLocked(scene) || sceneNextEfficiency(scene) <= 0) return false;
    return sceneSimulatorState.showAllEnabled
      ? sceneSimulatorState.enabledTabs.has(scene.category)
      : scene.category === sceneSimulatorState.selectedTab && sceneSimulatorState.enabledTabs.has(scene.category);
  });
  candidates.sort((a, b) => sceneNextEfficiency(b) - sceneNextEfficiency(a)
    || sceneNextCp(b) - sceneNextCp(a)
    || b.totalCpPerUnit - a.totalCpPerUnit
    || (SCENE_SCOPE_TIE_PRIORITY[a.category] ?? 2) - (SCENE_SCOPE_TIE_PRIORITY[b.category] ?? 2)
    || a.id.localeCompare(b.id, undefined, { numeric: true }));
  return new Map(candidates.slice(0, 5).map((scene, index) => [scene.id, index + 1]));
}

function sceneCurrencyClass(itemId) {
  return ({ "20278": "standard", "20336": "rare", "20337": "no-org", "20338": "ccg", "20339": "aogiri", "20340": "anteiku" })[String(itemId)] || "other";
}

function sceneCostMarkup(costs = []) {
  if (!costs.length) return '<span class="scene-cost-pill max">MAX</span>';
  return costs.map(cost => `<span class="scene-cost-pill ${sceneCurrencyClass(cost.itemId)}"><i>${escapeHtml(cost.name)}</i><b>${formatNumber(cost.amount)}</b></span>`).join("");
}

function sceneArtVariant(scene) {
  return [...scene.id].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 8;
}

function sceneArtworkMarkup(scene, loading = "lazy") {
  if (!scene.image) return "";
  return `<img class="scene-art-image" src="../${escapeHtml(scene.image)}" alt="" loading="${loading}" decoding="async" onerror="this.hidden=true">`;
}

function saveSceneSimulatorState() {
  localStorage.setItem("xiii-scene-levels", JSON.stringify(sceneSimulatorState.levels));
  localStorage.setItem("xiii-scene-team-size", String(sceneSimulatorState.teamSize));
  localStorage.setItem("xiii-scene-selected-tab-v2", sceneSimulatorState.selectedTab);
  localStorage.setItem("xiii-scene-enabled-tabs-v2", JSON.stringify([...sceneSimulatorState.enabledTabs]));
  localStorage.setItem("xiii-scene-show-all-tabs-v2", String(sceneSimulatorState.showAllEnabled));
  localStorage.setItem(SCENE_LOCK_STORAGE_KEY, JSON.stringify([...sceneSimulatorState.lockedIds]));
}

function normalizedSceneLevels(levels) {
  if (!levels || typeof levels !== "object" || Array.isArray(levels) || !sceneSimulatorState.data) return {};
  const normalized = {};
  sceneSimulatorState.data.scenes.forEach(scene => {
    const level = Math.max(1, Math.min(scene.maxLevel, Number(levels[scene.id]) || 1));
    if (level > 1) normalized[scene.id] = level;
  });
  return normalized;
}

function readSceneResetBackup() {
  try {
    const backup = JSON.parse(localStorage.getItem(SCENE_RESET_BACKUP_STORAGE_KEY) || "null");
    if (!backup || typeof backup !== "object") return null;
    const levels = normalizedSceneLevels(backup.levels);
    return Object.keys(levels).length ? { ...backup, levels } : null;
  } catch {
    return null;
  }
}

function createSceneResetBackup(reason = "reset-all") {
  const levels = normalizedSceneLevels(sceneSimulatorState.levels);
  if (!Object.keys(levels).length) return false;
  localStorage.setItem(SCENE_RESET_BACKUP_STORAGE_KEY, JSON.stringify({
    version: 1,
    createdAt: new Date().toISOString(),
    reason,
    levels
  }));
  return true;
}

function clearSceneResetBackup() {
  localStorage.removeItem(SCENE_RESET_BACKUP_STORAGE_KEY);
}

function updateSceneUndoResetButton() {
  const button = document.querySelector("#scene-undo-reset");
  if (!button) return;
  const available = Boolean(readSceneResetBackup());
  button.disabled = !available;
  button.classList.toggle("available", available);
  button.title = available ? "Reset backup is available" : "There is no reset backup to restore";
}

function sceneUsageSummary() {
  const costs = {};
  let cp = 0;
  let enhanced = 0;
  sceneSimulatorState.data.scenes.filter(scene => SCENE_TAB_SET.has(scene.category)).forEach(scene => {
    const level = sceneCurrentLevel(scene);
    if (level > 1) enhanced += 1;
    cp += sceneCpGained(scene);
    scene.levels.slice(0, level - 1).forEach(step => step.costs.forEach(cost => {
      costs[cost.itemId] = (costs[cost.itemId] || 0) + Number(cost.amount || 0);
    }));
  });
  return { costs, cp, enhanced };
}

function renderSceneWallet() {
  const summary = sceneUsageSummary();
  document.querySelector("#scene-score-used").textContent = formatNumber(summary.costs["20278"] || 0);
  document.querySelector("#scene-rare-score-used").textContent = formatNumber(summary.costs["20336"] || 0);
  document.querySelector("#scene-no-org-score-used").textContent = formatNumber(summary.costs["20337"] || 0);
  document.querySelector("#scene-ccg-score-used").textContent = formatNumber(summary.costs["20338"] || 0);
  document.querySelector("#scene-anteiku-score-used").textContent = formatNumber(summary.costs["20340"] || 0);
  document.querySelector("#scene-aogiri-score-used").textContent = formatNumber(summary.costs["20339"] || 0);
  document.querySelector("#scene-total-cp").textContent = `+${formatNumber(summary.cp)} CP`;
  document.querySelector("#scene-enhanced-count").textContent = `${summary.enhanced} enhanced scene${summary.enhanced === 1 ? "" : "s"}`;
  renderSceneRankSummary();
}

function renderSceneRankSummary() {
  const counts = Object.fromEntries(SCENE_RANK_ORDER.map(rank => [rank, 0]));
  const scenes = sceneSimulatorState.data.scenes.filter(scene => SCENE_TAB_SET.has(scene.category));
  scenes.forEach(scene => {
    const rank = sceneCurrentStep(scene).rank;
    if (rank in counts) counts[rank] += 1;
  });
  document.querySelector("#scene-rank-total").textContent = `${formatNumber(scenes.length)} total`;
  document.querySelector("#scene-rank-counts").innerHTML = SCENE_RANK_ORDER.map(rank => {
    const rankClass = sceneRankClass(rank);
    return `<div class="scene-rank-count rank-${rankClass}"><span>${rank}</span><strong>${formatNumber(counts[rank])}</strong></div>`;
  }).join("");
}

function sceneTourElement(selector) {
  return selector ? document.querySelector(selector) : null;
}

function layoutSceneTour() {
  const layer = document.querySelector("#scene-tour");
  if (!layer || layer.hidden) return;
  const step = sceneTourSteps[sceneTourState.index];
  const target = sceneTourElement(step.target);
  const highlight = layer.querySelector(".scene-tour-highlight");
  const card = layer.querySelector(".scene-tour-card");
  layer.classList.toggle("centered", !target);
  if (!target) {
    highlight.hidden = true;
    card.style.removeProperty("top");
    card.style.removeProperty("left");
    return;
  }

  const rect = target.getBoundingClientRect();
  const padding = 6;
  highlight.hidden = false;
  highlight.style.top = `${Math.max(8, rect.top - padding)}px`;
  highlight.style.left = `${Math.max(8, rect.left - padding)}px`;
  highlight.style.width = `${Math.min(window.innerWidth - 16, rect.width + padding * 2)}px`;
  highlight.style.height = `${Math.min(window.innerHeight - 16, rect.height + padding * 2)}px`;

  const cardRect = card.getBoundingClientRect();
  const edge = 12;
  let top = rect.bottom + 14;
  if (top + cardRect.height > window.innerHeight - edge) top = rect.top - cardRect.height - 14;
  top = Math.max(edge, Math.min(top, window.innerHeight - cardRect.height - edge));
  const centeredLeft = rect.left + (rect.width - cardRect.width) / 2;
  const left = Math.max(edge, Math.min(centeredLeft, window.innerWidth - cardRect.width - edge));
  card.style.top = `${top}px`;
  card.style.left = `${left}px`;
}

function renderSceneTourStep(scrollTarget = true) {
  const layer = document.querySelector("#scene-tour");
  if (!layer || layer.hidden) return;
  const step = sceneTourSteps[sceneTourState.index];
  const target = sceneTourElement(step.target);
  document.querySelector("#scene-tour-step").textContent = `Step ${sceneTourState.index + 1} of ${sceneTourSteps.length}`;
  document.querySelector("#scene-tour-progress-bar").style.width = `${((sceneTourState.index + 1) / sceneTourSteps.length) * 100}%`;
  document.querySelector("#scene-tour-eyebrow").textContent = step.eyebrow;
  document.querySelector("#scene-tour-title").textContent = step.title;
  document.querySelector("#scene-tour-description").textContent = step.description;
  document.querySelector("#scene-tour-back").disabled = sceneTourState.index === 0;
  document.querySelector("#scene-tour-next").textContent = sceneTourState.index === sceneTourSteps.length - 1 ? "Start exploring" : "Next";
  if (target && scrollTarget) target.scrollIntoView({ behavior: "smooth", block: "center" });
  window.clearTimeout(sceneTourState.layoutTimer);
  requestAnimationFrame(() => requestAnimationFrame(layoutSceneTour));
  sceneTourState.layoutTimer = window.setTimeout(layoutSceneTour, target && scrollTarget ? 350 : 0);
}

function finishSceneTour() {
  const layer = document.querySelector("#scene-tour");
  if (!layer || layer.hidden) return;
  layer.hidden = true;
  document.body.classList.remove("scene-tour-open-body");
  window.clearTimeout(sceneTourState.layoutTimer);
  try { localStorage.setItem(SCENE_TOUR_STORAGE_KEY, "1"); } catch {}
  if (sceneTourState.restoreFocus?.focus) sceneTourState.restoreFocus.focus();
}

function openSceneTour() {
  const layer = document.querySelector("#scene-tour");
  if (!layer) return;
  const modal = document.querySelector("#scene-simulator-modal");
  if (modal?.open) modal.close();
  sceneTourState.restoreFocus = document.activeElement;
  sceneTourState.index = 0;
  layer.hidden = false;
  document.body.classList.add("scene-tour-open-body");
  renderSceneTourStep(false);
  document.querySelector("#scene-tour-next").focus();
}

function initializeSceneTour() {
  document.querySelector("#scene-tour-open").addEventListener("click", openSceneTour);
  document.querySelector("#scene-tour-skip").addEventListener("click", finishSceneTour);
  document.querySelector("#scene-tour-back").addEventListener("click", () => {
    if (sceneTourState.index === 0) return;
    sceneTourState.index -= 1;
    renderSceneTourStep();
  });
  document.querySelector("#scene-tour-next").addEventListener("click", () => {
    if (sceneTourState.index === sceneTourSteps.length - 1) {
      finishSceneTour();
      return;
    }
    sceneTourState.index += 1;
    renderSceneTourStep();
  });
  window.addEventListener("resize", layoutSceneTour);
  window.addEventListener("scroll", layoutSceneTour, { passive: true });
  document.addEventListener("keydown", event => {
    const layer = document.querySelector("#scene-tour");
    if (!layer || layer.hidden) return;
    if (event.key === "Escape") finishSceneTour();
    else if (event.key === "ArrowRight") document.querySelector("#scene-tour-next").click();
    else if (event.key === "ArrowLeft") document.querySelector("#scene-tour-back").click();
  });
}

function filteredScenes() {
  const query = sceneSimulatorState.query.toLowerCase();
  const scenes = sceneSimulatorState.data.scenes.filter(scene => {
    if (!SCENE_TAB_SET.has(scene.category)) return false;
    const categoryMatch = sceneSimulatorState.showAllEnabled
      ? sceneSimulatorState.enabledTabs.has(scene.category)
      : scene.category === sceneSimulatorState.selectedTab && sceneSimulatorState.enabledTabs.has(scene.category);
    const queryMatch = !query || `${scene.id} ${scene.artKey} ${scene.unlock} ${scene.categoryLabel} ${scene.stat}`.toLowerCase().includes(query);
    return categoryMatch && queryMatch;
  });
  const sorters = {
    "next-efficiency": (a, b) => sceneNextEfficiency(b) - sceneNextEfficiency(a),
    "next-cp": (a, b) => sceneNextCp(b) - sceneNextCp(a),
    "max-efficiency": (a, b) => b.cpPerScorePerUnit - a.cpPerScorePerUnit,
    "max-cp": (a, b) => b.totalCpPerUnit - a.totalCpPerUnit,
    id: (a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })
  };
  return scenes.sort((a, b) => {
    const lockedOrder = Number(sceneIsLocked(a)) - Number(sceneIsLocked(b));
    if (lockedOrder) return lockedOrder;
    const selectedOrder = (sorters[sceneSimulatorState.sort] || sorters.id)(a, b);
    if (selectedOrder) return selectedOrder;
    const scopeTieOrder = (SCENE_SCOPE_TIE_PRIORITY[a.category] ?? 2) - (SCENE_SCOPE_TIE_PRIORITY[b.category] ?? 2);
    if (scopeTieOrder) return scopeTieOrder;
    return a.id.localeCompare(b.id, undefined, { numeric: true });
  });
}

function renderSceneGrid() {
  const scenes = filteredScenes();
  const recommendations = sceneRecommendationRanks();
  const lockedCount = scenes.filter(sceneIsLocked).length;
  const firstLockedIndex = scenes.findIndex(sceneIsLocked);
  document.querySelector("#scene-result-count").textContent = `${scenes.length} scene${scenes.length === 1 ? "" : "s"}${lockedCount ? ` | ${lockedCount} locked at bottom` : ""}`;
  document.querySelector("#scene-grid").innerHTML = scenes.length ? scenes.map(scene => {
    const level = sceneCurrentLevel(scene);
    const step = sceneCurrentStep(scene);
    const nextCp = sceneNextCp(scene);
    const efficiency = sceneNextEfficiency(scene);
    const recommendationRank = recommendations.get(scene.id);
    const locked = sceneIsLocked(scene);
    const divider = scenes.indexOf(scene) === firstLockedIndex
      ? `<div class="scene-locked-divider"><strong>Locked Scenes</strong><span>Kept at the bottom and excluded from recommendations</span></div>`
      : "";
    return `${divider}<article class="scene-card ${level > 1 ? "enhanced" : ""} ${locked ? "locked" : ""}" data-scene-id="${escapeHtml(scene.id)}">
      <button type="button" class="scene-lock-toggle" role="switch" data-scene-lock-toggle="${escapeHtml(scene.id)}" aria-checked="${locked}" aria-label="${locked ? "Unlock" : "Lock"} ${escapeHtml(scene.id)}" title="${locked ? "Unlock this Scene" : "Lock this Scene"}"><span>LOCK</span><i aria-hidden="true"></i></button>
      <button type="button" class="scene-card-button" data-scene-open="${escapeHtml(scene.id)}" aria-label="Open ${escapeHtml(scene.id)} enhancement details">
        <div class="scene-card-art art-${sceneArtVariant(scene)}">${sceneArtworkMarkup(scene)}<span class="scene-rank-badge rank-${sceneRankClass(step.rank)}">${escapeHtml(step.rank)}</span><em>${escapeHtml(scene.artKey)}</em>${recommendationRank ? `<mark class="scene-value-rank value-rank-${recommendationRank}" title="Top ${recommendationRank} next enhancement by Team CP gained per Score in the active view">#${recommendationRank} RECOMMENDED</mark>` : ""}</div>
        <div class="scene-card-body">
          <div class="scene-card-title"><span class="scene-faction-badge scene-faction-${escapeHtml(scene.category)}">${escapeHtml(scene.categoryLabel)}</span><strong>${escapeHtml(scene.id)}</strong></div>
          <div class="scene-stat-line"><b>${escapeHtml(scene.stat)} +${formatNumber(step.value)}</b><span>Lv ${level}/${scene.maxLevel}</span></div>
          <div class="scene-cp-so-far"><span>CP gained so far</span><strong>+${formatNumber(sceneCpGained(scene))} team CP</strong></div>
          <div class="scene-next-value ${step.max ? "max" : ""}"><span>${step.max ? "Maximum enhancement" : `Next: +${formatNumber(nextCp)} team CP`}</span><strong>${step.max ? "LR" : `${efficiency.toFixed(2)} CP / Score`}</strong></div>
          <div class="scene-card-costs">${sceneCostMarkup(step.costs)}</div>
        </div>
      </button>
      <div class="scene-unlock"><span>HOW TO UNLOCK · ${locked ? "PLANNER LOCKED" : "SIMULATOR UNLOCKED"}</span><p>${escapeHtml(scene.unlock)}</p></div>
    </article>`;
  }).join("") : '<div class="scene-empty">No scenes match this filter.</div>';
  renderSceneWallet();
}

function renderSceneModal(sceneId = sceneSimulatorState.activeId) {
  const scene = sceneSimulatorState.data?.scenes.find(item => item.id === sceneId);
  if (!scene) return;
  sceneSimulatorState.activeId = scene.id;
  const level = sceneCurrentLevel(scene);
  const step = sceneCurrentStep(scene);
  const nextStep = scene.levels[Math.min(level, scene.maxLevel - 1)];
  const nextCpPerUnit = step.max ? 0 : Number(step.cpPerUnit || 0);
  const nextTeamCp = nextCpPerUnit * sceneSimulatorState.teamSize;
  const efficiency = sceneNextEfficiency(scene);
  const locked = sceneIsLocked(scene);
  document.querySelector("#scene-modal-content").innerHTML = `
    <header class="scene-modal-header">
      <div class="scene-modal-art art-${sceneArtVariant(scene)}">${sceneArtworkMarkup(scene, "eager")}<span class="scene-rank-badge rank-${sceneRankClass(step.rank)}">${escapeHtml(step.rank)}</span><strong>${escapeHtml(scene.id)}</strong><small>${escapeHtml(scene.artKey)}</small></div>
      <div><p class="eyebrow">${escapeHtml(scene.categoryLabel)} · ${locked ? "PLANNER LOCKED" : "AVAILABLE"}</p><h2>${escapeHtml(scene.id)} Enhancement</h2><p>${escapeHtml(scene.unlock)}</p></div>
    </header>
    <section class="scene-upgrade-focus ${step.max ? "max" : ""}">
      <div class="scene-rank-change"><span>${escapeHtml(step.rank)}</span><i>▶</i><strong>${step.max ? "MAX" : escapeHtml(nextStep.rank)}</strong></div>
      <div class="scene-effective"><span>Effective object</span><strong>${escapeHtml(scene.effectiveObject)}</strong></div>
      <div class="scene-upgrade-stat"><span>${escapeHtml(scene.stat)}</span><strong>+${formatNumber(step.value)}</strong><i>→</i><b>+${formatNumber(step.max ? step.value : step.nextValue)}</b></div>
    </section>
    <section class="scene-upgrade-metrics">
      <div><span>CP per matching unit</span><strong>+${formatNumber(nextCpPerUnit)}</strong></div>
      <div><span>Team CP · ${sceneSimulatorState.teamSize} units</span><strong>+${formatNumber(nextTeamCp)}</strong></div>
      <div><span>CP / total Score</span><strong>${step.max ? "—" : efficiency.toFixed(3)}</strong></div>
      <div><span>Total CP gained so far</span><strong>+${formatNumber(sceneCpGained(scene))}</strong></div>
    </section>
    <section class="scene-required-score"><span>${step.max ? "Enhancement complete" : "Scene Score needed"}</span><div>${sceneCostMarkup(step.costs)}</div></section>
    <div class="scene-modal-actions">
      <button type="button" data-scene-reset="${escapeHtml(scene.id)}" ${level === 1 ? "disabled" : ""}>Reset this Scene</button>
      <button class="undo" type="button" data-scene-undo="${escapeHtml(scene.id)}" ${level === 1 ? "disabled" : ""}>Undo 1 Level</button>
      <button type="button" data-scene-max="${escapeHtml(scene.id)}" ${step.max ? "disabled" : ""}>Enhance to LR</button>
      <button class="primary" type="button" data-scene-enhance="${escapeHtml(scene.id)}" ${step.max ? "disabled" : ""}>${step.max ? "MAX ENHANCEMENT" : "ENHANCE"}</button>
    </div>
    <section class="scene-level-path"><header><strong>Complete enhancement path</strong><span>Exact APK values and costs</span></header>
      <div class="scene-level-table">${scene.levels.map((pathStep, index) => {
        const isCurrent = index + 1 === level;
        return `<div class="scene-level-row ${isCurrent ? "current" : ""} ${index + 1 < level ? "completed" : ""}">
          <span>${escapeHtml(pathStep.rank)}</span><strong>${escapeHtml(pathStep.stat)} +${formatNumber(pathStep.value)}</strong><div>${pathStep.max ? "MAX" : `+${formatNumber(pathStep.cpPerUnit * sceneSimulatorState.teamSize)} team CP`}</div><em>${sceneCostMarkup(pathStep.costs)}</em>
        </div>`;
      }).join("")}</div>
    </section>`;
}

function updateSceneLevel(sceneId, targetLevel) {
  const scene = sceneSimulatorState.data.scenes.find(item => item.id === sceneId);
  if (!scene) return;
  sceneSimulatorState.levels[scene.id] = Math.max(1, Math.min(scene.maxLevel, targetLevel));
  saveSceneSimulatorState();
  renderSceneGrid();
  renderSceneModal(scene.id);
}

function toggleSceneLock(sceneId) {
  const scene = sceneSimulatorState.data.scenes.find(item => item.id === sceneId);
  if (!scene) return false;
  if (sceneIsLocked(scene)) sceneSimulatorState.lockedIds.delete(scene.id);
  else sceneSimulatorState.lockedIds.add(scene.id);
  saveSceneSimulatorState();
  renderSceneGrid();
  return sceneIsLocked(scene);
}

async function initializeSceneSimulator() {
  const grid = document.querySelector("#scene-grid");
  const modal = document.querySelector("#scene-simulator-modal");
  const resetConfirm = document.querySelector("#scene-reset-confirm");
  const status = document.querySelector("#scene-status");
  try {
    sceneSimulatorState.data = await fetch("../scene-simulator-data.json").then(checkResponse).then(response => response.json());
    try {
      const savedLevels = JSON.parse(localStorage.getItem("xiii-scene-levels") || "{}");
      sceneSimulatorState.levels = savedLevels && typeof savedLevels === "object" && !Array.isArray(savedLevels) ? savedLevels : {};
    } catch {
      sceneSimulatorState.levels = {};
    }
    try {
      const savedLockedIds = JSON.parse(localStorage.getItem(SCENE_LOCK_STORAGE_KEY) || "[]");
      const validSceneIds = new Set(sceneSimulatorState.data.scenes.map(scene => scene.id));
      sceneSimulatorState.lockedIds = new Set(Array.isArray(savedLockedIds)
        ? savedLockedIds.filter(sceneId => validSceneIds.has(sceneId))
        : []);
    } catch {
      sceneSimulatorState.lockedIds = new Set();
    }
    sceneSimulatorState.teamSize = Math.max(1, Math.min(5, Number(localStorage.getItem("xiii-scene-team-size")) || 5));
    const savedSelectedTab = localStorage.getItem("xiii-scene-selected-tab-v2");
    sceneSimulatorState.selectedTab = SCENE_TAB_SET.has(savedSelectedTab) ? savedSelectedTab : "all";
    sceneSimulatorState.showAllEnabled = localStorage.getItem("xiii-scene-show-all-tabs-v2") === "true";
    try {
      const savedTabs = JSON.parse(localStorage.getItem("xiii-scene-enabled-tabs-v2") || "null");
      if (Array.isArray(savedTabs)) {
        sceneSimulatorState.enabledTabs = new Set(savedTabs.filter(tab => SCENE_TAB_SET.has(tab)));
        if (localStorage.getItem("xiii-scene-re-tab-added-v1") !== "1") {
          sceneSimulatorState.enabledTabs.add("re");
          localStorage.setItem("xiii-scene-re-tab-added-v1", "1");
        }
      }
    } catch {
      sceneSimulatorState.enabledTabs = new Set(SCENE_TAB_ORDER);
    }
    try { localStorage.setItem("xiii-scene-re-tab-added-v1", "1"); } catch {}
    document.querySelector("#scene-team-size").value = String(sceneSimulatorState.teamSize);
    updateSceneUndoResetButton();

    const showAllToggle = document.querySelector("#scene-show-all-enabled");
    const renderTabControls = () => {
      document.querySelectorAll("[data-scene-tab-item]").forEach(item => {
        const tab = item.dataset.sceneTabItem;
        const enabled = sceneSimulatorState.enabledTabs.has(tab);
        const selected = !sceneSimulatorState.showAllEnabled && sceneSimulatorState.selectedTab === tab;
        item.classList.toggle("enabled", enabled);
        item.classList.toggle("selected", selected);
        const button = item.querySelector("[data-scene-tab]");
        button.disabled = !enabled;
        button.setAttribute("aria-selected", String(selected));
        item.querySelector("[data-scene-tab-enabled]").checked = enabled;
      });
      showAllToggle.checked = sceneSimulatorState.showAllEnabled;
      const activeCount = sceneSimulatorState.enabledTabs.size;
      const viewLabel = sceneSimulatorState.showAllEnabled ? "Showing all active tabs" : `Viewing ${SCENE_TAB_LABELS[sceneSimulatorState.selectedTab]}`;
      document.querySelector("#scene-tab-summary").textContent = `${activeCount} of ${SCENE_TAB_ORDER.length} tabs active · ${viewLabel}`;
    };
    renderTabControls();
    document.querySelector("#scene-tab-list").addEventListener("click", event => {
      const button = event.target.closest("[data-scene-tab]");
      if (!button || button.disabled) return;
      sceneSimulatorState.selectedTab = button.dataset.sceneTab;
      sceneSimulatorState.showAllEnabled = false;
      saveSceneSimulatorState();
      renderTabControls();
      renderSceneGrid();
    });
    document.querySelector("#scene-tab-list").addEventListener("change", event => {
      const checkbox = event.target.closest("[data-scene-tab-enabled]");
      if (!checkbox) return;
      const tab = checkbox.dataset.sceneTabEnabled;
      if (checkbox.checked) sceneSimulatorState.enabledTabs.add(tab);
      else sceneSimulatorState.enabledTabs.delete(tab);
      if (!sceneSimulatorState.showAllEnabled && !sceneSimulatorState.enabledTabs.has(sceneSimulatorState.selectedTab)) {
        sceneSimulatorState.selectedTab = SCENE_TAB_ORDER.find(item => sceneSimulatorState.enabledTabs.has(item)) || sceneSimulatorState.selectedTab;
      }
      saveSceneSimulatorState();
      renderTabControls();
      renderSceneGrid();
    });
    showAllToggle.addEventListener("change", event => {
      sceneSimulatorState.showAllEnabled = event.target.checked;
      saveSceneSimulatorState();
      renderTabControls();
      renderSceneGrid();
    });
    document.querySelector("#scene-search").addEventListener("input", event => {
      sceneSimulatorState.query = event.target.value.trim();
      renderSceneGrid();
    });
    document.querySelector("#scene-sort").addEventListener("change", event => {
      sceneSimulatorState.sort = event.target.value;
      renderSceneGrid();
    });
    document.querySelector("#scene-team-size").addEventListener("change", event => {
      sceneSimulatorState.teamSize = Math.max(1, Math.min(5, Number(event.target.value) || 5));
      saveSceneSimulatorState();
      renderSceneGrid();
      if (modal.open) renderSceneModal();
    });
    grid.addEventListener("click", event => {
      const lockToggle = event.target.closest("[data-scene-lock-toggle]");
      if (lockToggle) {
        const sceneId = lockToggle.dataset.sceneLockToggle;
        const locked = toggleSceneLock(sceneId);
        status.textContent = `${sceneId} ${locked ? "locked and moved to the bottom" : "unlocked and returned to the active sort"}.`;
        return;
      }
      const button = event.target.closest("[data-scene-open]");
      if (!button) return;
      renderSceneModal(button.dataset.sceneOpen);
      modal.showModal();
      modal.scrollTop = 0;
    });
    document.querySelector("#scene-modal-content").addEventListener("click", event => {
      const enhance = event.target.closest("[data-scene-enhance]");
      const max = event.target.closest("[data-scene-max]");
      const undo = event.target.closest("[data-scene-undo]");
      const reset = event.target.closest("[data-scene-reset]");
      const lockToggle = event.target.closest("[data-scene-lock-toggle]");
      if (lockToggle) {
        const sceneId = lockToggle.dataset.sceneLockToggle;
        const locked = toggleSceneLock(sceneId);
        renderSceneModal(sceneId);
        status.textContent = `${sceneId} ${locked ? "locked and moved to the bottom" : "unlocked and returned to the active sort"}.`;
      } else if (enhance) {
        const scene = sceneSimulatorState.data.scenes.find(item => item.id === enhance.dataset.sceneEnhance);
        updateSceneLevel(scene.id, sceneCurrentLevel(scene) + 1);
        status.textContent = `${scene.id} enhanced. CP and Score efficiency recalculated.`;
      } else if (max) {
        const scene = sceneSimulatorState.data.scenes.find(item => item.id === max.dataset.sceneMax);
        updateSceneLevel(scene.id, scene.maxLevel);
        status.textContent = `${scene.id} enhanced to LR.`;
      } else if (undo) {
        const scene = sceneSimulatorState.data.scenes.find(item => item.id === undo.dataset.sceneUndo);
        const targetLevel = Math.max(1, sceneCurrentLevel(scene) - 1);
        const targetRank = scene.levels[targetLevel - 1].rank;
        updateSceneLevel(scene.id, targetLevel);
        status.textContent = `${scene.id} reverted one enhancement level to ${targetRank}. Used Score and CP recalculated.`;
      } else if (reset) {
        createSceneResetBackup(`reset-scene:${reset.dataset.sceneReset}`);
        updateSceneLevel(reset.dataset.sceneReset, 1);
        updateSceneUndoResetButton();
        status.textContent = `${reset.dataset.sceneReset} reset to N.`;
      }
    });
    document.querySelector("#scene-reset-all").addEventListener("click", () => {
      resetConfirm.showModal();
    });
    document.querySelector("#scene-reset-cancel").addEventListener("click", () => resetConfirm.close());
    document.querySelector("#scene-reset-confirm-action").addEventListener("click", () => {
      const backedUp = createSceneResetBackup("reset-all");
      sceneSimulatorState.levels = {};
      saveSceneSimulatorState();
      updateSceneUndoResetButton();
      resetConfirm.close();
      status.textContent = backedUp
        ? "All Scene enhancements reset to N. A backup is ready if you need to undo."
        : "All Scene enhancements are already at N. Nothing was changed.";
      renderSceneGrid();
      if (modal.open) renderSceneModal();
    });
    resetConfirm.addEventListener("click", event => {
      if (event.target === resetConfirm) resetConfirm.close();
    });
    document.querySelector("#scene-undo-reset").addEventListener("click", () => {
      const backup = readSceneResetBackup();
      if (!backup) {
        updateSceneUndoResetButton();
        status.textContent = "There is no reset backup to restore.";
        return;
      }
      sceneSimulatorState.levels = backup.levels;
      saveSceneSimulatorState();
      clearSceneResetBackup();
      updateSceneUndoResetButton();
      status.textContent = "Previous Scene enhancements restored from backup.";
      renderSceneGrid();
      if (modal.open) renderSceneModal();
    });
    document.querySelector("#scene-modal-close").addEventListener("click", () => modal.close());
    modal.addEventListener("click", event => {
      if (event.target === modal) modal.close();
    });
    renderSceneGrid();
    initializeSceneTour();
    let tutorialSeen = false;
    try { tutorialSeen = localStorage.getItem(SCENE_TOUR_STORAGE_KEY) === "1"; } catch {}
    if (!tutorialSeen) window.setTimeout(openSceneTour, 350);
  } catch (error) {
    grid.innerHTML = `<div class="scene-loading error">Could not load Scene data: ${escapeHtml(error.message)}</div>`;
  }
}

initializeSceneSimulator();
