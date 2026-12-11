"use strict";

function evaluateReading(state, reading, threshold) {
  const next = { ...state, raw: reading, sequence: state.sequence + 1, event: "" };
  const valid = Number.isInteger(reading) && reading >= 1 && reading <= 4;
  if (!valid) {
    next.candidate = 0;
    next.streak = 0;
    return next;
  }
  next.candidate = reading;
  next.streak = reading === state.candidate ? Math.min(state.streak + 1, threshold) : 1;
  if (next.streak < threshold) return next;
  if (reading === 4) {
    if (state.confirmed !== 0) {
      next.confirmed = 0;
      next.event = "AI已確認背景";
    }
  } else if (reading !== state.confirmed) {
    next.confirmed = reading;
    next.event = "AI辨識已確認";
  }
  return next;
}

function initialState() {
  return { raw: null, candidate: 0, streak: 0, confirmed: 0, sequence: 0, event: "" };
}

function setupNavigation() {
  const views = Array.from(document.querySelectorAll(".view"));
  const links = Array.from(document.querySelectorAll("a[href^='#']:not(.skip)"));
  const main = document.getElementById("main");
  function route(shouldFocus) {
    const requested = location.hash.slice(1);
    if (requested === "main") return;
    const active = views.find(view => view.id === requested) || views[0];
    for (const view of views) view.hidden = view !== active;
    for (const link of links) {
      if (link.getAttribute("href") === "#" + active.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    if (shouldFocus) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener("hashchange", () => route(true));
  route(false);
}

function setupProgress() {
  let complete = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem("scratch-vision-progress-v1") || "[]");
    if (Array.isArray(stored)) complete = new Set(stored.filter(n => Number.isInteger(n) && n >= 1 && n <= 8));
  } catch { /* The lesson still works when storage is unavailable. */ }
  const boxes = Array.from(document.querySelectorAll("[data-complete]"));
  function display() {
    document.getElementById("progress-text").textContent = "已驗收 " + complete.size + "／8 關";
    document.getElementById("progress").value = complete.size;
    for (const box of boxes) {
      const step = Number(box.dataset.complete);
      box.checked = complete.has(step);
      document.querySelector('[data-lesson-link="' + step + '"]').classList.toggle("done", box.checked);
    }
  }
  for (const box of boxes) {
    box.addEventListener("change", () => {
      const step = Number(box.dataset.complete);
      if (box.checked) complete.add(step);
      else complete.delete(step);
      try { localStorage.setItem("scratch-vision-progress-v1", JSON.stringify([...complete])); } catch { /* Session-only progress. */ }
      display();
    });
  }
  display();
}

function setupSimulator() {
  const ranges = { jump: [2, 2, 3, 3, 3], background: [2, 2, 2, 2, 4, 4, 4, 2, 2, 2], invalid: [1, 1, 1, 0, 2, 2, 2] };
  const byId = id => document.getElementById(id);
  const threshold = byId("threshold");
  const scenario = byId("scenario");
  const nextButton = byId("step-feed");
  const log = byId("log");
  let state = initialState();
  let history = [];
  let cursor = 0;
  function render() {
    byId("threshold-value").textContent = threshold.value + " 次";
    byId("raw").textContent = state.raw === null ? "—" : String(state.raw);
    byId("streak").textContent = state.streak;
    byId("confirmed").textContent = state.confirmed;
    const sequence = ranges[scenario.value];
    byId("sequence").textContent = "預設序列 " + sequence.join(" → ") + "　已讀 " + cursor + "／" + sequence.length;
    nextButton.disabled = cursor >= sequence.length;
    log.replaceChildren();
    if (history.length === 0) {
      const cell = log.insertRow().insertCell();
      cell.colSpan = 5;
      cell.textContent = "尚未讀取";
    }
    for (const current of history.slice().reverse()) {
      const row = log.insertRow();
      for (const value of [current.sequence, current.raw, current.streak, current.confirmed, current.event || "—"]) {
        row.insertCell().textContent = value;
      }
    }
  }
  function feed(reading) {
    state = evaluateReading(state, reading, Number(threshold.value));
    history = [...history.slice(-23), state];
    render();
  }
  function reset() {
    state = initialState();
    history = [];
    cursor = 0;
    render();
  }
  for (const button of document.querySelectorAll("[data-feed]")) button.addEventListener("click", () => feed(Number(button.dataset.feed)));
  nextButton.addEventListener("click", () => {
    const value = ranges[scenario.value][cursor];
    if (value === undefined) return;
    cursor += 1;
    feed(value);
  });
  threshold.addEventListener("input", reset);
  scenario.addEventListener("change", reset);
  byId("reset").addEventListener("click", reset);
  render();
}

if (typeof document !== "undefined") {
  setupNavigation();
  setupProgress();
  setupSimulator();
}
if (typeof module !== "undefined") module.exports = { initialState, evaluateReading };
