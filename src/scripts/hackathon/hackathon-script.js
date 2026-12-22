// src/scripts/hackathon/hackathon-script.js
// Countdown for the AIML Hackathon 2027. Times are fixed to Brisbane (AEST, UTC+10).
//   1. Until 1 Jan 2027, 9:00am  → counts down to the date reveal.
//   2. Until 2 Apr 2027, 5:30pm  → counts down to the hackathon start.
//   3. Until 4 Apr 2027, 8:00pm  → shows the "underway" message.
//   4. After that                → shows the "concluded" thank-you message.

const REVEAL = new Date("2027-01-01T09:00:00+10:00").getTime();
const START = new Date("2027-04-02T17:30:00+10:00").getTime();
const END = new Date("2027-04-04T20:00:00+10:00").getTime();

const PHASES = {
  reveal: {
    kicker: "COMING SOON",
    label: "Date revealed on 1 January 2027, 9:00am",
    target: REVEAL,
  },
  start: {
    kicker: "SAVE THE DATE",
    label: "Hackathon starts 2 April 2027, 5:30pm",
    target: START,
  },
  after: {
    kicker: "HAPPENING NOW",
    finished: "The AIML Hackathon 2027 is underway.",
  },
  ended: {
    kicker: "THAT'S A WRAP",
    finished: "The AIML Hackathon 2027 has concluded. Thank you to every participant, mentor and sponsor who made it happen. We hope you had a great time!",
  },
};

const section = document.getElementById("hackathon-countdown");
const grid = document.getElementById("countdown");

if (section && grid) {
  const kicker = document.getElementById("countdown-kicker");
  const label = document.getElementById("countdown-label");
  const finished = document.getElementById("countdown-finished");
  const notify = section.querySelector(".countdown-notify");

  const units = [
    { key: "days", label: "Days", size: 86400000, mod: Infinity },
    { key: "hours", label: "Hours", size: 3600000, mod: 24 },
    { key: "minutes", label: "Minutes", size: 60000, mod: 60 },
    { key: "seconds", label: "Seconds", size: 1000, mod: 60 },
  ];

  const els = {};
  units.forEach(({ key, label: text }) => {
    const item = document.createElement("div");
    item.className = "countdown-item";
    const box = document.createElement("div");
    box.className = "countdown-box";
    const num = document.createElement("span");
    num.className = "countdown-number";
    num.textContent = "--";
    const lbl = document.createElement("span");
    lbl.className = "countdown-text";
    lbl.textContent = text;
    box.appendChild(num);
    item.appendChild(box);
    item.appendChild(lbl);
    grid.appendChild(item);
    els[key] = num;
  });

  const pad = (n) => String(n).padStart(2, "0");

  // Re-trigger the CSS flip animation whenever a digit changes.
  function setDigit(key, value) {
    const el = els[key];
    if (el.textContent === value) return;
    el.textContent = value;
    el.classList.remove("flip");
    void el.offsetWidth;
    el.classList.add("flip");
  }

  let phase = "";

  function setPhase(next) {
    if (phase === next) return;
    phase = next;
    const p = PHASES[next];
    const done = next === "after" || next === "ended";
    // Keep the existing CSS hooks: "before" while counting, "after" once started.
    section.dataset.phase = done ? "after" : "before";
    section.dataset.stage = next;
    grid.hidden = done;
    finished.hidden = !done;
    label.hidden = done;
    // "Get notified" only makes sense until the date is revealed.
    if (notify) notify.hidden = next !== "reveal";
    kicker.textContent = p.kicker;
    if (p.label) label.textContent = p.label;
    if (p.finished) finished.textContent = p.finished;
  }

  function tick() {
    const t = Date.now();
    const next = t < REVEAL ? "reveal" : t < START ? "start" : t < END ? "after" : "ended";
    setPhase(next);
    if (!PHASES[next].target) return;

    const diff = Math.max(0, PHASES[next].target - t);
    units.forEach(({ key, size, mod }) => {
      const v = Math.floor(diff / size);
      setDigit(key, pad(mod === Infinity ? v : v % mod));
    });
  }

  tick();
  setInterval(tick, 1000);
}
