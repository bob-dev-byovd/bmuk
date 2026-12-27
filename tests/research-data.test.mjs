import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { siteData } from "../data.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("the page runs hero, intro, pipeline, achievements, then team", async () => {
  const html = await read("../index.html");
  const sections = [...html.matchAll(/<section\b([\s\S]*?)>/g)].map((match) => {
    return match[1].match(/\bid="([^"]+)"/)?.[1] ?? "hero";
  });
  assert.deepEqual(sections, ["hero", "intro", "results", "achievements", "team"]);
  const nav = html.match(/<nav class="main-nav"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual(
    [...nav.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]),
    sections.slice(1),
  );
  assert.equal(siteData.title, "BYOVDOps · Autonomous AI-Agent Pipeline for BYOVD Analysis & PoC Generation");
});

test("GitHub shortcuts are gone from the page and the data", async () => {
  const [html, app] = await Promise.all([read("../index.html"), read("../app.js")]);
  assert.doesNotMatch(html, /github\.com|data-repository|header-source/);
  assert.doesNotMatch(app, /data-repository|siteData\.repository/);
  assert.equal(siteData.repository, undefined);
  assert.ok(!(html + app + JSON.stringify(siteData)).includes("BYOVD-Killer"));
});

test("Reports and Contact Us are removed", async () => {
  const [html, app, css] = await Promise.all([
    read("../index.html"),
    read("../app.js"),
    read("../styles.css"),
  ]);
  assert.equal(siteData.disclosures, undefined);
  assert.equal(siteData.contact, undefined);
  assert.doesNotMatch(html, /id="disclosures"|id="contact"|Reports|Contact Us/);
  assert.doesNotMatch(app, /renderDisclosures|renderContact/);
  assert.doesNotMatch(css, /\.disclosure|\.record-|\.contact-/);
});

test("team emails stay in order; the lead reads PM and the rest read Member", () => {
  assert.deepEqual(
    siteData.team.map(({ name, role, email }) => [name, role, email]),
    [
      ["김태우", "PM", "dlaha171@gmail.com"],
      ["심준호", "Member", "lucas0712@naver.com"],
      ["안유정", "Member", "yujeong_0720@naver.com"],
      ["황연우", "Member", "yeonwoo040323@gmail.com"],
    ],
  );
});

test("team cards start with the name without a numbered prefix", async () => {
  const app = await read("../app.js");
  const teamRenderer = app.slice(
    app.indexOf("function renderTeam()"),
    app.indexOf("function diagramNode("),
  );
  assert.doesNotMatch(teamRenderer, /member-number|padStart/);
  // An empty role still takes its line, so emails line up across cards.
  assert.ok(teamRenderer.includes(`'<p class="member-role"' +`));
  assert.doesNotMatch(teamRenderer, /member\.role\s*\?\s*'<p class="member-role">/);
  assert.ok(
    teamRenderer.includes(
      '<li class="team-member" data-reveal data-pointer-surface="card"><h3>',
    ),
  );
});

test("the hero shows BYOVDOps on one line with the subtitle and no eyebrow", async () => {
  const html = await read("../index.html");
  assert.deepEqual(siteData.hero, {
    title: "BYOVD",
    accent: "Ops",
    subtitle: "Autonomous AI-Agent Pipeline for BYOVD Analysis & PoC Generation",
  });
  const hero = html.match(/<section class="hero[\s\S]*?<\/section>/)[0];
  // No whitespace between the halves, or the browser would render a gap.
  assert.ok(
    hero.includes(
      '<span data-copy="hero.title">BYOVD</span><em data-copy="hero.accent">Ops</em>',
    ),
  );
  assert.ok(!hero.includes("<br"));
  assert.match(
    hero,
    /<p class="hero-subtitle" data-copy="hero.subtitle">\s*Autonomous AI-Agent Pipeline for BYOVD Analysis &amp; PoC Generation\s*<\/p>/,
  );
  assert.ok(!hero.includes("eyebrow"));
  assert.ok(!html.includes("BOB EXPLOIT DEV"));
  const footer = hero.match(/<div class="hero-footer">([\s\S]*?)<\/div>/)[1];
  assert.ok(footer.includes("hero-motion-toggle"));
});

test("header and footer brand show Driver with a green Lance", async () => {
  const html = await read("../index.html");
  const header = html.match(/<header\b[\s\S]*?<\/header>/)[0];
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.equal(siteData.name, "BYOVDOps");
  for (const part of [header, footer]) {
    assert.match(part, /data-copy="hero.title">BYOVD<\/span/);
    assert.match(part, /class="accent" data-copy="hero.accent">Ops<\/span/);
  }
  assert.match(
    footer,
    /<p data-copy="hero.subtitle">Autonomous AI-Agent Pipeline for BYOVD Analysis &amp; PoC Generation<\/p>/,
  );
  assert.ok(!html.includes("근거를 남기는"));
  assert.ok(!html.includes("BMUK"));
  assert.ok(header.includes('class="brand-window"'));
  assert.equal([...header.matchAll(/class="brand-window-pane"/g)].length, 4);
});

test("the intro keeps its wording, laid out as a lead, a 1. 2. list and a closing note", async () => {
  const [html, css, app] = await Promise.all([read("../index.html"), read("../styles.css"), read("../app.js")]);
  const phrase = "가정합니다. 이는 일반 사용자 권한의 공격자가";
  assert.ok(siteData.intro.paragraphs[1].includes(phrase));
  assert.ok(html.includes(phrase));
  assert.ok(siteData.intro.closing.startsWith("BYOVDOps는"));
  assert.ok(!(await read("../index.html")).includes("DriverLance"));
  assert.ok(!JSON.stringify(siteData).includes("DriverLance"));
  const intro = html.slice(html.indexOf('id="intro"'), html.indexOf('id="results"'));
  assert.ok(intro.includes('<p class="intro-lead" data-copy="intro.paragraphs.0">'));
  assert.equal([...intro.matchAll(/<li data-copy="intro\.criteria\.\d">/g)].length, 2);
  assert.ok(intro.includes('class="intro-closing" data-copy-rich="intro.closing"'));
  assert.match(css, /\.intro-criteria li::before \{\n  content: counter\(criteria\) "\.";/);
  // No accent bar down the side of the closing note.
  assert.doesNotMatch(css.match(/\n\.intro-closing \{[^}]*\}/)[0], /border-left/);
  assert.match(css, /\.intro-section \.section-heading \{\n  position: sticky;/);
  // The closing note marks the product name and arrows without changing the text.
  assert.ok(app.includes("[data-copy-rich]"));
  assert.ok(app.includes('<span class="intro-arrow">→</span>'));
});

test("the pipeline steps by scrolling, not hover: a pinned component over a scroll track", async () => {
  const [html, app, css] = await Promise.all([
    read("../index.html"),
    read("../app.js"),
    read("../styles.css"),
  ]);
  assert.deepEqual(
    siteData.tool.flow.map(({ id, title }) => [id, title]),
    [
      ["classify", "Classify"],
      ["analyze", "Analyze"],
      ["verify", "Verify"],
      ["poc", "PoC"],
    ],
  );
  const pipeline = html.slice(
    html.indexOf('id="research-pipeline"'),
    html.indexOf('id="achievements"'),
  );
  assert.ok(html.includes('<div class="pipeline-scroll" id="research-pipeline">'));
  assert.ok(pipeline.includes('<div class="pipeline" data-reveal>'));
  assert.ok(pipeline.includes('id="tool-flow"') && pipeline.includes('id="pipeline-stage"'));
  // Pinned while the track scrolls; the track only grows once JavaScript has rendered.
  assert.match(css, /\.pipeline \{[^}]*position: sticky;/);
  // Every image gets its own share of the track.
  assert.match(css, /\.pipeline-scroll\.is-ready \{[^}]*height: calc\(100svh \+ \(var\(--flow-units, 4\) - 1\) \* 52svh\);/);
  assert.ok(app.includes("const pipelineUnits ="));
  // The stage box is sized to the screenshots; the step list has no box; the pair is centred.
  assert.match(css, /\.pipeline \{[^}]*grid-template-columns: minmax\(0, 860px\) 210px;[^}]*justify-content: center;/);
  assert.match(css, /\.pipeline-stage \{[^}]*border: 1px solid var\(--line\);[^}]*background: var\(--surface\);/);
  assert.doesNotMatch(css.match(/\n\.pipeline \{[^}]*\}/)[0], /border|background/);
  assert.match(css, /grid-template-areas: "stage steps";/);
  for (const marker of ["function updatePipeline()", "function scrollToPipelineStep(", 'aria-current", "step"', "updatePipeline();"]) {
    assert.ok(app.includes(marker), marker);
  }
  // No hover selection and no tab semantics left over from the hover version.
  const interaction = app.slice(app.indexOf("function pipelineTrack()"), app.indexOf("showPipelineStep(0);"));
  assert.doesNotMatch(interaction, /pointermove|mouseenter|pointerenter/);
  assert.doesNotMatch(html + app, /role="tablist"|role="tab"|Hover or tap to explore/);
  // Steps show numbers and titles only.
  for (const step of siteData.tool.flow) assert.equal(step.label, undefined, step.id);
  assert.doesNotMatch(app + css, /step-label/);
  assert.equal(siteData.tool.name, undefined);
  assert.doesNotMatch(html + app, /PYTHON · AGENTS · C17|GitHub에서 도구 보기/);
});

test("steps show cards whole, one at a time: screenshots, and Verify's diagram before its capture", async () => {
  assert.deepEqual(
    siteData.tool.flow.map((step) => step.caption),
    [
      "패키지 내부 드라이버와 의존 파일들을 식별하고, 자체 분류 엔진을 통해 후속 작업에 따라 분류합니다.",
      "분류마다 다른 분석 전략을 채택하며, 각 작업 단위는 특화된 서브에이전트로 수행합니다.",
      "PoC 모듈 위에 드라이버별 코드만 얹어, 가상 환경에서 실제 영향을 확인합니다.",
      "단독으로 빌드되는 PoC 코드와 보고서를 작성합니다.",
    ],
  );
  const [classify, analyze, verify, poc] = siteData.tool.flow;
  for (const step of siteData.tool.flow) assert.equal(step.visual.type, "stack", step.id);
  const names = (visual) =>
    visual.items.map((item) => (item.diagram ? "diagram" : item.src.split("/").pop()));
  assert.deepEqual(names(classify.visual), ["classify-overview.png", "classify-drivers.png"]);
  assert.deepEqual(names(analyze.visual), ["analyze-memory-analyst.png", "analyze-bugcheck.png"]);
  assert.deepEqual(names(verify.visual), ["diagram", "verify-verifier.png"]);
  assert.deepEqual(names(poc.visual), ["poc-report.png", "poc-sequence.png"]);
  const diagram = verify.visual.items[0].diagram;
  assert.deepEqual(
    diagram.columns.map((column) => column.title),
    ["CODE", "VM", "ATTEST"],
  );
  assert.deepEqual(
    diagram.columns[0].nodes.map((node) => [node.text, node.sub]),
    [
      ["impl.c", "개념증명코드"],
      ["byovd-core", "PoC 모듈"],
    ],
  );
  // Classify and Verify bring their second card in from the lower right (it still
  // takes the front); PoC's sequence diagram stays smaller over the report;
  // Analyze keeps the plain deck.
  assert.deepEqual(
    siteData.tool.flow.map((step) =>
      step.visual.items.map((item) => item.corner ?? item.enter ?? "-"),
    ),
    [
      ["-", "corner"],
      ["-", "-"],
      ["-", "corner"],
      ["-", 76],
    ],
  );
  assert.ok(!JSON.stringify(siteData).includes("C17"));
  // The flat class-count strip is left out.
  assert.ok(!JSON.stringify(siteData).includes("classify-counts"));
  // Whole captures only: no crop, and the recorded size matches the file.
  const images = siteData.tool.flow.flatMap((step) => step.visual.items.filter((item) => item.src));
  assert.equal(images.length, 7);
  for (const item of images) {
    const bytes = await readFile(new URL("../" + item.src.slice(2), import.meta.url));
    assert.equal(bytes.readUInt32BE(16), item.size[0], item.src);
    assert.equal(bytes.readUInt32BE(20), item.size[1], item.src);
    for (const key of ["crop", "m", "x", "y", "w", "shot"]) assert.equal(item[key], undefined, item.src + " " + key);
    assert.ok(item.alt.length > 8, item.src);
  }
  assert.ok(verify.visual.items[0].alt.length > 8);
});

test("the front screenshot shows whole and sharp in a glass card; others wait behind", async () => {
  const [css, app, html] = await Promise.all([read("../styles.css"), read("../app.js"), read("../index.html")]);
  const glass = css.match(/\n\.glass \{[^}]*\}/)[0];
  assert.doesNotMatch(glass, /padding|border:|backdrop-filter|filter:|aspect-ratio/);
  assert.match(css, /\.glass::after \{[^}]*inset 0 0 0 1px rgb\(255 255 255 \/ 11%\)/);
  // Never upscaled past its own pixels, never cropped: fits the stack box whole.
  assert.match(css, /\.glass img \{\n  display: block;\n  width: auto;\n  max-width: 100%;\n  height: auto;\n\}/);
  assert.match(css, /\.stack-card img \{\n  max-height: var\(--stack-h\);\n\}/);
  assert.match(css, /\.stack > \.stack-card\.is-front \{\n  opacity: 1;\n  transform: none;\n\}/);
  assert.ok(app.includes("function showStackCard("));
  // Corner cards slide in from the lower right and leave the card behind in place.
  assert.match(css, /\.stack > \.stack-card\.is-corner \{[^}]*inset: auto 0 0 auto;[^}]*transform: translate\(64px, 56px\) scale\(0\.94\);/);
  assert.match(css, /\.stack > \.stack-card\.is-corner\.is-shown \{[^}]*transform: none;/);
  assert.ok(app.includes('classList.toggle("is-shown"'));
  assert.match(css, /\.stack > \.stack-card\.from-corner \{\n  inset: auto 0 0 auto;\n  margin: 0;/);
  assert.match(css, /\.stack > \.stack-card\.from-corner\.is-upcoming \{[^}]*transform: translate\(38%, 34%\) scale\(0\.55\);/);
  assert.ok(app.includes('classList.toggle("is-upcoming", offset > 0)'));
  assert.ok(app.includes("stack-card stack-diagram"));
  assert.doesNotMatch(app + css, /cropVars|var\(--iw\)|\.collage|\.shot/);
  // Tap or click opens the capture at full size.
  assert.match(html, /<dialog class="zoom-dialog" id="zoom-dialog"/);
  assert.ok(app.includes("zoomDialog.showModal()"));
  assert.ok(app.includes('data-zoom aria-label="'));
  await assert.rejects(readFile(new URL("../assets/pipeline/poc-job.png", import.meta.url)));
});

test("the reading progress bar at the top is gone", async () => {
  const [html, app, css] = await Promise.all([
    read("../index.html"),
    read("../app.js"),
    read("../styles.css"),
  ]);
  assert.doesNotMatch(html + app + css, /reading-progress/);
});

test("Achievements: CVE and KISA logos with counts and a small 건, then awards", async () => {
  const [html, app, css] = await Promise.all([
    read("../index.html"),
    read("../app.js"),
    read("../styles.css"),
  ]);
  assert.ok(html.includes('<h2 id="achievements-title">Achievements<span class="accent">.</span></h2>'));
  assert.deepEqual(
    siteData.achievements.stats.map(({ id, count, unit, logo }) => [id, count, unit, logo]),
    [
      ["cve", "7", "건", "./assets/logos/cve.svg"],
      ["kve", "6", "건", "./assets/logos/kisa.png"],
      ["zero-day", "120+", "건", undefined],
    ],
  );
  assert.match(
    css,
    /\.achievement-stats \{\n  display: grid;\n  grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/,
  );
  // The unit sits on the number's baseline, in smaller type.
  assert.match(css, /\.stat-count \{\n  display: flex;\n  align-items: baseline;/);
  assert.ok(app.includes('<span class="stat-unit">'));
  assert.deepEqual(siteData.achievements.awards, [
    { title: "Bug Bounty", prize: "Total rewards", amount: "$2,700" },
    { title: "마포 청년 창업 아이디어 경진대회", prize: "장려상 · 마포구청장상", amount: "KRW 300,000" },
    { title: "SW 창업 아이디어 공모전", prize: "장려상 · 한양대학교 총장상", amount: "KRW 500,000" },
    { title: "고려대학교 창업동아리 선정", amount: "KRW 500,000" },
  ]);
  assert.doesNotMatch(JSON.stringify(siteData.achievements), /원/);
  // A neon-green glow that fades into the black page (no light box); cards cut
  // top-right and bottom-left at 45 degrees, round the other corners, stay
  // translucent and get a periodic left-to-right sheen.
  assert.match(css, /\.awards::before \{[^}]*inset: 0 calc\(50% - 50vw\);[^}]*radial-gradient\(\s*ellipse 38% 58% at 0% 60%,\s*rgb\(170 245 80 \/ 55%\)/);
  assert.match(css, /mask-image: linear-gradient\(180deg, transparent, #000 26%, #000 74%, transparent\);/);
  assert.doesNotMatch(css, /#f2ffd8|#ddff9e/);
  const card = css.match(/\n\.award \{[^}]*\}/)[0];
  assert.match(card, /border-radius: 16px;/);
  assert.match(card, /clip-path: polygon\(\s*0 0,\s*calc\(100% - var\(--cut\)\) 0,\s*100% var\(--cut\),\s*100% 100%,\s*var\(--cut\) 100%,\s*0 calc\(100% - var\(--cut\)\)\s*\);/);
  assert.match(card, /rgb\(255 255 255 \/ 17%\)/);
  assert.match(css, /@keyframes award-sheen \{\n  0% \{\n    transform: translateX\(-120%\);/);
  // Light type on the dark glass; amounts in the accent colour.
  assert.match(css, /\.award-title \{[^}]*color: #fff;/);
  assert.match(css, /\.award-amount \{\n  color: var\(--accent\);/);
  assert.match(css, /\.award-list \{\n  display: grid;\n  grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);/);
  assert.ok(app.includes('<span class="award-currency">'));
  const size = (selector) =>
    Number(
      css.match(
        new RegExp(selector.replace(".", "\\.") + " \\{[^}]*?font-size: (\\d+)px"),
      )[1],
    );
  assert.ok(size(".award-amount") < size(".stat-wordmark"));
  assert.ok(size(".stat-unit") < 24);
});

test("CVE and KISA logos are the official files, unmodified, and ship with every build", async () => {
  const [logo, serve, build] = await Promise.all([
    read("../assets/logos/cve.svg"),
    read("../scripts/serve.mjs"),
    read("../scripts/build.mjs"),
  ]);
  // CVE guidelines: the ® stays visible and the shape and colours are not changed.
  assert.ok(logo.includes(">®</text>"));
  for (const colour of ["#ff7108", "#f9a126", "#fcb614"]) assert.ok(logo.includes(colour));
  assert.equal(Buffer.byteLength(logo), 1946);
  // KISA CI original (initial + English, horizontal), shown on a light plate.
  const kisa = await readFile(new URL("../assets/logos/kisa.png", import.meta.url));
  assert.equal(kisa.length, 68645);
  assert.equal(kisa.readUInt32BE(16), 770);
  assert.equal(kisa.readUInt32BE(20), 284);
  assert.equal(siteData.achievements.stats[1].plate, true);
  // The dev server and build pick up any image data.js points at.
  assert.match(serve, /assets\\\/\(\?:logos\|pipeline\)/);
  assert.ok(build.includes('dataSource.matchAll'));
});

test("numbered section labels and the old evaluation stay gone", async () => {
  const [html, app] = await Promise.all([read("../index.html"), read("../app.js")]);
  assert.doesNotMatch(html, /\d{2} \/ [A-Z]/);
  const pipelineTitle = html.match(/<h2 id="results-title">([\s\S]*?)<\/h2>/)[1];
  assert.ok(pipelineTitle.includes('Pipeline <span class="accent">Overview.</span>'));
  // Section titles end in an accent full stop, like Intro and Awards.
  assert.ok(html.includes('<h2 id="team-title">Our Team<span class="accent">.</span></h2>'));
  // The footer brand has no full stop; the header keeps it.
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.doesNotMatch(footer, /<span class="accent">\.<\/span>/);
  for (const key of ["results", "overview", "implementation", "sources", "limitations", "idea", "classes"]) {
    assert.equal(siteData[key], undefined, key);
  }
  assert.ok(!html.includes("<details"));
  assert.doesNotMatch(
    html + app + JSON.stringify(siteData),
    /PRIMITIVE|UNCLEARED|3,389|이전 분류/,
  );
});

test("the hero uses four Windows panes with an accessible motion switch", async () => {
  const html = await read("../index.html");
  assert.equal([...html.matchAll(/class="window-pane"/g)].length, 4);
  assert.ok(html.includes('data-pointer-surface="windows"'));
  assert.ok(html.includes("hero-motion-toggle"));
  assert.ok(!html.includes("research-knot.png"));
});

test("the legacy invented portfolio samples are not included", () => {
  assert.equal(siteData.projects, undefined);
  assert.equal(siteData.notes, undefined);
});
