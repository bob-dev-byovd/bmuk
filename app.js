import { siteData } from "./data.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );

function safeURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

// Images ship with the site: a relative path under ./assets/, or the data URI
// the single-file build inlines in its place.
const localAsset = (value) =>
  /^(?:\.\/assets\/[\w/-]+\.(?:svg|png|webp)|data:image\/svg\+xml,[\w%.!~*'()-]+|data:image\/(?:png|webp);base64,[A-Za-z0-9+/=]+)$/.test(
    String(value ?? ""),
  )
    ? value
    : null;

function externalLink(label, url, className = "") {
  const href = safeURL(url);
  if (!href) return escapeHTML(label);
  return (
    '<a class="' +
    escapeHTML(className) +
    '" href="' +
    escapeHTML(href) +
    '" target="_blank" rel="noopener noreferrer">' +
    escapeHTML(label) +
    ' <span aria-hidden="true">↗</span><span class="sr-only"> (새 창)</span></a>'
  );
}

function memberEmailLink(address) {
  const email = String(address ?? "").trim();
  if (!/^[^\s@<>&"']+@[^\s@<>&"']+\.[^\s@<>&"']+$/.test(email)) return "";
  return (
    '<a class="member-email" href="mailto:' +
    escapeHTML(encodeURIComponent(email).replace("%40", "@")) +
    '">' +
    escapeHTML(email).replace("@", "@<wbr>") +
    "</a>"
  );
}

function renderCopy() {
  document.title = siteData.title;
  $('meta[name="description"]').content = siteData.description;
  $$("[data-copy]").forEach((element) => {
    const value = element.dataset.copy
      .split(".")
      .reduce((object, key) => object?.[key], siteData);
    if (typeof value === "string") element.textContent = value;
  });
  $(".brand").setAttribute("aria-label", siteData.name + " 처음으로");
  // Rich copy keeps the text from data.js and only marks the product name and arrows.
  $$("[data-copy-rich]").forEach((element) => {
    const value = element.dataset.copyRich
      .split(".")
      .reduce((object, key) => object?.[key], siteData);
    if (typeof value !== "string") return;
    element.innerHTML = escapeHTML(value)
      .replaceAll(
        escapeHTML(siteData.name),
        '<span class="accent">' + escapeHTML(siteData.name) + "</span>",
      )
      .replaceAll("→", '<span class="intro-arrow">→</span>');
  });
}

function renderTeam() {
  $("#team-list").innerHTML = siteData.team
    .map(
      (member) =>
        '<li class="team-member" data-reveal data-pointer-surface="card"><h3>' +
        (member.link
          ? externalLink(member.name, member.link)
          : escapeHTML(member.name)) +
        "</h3>" +
        // The role line is always there, empty when there is no role, so every
        // card's email sits on the same line.
        '<p class="member-role"' +
        (member.role ? "" : ' aria-hidden="true"') +
        ">" +
        escapeHTML(member.role) +
        "</p>" +
        memberEmailLink(member.email) +
        (member.bio
          ? '<p class="member-bio">' + escapeHTML(member.bio) + "</p>"
          : "") +
        "</li>",
    )
    .join("");
  $("#team-list").setAttribute(
    "aria-label",
    "팀원 " + siteData.team.length + "명",
  );
}

// The mono face has no Hangul, so Korean labels keep the body font.
const hangul = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;

function diagramNode(node, mono = false) {
  const classes = ["dnode"];
  if (node.tone === "accent" || node.tone === "muted")
    classes.push("is-" + node.tone);
  if ((node.mono || mono) && !hangul.test(node.text)) classes.push("is-mono");
  return (
    '<div class="' +
    classes.join(" ") +
    '"><span class="dnode-text">' +
    escapeHTML(node.text) +
    (node.loop ? '<span class="dnode-loop" aria-hidden="true">↻</span>' : "") +
    "</span>" +
    (node.sub
      ? '<span class="dnode-sub">' + escapeHTML(node.sub) + "</span>"
      : "") +
    (node.chips
      ? '<span class="dnode-chips">' +
        node.chips
          .map((chip) => "<span>" + escapeHTML(chip) + "</span>")
          .join("") +
        "</span>"
      : "") +
    "</div>"
  );
}

// A whole screenshot in a glass card, never cropped. It shows at its own size or
// smaller, so it stays sharp; the link opens it at full size (see the zoom dialog).
function glassImage(item, className, style = "") {
  const src = localAsset(item.src);
  if (!src) return "";
  const [width, height] = (item.size || []).map(Number);
  return (
    '<figure class="' +
    className +
    '"' +
    (style ? ' style="' + style + '"' : "") +
    '><a class="glass-zoom" href="' +
    escapeHTML(src) +
    '" data-zoom aria-label="' +
    escapeHTML(item.alt) +
    ' (원본 크기로 보기)"><img src="' +
    escapeHTML(src) +
    '" alt="' +
    escapeHTML(item.alt) +
    '" width="' +
    width +
    '" height="' +
    height +
    '" decoding="async" /></a></figure>'
  );
}

// Cards stacked in the stage. While a step is pinned, scrolling brings them to the
// front one at a time; the front card fills the stage, whole. A corner card pops
// in at the lower right over the card before it instead of replacing it.
function renderStack(visual) {
  return (
    '<div class="stack">' +
    visual.items
      .map((item, index) => {
        const style = "--d:" + index + ";--ad:" + index;
        if (item.diagram)
          return (
            '<div class="glass stack-card stack-diagram" role="img" aria-label="' +
            escapeHTML(item.alt) +
            '" style="' +
            style +
            '">' +
            renderColumns(item.diagram) +
            "</div>"
          );
        const corner = Number(item.corner) || 0;
        const [width, height] = (item.size || []).map(Number);
        return glassImage(
          item,
          "glass stack-card" +
            (corner ? " is-corner" : "") +
            (item.enter === "corner" ? " from-corner" : ""),
          style +
            (corner
              ? ";--corner-w:" +
                corner +
                "%;--ratio:" +
                width +
                " / " +
                height +
                ";--natural:" +
                width +
                "px"
              : ""),
        );
      })
      .join("") +
    "</div>"
  );
}

// Columns joined by arrows: titles on the first row, nodes on the second.
function renderColumns(visual) {
  const { columns } = visual;
  const parts = [];
  columns.forEach((column, index) => {
    const track = index * 2 + 1;
    if (index)
      parts.push(
        '<span class="darrow" aria-hidden="true" data-col="' +
          index +
          '" style="grid-row:2;grid-column:' +
          (track - 1) +
          '"></span>',
      );
    parts.push(
      '<span class="dcol-title" data-col="' +
        index +
        '" style="grid-row:1;grid-column:' +
        track +
        '">' +
        escapeHTML(column.title) +
        "</span>",
    );
    parts.push(
      '<div class="dcol-body" data-col="' +
        index +
        '" style="grid-row:2;grid-column:' +
        track +
        '">' +
        column.nodes.map((node) => diagramNode(node, column.mono)).join("") +
        "</div>",
    );
  });
  return (
    '<div class="diagram diagram-columns" style="grid-template-columns:' +
    columns.map(() => "minmax(0, 1fr)").join(" 34px ") +
    '">' +
    parts.join("") +
    "</div>"
  );
}

const renderVisual = (visual) =>
  visual.type === "stack" ? renderStack(visual) : renderColumns(visual);


// Each image in a step's stack gets its own share of the scroll track.
const pipelineUnits = (() => {
  const counts = siteData.tool.flow.map((step) =>
    Math.max(1, step.visual.type === "stack" ? step.visual.items.length : 1),
  );
  const starts = counts.map((_, index) =>
    counts.slice(0, index).reduce((sum, count) => sum + count, 0),
  );
  return { counts, starts, total: counts.reduce((sum, count) => sum + count, 0) };
})();

function renderPipeline() {
  const flow = siteData.tool.flow;
  const number = (index) => String(index + 1).padStart(2, "0");
  $("#research-pipeline").style.setProperty("--flow-steps", flow.length);
  $("#research-pipeline").style.setProperty("--flow-units", pipelineUnits.total);
  $("#research-pipeline").classList.add("is-ready");
  $("#tool-flow").innerHTML = flow
    .map(
      (step, index) =>
        '<li style="--step-index:' +
        index +
        '"><button class="pipeline-step" type="button" id="flow-' +
        escapeHTML(step.id) +
        '" data-pipeline-step="' +
        escapeHTML(step.id) +
        '" aria-controls="pipeline-' +
        escapeHTML(step.id) +
        '"><span class="step-node" aria-hidden="true">' +
        number(index) +
        '</span><span class="step-title">' +
        escapeHTML(step.title) +
        "</span></button>" +
        (index < flow.length - 1
          ? '<span class="step-connector" aria-hidden="true"></span>'
          : "") +
        "</li>",
    )
    .join("");
  $("#pipeline-stage").innerHTML = flow
    .map(
      (step, index) =>
        '<section class="stage-panel" id="pipeline-' +
        escapeHTML(step.id) +
        '" aria-labelledby="stage-title-' +
        escapeHTML(step.id) +
        '"><header class="stage-head"><span class="stage-index" aria-hidden="true">' +
        number(index) +
        '</span><h3 class="stage-title" id="stage-title-' +
        escapeHTML(step.id) +
        '">' +
        escapeHTML(step.title) +
        '</h3><p class="stage-caption">' +
        escapeHTML(step.caption) +
        "</p></header>" +
        renderVisual(step.visual) +
        "</section>",
    )
    .join("");
}

function renderAchievements() {
  const { stats, awards } = siteData.achievements;
  $("#achievement-stats").innerHTML = stats
    .map((stat) => {
      const logo = localAsset(stat.logo);
      const mark = logo
        ? '<span class="stat-mark' +
          (stat.plate ? " has-plate" : "") +
          '"><img class="stat-logo" src="' +
          escapeHTML(logo) +
          '" alt="' +
          escapeHTML(stat.label || stat.mark) +
          '" /></span>'
        : '<span class="stat-mark stat-wordmark">' +
          escapeHTML(stat.mark) +
          "</span>";
      const count = String(stat.count);
      const plus = count.endsWith("+");
      return (
        '<li class="stat" data-reveal>' +
        mark +
        '<span class="stat-count"><span class="stat-number">' +
        escapeHTML(plus ? count.slice(0, -1) : count) +
        (plus ? '<span class="accent">+</span>' : "") +
        "</span>" +
        (stat.unit
          ? '<span class="stat-unit">' + escapeHTML(stat.unit) + "</span>"
          : "") +
        "</span></li>"
      );
    })
    .join("");
  // "KRW 300,000" shows the currency code smaller in front of the figure.
  const amount = (value) => {
    const [, currency, figure] = String(value).match(/^([A-Z]{3})\s+(.+)$/) || [];
    return currency
      ? '<span class="award-currency">' +
          escapeHTML(currency) +
          "</span>" +
          escapeHTML(figure)
      : escapeHTML(value);
  };
  $("#award-list").innerHTML = awards
    .map(
      (award) =>
        '<li class="award" data-reveal><p class="award-amount">' +
        amount(award.amount) +
        '</p><h4 class="award-title">' +
        escapeHTML(award.title) +
        "</h4>" +
        (award.prize
          ? '<p class="award-prize">' + escapeHTML(award.prize) + "</p>"
          : "") +
        "</li>",
    )
    .join("");
}

renderCopy();
renderTeam();
renderPipeline();
renderAchievements();

// Motion is event-driven. Ambient CSS loops pause outside the viewport.
const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const motionButtons = $$(".motion-toggle");
const hero = $(".hero");
const heroArt = $(".hero-art");
const windowStage = $(".window-stage");
const siteHeader = $(".site-header");
const toolFlow = $(".tool-flow");
const pipelineScroll = $(".pipeline-scroll");
const pipelineSticky = $(".pipeline");
const pipelineSteps = $$("[data-pipeline-step]");
const pipelinePanels = $$(".stage-panel");
const flowItems = $$(".tool-flow li");
const stackCards = pipelinePanels.map((panel) => $$(".stack-card", panel));
let activePipelineIndex = -1;
const navLinks = $$(".main-nav a");
const sections = navLinks
  .map((link) => $(link.getAttribute("href")))
  .filter(Boolean);
let motionPreference = null;
try {
  motionPreference = localStorage.getItem("trace-motion");
} catch {
  /* Optional storage. */
}
const motionEnabled = () =>
  !reducedMotion.matches && motionPreference !== "off";
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
let revealObserver;
let frame = 0;
let scrollDirty = true;
let pointerDirty = false;
let pointerSurface = null;
let pointerPosition = { x: 0, y: 0 };

// Wrap existing heading nodes, retaining text, emphasis and accessible names.
$$(".section-heading h2").forEach((heading) => {
  const lines = [];
  let nodes = [];
  const addLine = () => {
    if (!nodes.some((node) => node.textContent.trim())) {
      nodes = [];
      return;
    }
    const line = document.createElement("span");
    const inner = document.createElement("span");
    line.className = "heading-line";
    line.style.setProperty("--line-index", lines.length);
    inner.append(...nodes);
    line.append(inner);
    lines.push(line);
    nodes = [];
  };
  [...heading.childNodes].forEach((node) => {
    if (node.nodeName === "BR") addLine();
    else nodes.push(node);
  });
  addLine();
  heading.replaceChildren(...lines);
});
$$(".team-member").forEach((element, index) =>
  element.style.setProperty("--reveal-delay", index * 85 + "ms"),
);
$$(".stat, .award").forEach((element, index) =>
  element.style.setProperty("--reveal-delay", (index % 4) * 90 + "ms"),
);
$$(".award").forEach((element, index) =>
  element.style.setProperty("--award-index", index),
);

function updateScroll() {
  const viewport = window.innerHeight;
  const scrollRange = root.scrollHeight - viewport;
  const heroRect = hero.getBoundingClientRect();
  const artRect = windowStage.getBoundingClientRect();
  heroArt.style.setProperty(
    "--ambient-state",
    motionEnabled() &&
      !document.hidden &&
      artRect.bottom > siteHeader.offsetHeight &&
      artRect.top < viewport
      ? "running"
      : "paused",
  );
  // The step follows the scroll position, with or without motion.
  updatePipeline();

  if (motionEnabled()) {
    const amount = clamp(-heroRect.top / Math.max(1, heroRect.height * 0.65));
    const smallScreen = window.innerWidth <= 560;
    heroArt.style.setProperty(
      "--art-y",
      amount * (smallScreen ? 30 : 95) + "px",
    );
    heroArt.style.setProperty(
      "--scroll-spread",
      amount * (smallScreen ? 21 : 42) + "px",
    );
    heroArt.style.setProperty("--scroll-turn", amount * 43 + "deg");
    heroArt.style.setProperty("--scroll-roll", amount * 23 + "deg");
    heroArt.style.setProperty("--art-scale", 1 - amount * 0.14);
    hero.style.setProperty(
      "--title-x",
      amount * (smallScreen ? 12 : 38) + "px",
    );
    hero.style.setProperty(
      "--title-y",
      amount * (smallScreen ? 18 : 45) + "px",
    );
  }

  // The final short section may never reach the normal activation line.
  const atPageEnd = scrollRange > 0 && window.scrollY >= scrollRange - 2;
  const current = atPageEnd
    ? sections.at(-1)
    : sections
        .filter(
          (section) =>
            section.getBoundingClientRect().top <=
            Math.max(140, viewport * 0.3),
        )
        .at(-1);
  navLinks.forEach((link) => {
    if (current && link.hash === "#" + current.id)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function updatePointer() {
  if (!pointerSurface || !motionEnabled() || !finePointer.matches) return;
  const rect = pointerSurface.getBoundingClientRect();
  const x = clamp(
    ((pointerPosition.x - rect.left) / rect.width) * 2 - 1,
    -1,
    1,
  );
  const y = clamp(
    ((pointerPosition.y - rect.top) / rect.height) * 2 - 1,
    -1,
    1,
  );
  pointerSurface.style.setProperty("--pointer-x", (x + 1) * 50 + "%");
  pointerSurface.style.setProperty("--pointer-y", (y + 1) * 50 + "%");
  if (pointerSurface === heroArt) {
    pointerSurface.style.setProperty("--aim-x", x * 18 + "deg");
    pointerSurface.style.setProperty("--aim-y", y * -15 + "deg");
  } else {
    pointerSurface.style.setProperty(
      "--tilt-axis",
      -y + " " + (x || 0.001) + " 0",
    );
    pointerSurface.style.setProperty(
      "--tilt-angle",
      Math.hypot(x, y) * 1.3 + "deg",
    );
  }
}

function scheduleFrame() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (scrollDirty) {
      scrollDirty = false;
      updateScroll();
    }
    if (pointerDirty) {
      pointerDirty = false;
      updatePointer();
    }
  });
}

function requestScrollUpdate() {
  scrollDirty = true;
  scheduleFrame();
}

function clearPointer() {
  if (!pointerSurface) return;
  pointerSurface.classList.remove("is-pointer-active");
  [
    "--pointer-x",
    "--pointer-y",
    "--aim-x",
    "--aim-y",
    "--tilt-axis",
    "--tilt-angle",
  ].forEach((property) => pointerSurface.style.removeProperty(property));
  pointerSurface = null;
  pointerDirty = false;
}

$$("[data-pointer-surface]").forEach((surface) => {
  surface.addEventListener(
    "pointermove",
    (event) => {
      if (
        !motionEnabled() ||
        !finePointer.matches ||
        event.pointerType === "touch"
      )
        return;
      if (pointerSurface !== surface) {
        clearPointer();
        pointerSurface = surface;
        surface.classList.add("is-pointer-active");
      }
      pointerPosition = { x: event.clientX, y: event.clientY };
      pointerDirty = true;
      scheduleFrame();
    },
    { passive: true },
  );
  surface.addEventListener("pointerleave", () => {
    if (pointerSurface === surface) clearPointer();
  });
  surface.addEventListener("pointercancel", clearPointer);
});

function configureMotion() {
  revealObserver?.disconnect();
  clearPointer();
  const enabled = motionEnabled();
  const canReveal = enabled && "IntersectionObserver" in window;
  root.classList.toggle("motion-enabled", enabled);
  root.classList.toggle("reveal-ready", canReveal);
  root.classList.toggle("motion-disabled", !enabled);
  motionButtons.forEach((button) => {
    button.hidden = false;
    button.disabled = reducedMotion.matches;
    button.textContent = reducedMotion.matches
      ? "시스템: 모션 줄임"
      : enabled
        ? "모션 끄기"
        : "모션 켜기";
    button.setAttribute("aria-pressed", String(!enabled));
    button.setAttribute(
      "aria-label",
      reducedMotion.matches
        ? "운영체제의 모션 줄이기 설정 적용 중"
        : enabled
          ? "스크롤·호버 모션 끄기"
          : "스크롤·호버 모션 켜기",
    );
  });
  if (!enabled) {
    [
      "--art-y",
      "--scroll-spread",
      "--scroll-turn",
      "--scroll-roll",
      "--art-scale",
    ].forEach((property) => heroArt.style.removeProperty(property));
    ["--title-x", "--title-y"].forEach((property) =>
      hero.style.removeProperty(property),
    );
  }
  if (canReveal) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
    );
    $$("[data-reveal]").forEach((element) => {
      // Re-enabling motion never hides content the reader has already passed.
      if (
        element.getClientRects().length &&
        element.getBoundingClientRect().top < window.innerHeight - 24
      )
        element.classList.add("is-visible");
      if (!element.classList.contains("is-visible"))
        revealObserver.observe(element);
    });
  }
  requestScrollUpdate();
}

// The pipeline pins while its track scrolls past. Every image owns an equal share
// of the track, so a step with three images stays three times as long. The step
// buttons scroll to their first image, so touch, keyboard and screen-reader users
// reach every step without hover.
function pipelineTrack() {
  const top = parseFloat(getComputedStyle(pipelineSticky).top) || 0;
  return {
    top,
    range: Math.max(1, pipelineScroll.offsetHeight - pipelineSticky.offsetHeight),
  };
}

// Bring one card of a step's stack to the front; the rest sit behind, offset.
// Corner cards show over the last full card once reached and leave it in place.
function showStackCard(step, front) {
  const cards = stackCards[step] || [];
  let base = Math.min(front, cards.length - 1);
  while (base > 0 && cards[base].classList.contains("is-corner")) base -= 1;
  cards.forEach((card, index) => {
    if (card.classList.contains("is-corner")) {
      card.classList.toggle("is-shown", index > base && index <= front);
      return;
    }
    const offset = index - base;
    card.style.setProperty("--d", offset);
    card.style.setProperty("--ad", Math.abs(offset));
    card.classList.toggle("is-front", offset === 0);
    card.classList.toggle("is-upcoming", offset > 0);
  });
}

function showPipelineStep(index) {
  if (index === activePipelineIndex) return;
  activePipelineIndex = index;
  pipelineSteps.forEach((step, stepIndex) => {
    const item = step.closest("li");
    item.classList.toggle("is-selected", stepIndex === index);
    item.classList.toggle("is-done", stepIndex < index);
    if (stepIndex === index) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  });
  pipelinePanels.forEach((panel, panelIndex) =>
    panel.classList.toggle("is-active", panelIndex === index),
  );
}

function updatePipeline() {
  const { top, range } = pipelineTrack();
  const { counts, starts, total } = pipelineUnits;
  const progress = clamp((top - pipelineScroll.getBoundingClientRect().top) / range);
  const unit = Math.min(total - 1, Math.floor(progress * total));
  let step = 0;
  while (step < starts.length - 1 && unit >= starts[step + 1]) step += 1;
  showPipelineStep(step);
  showStackCard(step, unit - starts[step]);
  flowItems.forEach((item, index) =>
    item.style.setProperty(
      "--segment-progress",
      clamp((progress * total - starts[index]) / counts[index]).toFixed(3),
    ),
  );
}

function scrollToPipelineStep(index) {
  const { top, range } = pipelineTrack();
  const start =
    window.scrollY + pipelineScroll.getBoundingClientRect().top - top;
  window.scrollTo({
    top: start + ((pipelineUnits.starts[index] + 0.5) / pipelineUnits.total) * range,
    behavior: motionEnabled() ? "smooth" : "instant",
  });
  requestScrollUpdate();
}

pipelineSteps.forEach((step, index) =>
  step.addEventListener("click", () => scrollToPipelineStep(index)),
);
toolFlow.addEventListener("keydown", (event) => {
  const moves = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  const current = pipelineSteps.indexOf(document.activeElement);
  if (current < 0) return;
  let next = null;
  if (event.key in moves)
    next = Math.min(
      pipelineSteps.length - 1,
      Math.max(0, current + moves[event.key]),
    );
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = pipelineSteps.length - 1;
  if (next === null) return;
  event.preventDefault();
  pipelineSteps[next].focus();
  scrollToPipelineStep(next);
});
showPipelineStep(0);
stackCards.forEach((_, step) => showStackCard(step, 0));

// Screenshots open at full size in a dialog, so small screens can read them.
const zoomDialog = $("#zoom-dialog");
const zoomImage = $("#zoom-image");
document.addEventListener("click", (event) => {
  const link = event.target.closest?.("[data-zoom]");
  if (!link || !zoomDialog?.showModal) return;
  event.preventDefault();
  const image = link.querySelector("img");
  zoomImage.src = link.href;
  zoomImage.alt = image?.alt || "";
  zoomDialog.showModal();
});
zoomDialog?.addEventListener("click", (event) => {
  // A click on the backdrop or the close button dismisses it.
  if (event.target === zoomDialog || event.target.closest("[data-zoom-close]"))
    zoomDialog.close();
});

motionButtons.forEach((button) =>
  button.addEventListener("click", () => {
    motionPreference = motionEnabled() ? "off" : "on";
    try {
      localStorage.setItem("trace-motion", motionPreference);
    } catch {
      /* Optional storage. */
    }
    configureMotion();
  }),
);
reducedMotion.addEventListener("change", configureMotion);
finePointer.addEventListener("change", clearPointer);
window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate, { passive: true });
window.addEventListener("load", requestScrollUpdate, { once: true });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearPointer();
  requestScrollUpdate();
});
if ("ResizeObserver" in window)
  new ResizeObserver(requestScrollUpdate).observe(document.body);
document.fonts?.ready.then(requestScrollUpdate);
document.addEventListener("focusin", (event) => {
  event.target.closest?.("[data-reveal]")?.classList.add("is-visible");
});
configureMotion();
