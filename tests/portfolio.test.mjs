import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = new URL('../dist/', import.meta.url);
const html = (path) => readFile(new URL(path, root), 'utf8');

test('every page renders dark before scripts run and honors saved light mode in the head', async () => {
  const entries = await readdir(root, { recursive: true });
  for (const entry of entries.filter((name) => name.endsWith('.html'))) {
    const page = await html(entry);
    const head = page.slice(0, page.indexOf('</head>'));
    assert.match(head, /<html[^>]*class="dark"/, entry);
    assert.match(head, /localStorage.getItem\('theme'\) === 'light'/, entry);
    assert.match(page, /aria-label="Dark theme" aria-pressed="true"/, entry);
  }
});

test('the home link reuses the hero portrait and inner pages keep a named link', async () => {
  const home = await html('index.html');
  const thesis = await html('thesis/index.html');
  assert.equal((home.match(/id="profile-photo"/g) || []).length, 1);
  assert.match(home, /class="mark at-intro" href="#top" aria-label="Hakan Duran, back to top"/);
  assert.match(home, /<use href="#profile-photo".*?class="mark-name">Hakan Duran/s);
  assert.match(thesis, /class="mark" href="\/" aria-label="Hakan Duran home"/);
  assert.doesNotMatch(thesis, /href="#profile-photo"/);
});

test('homepage describes completed thesis work and links to the reader', async () => {
  const page = await html('index.html');
  assert.match(page, /Read my master’s thesis/);
  assert.match(page, /Feb 2026 — Mar 2026/);
  assert.match(page, /Mar 2026 — Sep 2026/);
  assert.match(page, /2022 — Expected Feb 2027/);
  assert.match(page, /IT &amp; Automation Working Student/);
  assert.match(page, /href="\/thesis"/);
  assert.doesNotMatch(page, /Conducting Master|thesis collaboration|Feb 2026 — Present/);
});

test('thesis reader has an embedded PDF and visible fallback links', async () => {
  const page = await html('thesis/index.html');
  assert.match(page, /<object[^>]*data="\/files\/hakan-duran-masters-thesis.pdf#view=FitH"/);
  assert.match(page, /type="application\/pdf"/);
  assert.match(
    page,
    /aria-label="Master&#39;s thesis PDF viewer"|aria-label="Master's thesis PDF viewer"/,
  );
  assert.match(page, /Open the PDF directly/);
  assert.match(page, /download="Hakan-Duran-Masters-Thesis.pdf"/);
  assert.match(page, /href="\/files\/hakan-duran-thesis-in-5-minutes.pdf"[^>]*download=/);
  assert.match(page, /September 15, 2026/);
});

test('published PDFs are copied unchanged from public assets into the build', async () => {
  for (const name of [
    'cv.pdf',
    'hakan-duran-masters-thesis.pdf',
    'hakan-duran-thesis-in-5-minutes.pdf',
    'arbeitszeugnis-everstox.pdf',
    'arbeitszeugnis-blickfeld.pdf',
    'reference-infineon.pdf',
  ]) {
    const source = await readFile(new URL(`../public/files/${name}`, import.meta.url));
    const built = await readFile(new URL(`files/${name}`, root));
    assert.equal(built.subarray(0, 5).toString(), '%PDF-');
    assert.deepEqual(built, source);
  }
});

test('blog preserves the old announcement and points to the completed work', async () => {
  const previous = await html('blog/starting-masters-thesis/index.html');
  const current = await html('blog/completed-agentic-llm-thesis/index.html');
  assert.match(previous, /Update — October 2026/);
  assert.match(previous, /href="\/thesis"/);
  assert.match(current, /href="\/thesis"/);
  assert.match(await html('rss.xml'), /completed-agentic-llm-thesis/);
  assert.match(await html('sitemap-0.xml'), /\/thesis/);
});

test('local page links and assets resolve, including the CV on every page', async () => {
  const entries = await readdir(root, { recursive: true });
  for (const entry of entries.filter((name) => name.endsWith('.html'))) {
    const page = await html(entry);
    assert.match(page, /href="\/files\/cv.pdf\?v=2026-12-20"[^>]*download="Hakan-Duran-CV.pdf"/);
    for (const match of page.matchAll(/(?:href|src|data)="(\/(?!\/)[^"]*)"/g)) {
      const pathname = decodeURIComponent(new URL(match[1], 'https://hakanduran.me').pathname);
      if (pathname === '/v1' || pathname.startsWith('/v1/')) continue;
      let target = resolve(root.pathname, `.${pathname}`);
      const info = await stat(target).catch(() => null);
      if (info?.isDirectory()) target = resolve(target, 'index.html');
      assert.ok(await stat(target).catch(() => null), `${entry}: missing ${pathname}`);
    }
  }
});

test('homepage keeps featured work and links to public projects', async () => {
  const home = await html('index.html');
  assert.doesNotMatch(home, /href="\/projects/);
  assert.equal((home.match(/class="case"/g) || []).length, 3);
  for (const repo of [
    'yearbook',
    'ommax-facts-scout',
    'campaign-budget-agent#try-the-demo',
    'hackerrank-orchestrate-october26',
  ]) {
    assert.ok(home.includes('href="https://github.com/hakanduranC/' + repo + '"'));
  }
  assert.ok(home.includes('id="infineon"'));
  assert.ok(home.includes('href="https://commonroad.in.tum.de/"'));
  assert.match(home, /HackerRank Orchestrate/);
});
test('experience and letters can be read without opening a panel', async () => {
  const home = await html('index.html');
  assert.equal((home.match(/class="outcomes"/g) || []).length, 4);
  assert.equal((home.match(/<blockquote/g) || []).length, 3);
  assert.match(home, /fixed an issue in the Perplexity workflow Marketing used/);
  assert.match(home, /helped automate invoice processing for Finance/);
  assert.doesNotMatch(home.replace(/<[^>]*>/g, ''), /lead research/i);
  assert.doesNotMatch(home, /€\s*\d|annual savings/i);
  assert.match(home, /Perplexity/);
  for (const file of ['reference-infineon', 'arbeitszeugnis-everstox', 'arbeitszeugnis-blickfeld']) {
    assert.ok(home.includes('href="/files/' + file + '.pdf"'));
  }
});

test('experience keeps technical detail and a readable list for each employer', async () => {
  const page = await html('index.html');
  const history = page.slice(page.indexOf('id="experience"'), page.indexOf('id="projects"'));
  const jobs = [...history.matchAll(/<article class="position".*?<\/article>/gs)].map(([job]) => job);
  assert.equal(jobs.length, 4);
  for (const [index, minimum] of [5, 5, 4, 3].entries()) {
    const details = jobs[index].split('class="outcomes"')[1];
    assert.ok((details.match(/<li>/g) ?? []).length >= minimum);
    assert.match(details, /<strong>/);
  }
  assert.match(jobs[0], /shared semantic layer/);
  assert.match(jobs[0], /independent SQL queries/);
  assert.match(jobs[1], /Marketing’s existing <strong>Perplexity workflow<\/strong>/);
  assert.match(jobs[1], /Microsoft Intune/);
  assert.match(jobs[2], /Docker workers/);
  assert.match(jobs[3], /REST API endpoints/);
});

test('homepage loads local fonts and a lightweight portrait', async () => {
  const page = await html('index.html');
  assert.doesNotMatch(page, /fonts\.(googleapis|gstatic)\.com/);
  const src = page.match(/<image[^>]+href="(\/_astro\/profile[^"]+\.webp)"/)?.[1];
  assert.ok(src);
  assert.ok((await stat(new URL(src.slice(1), root))).size < 400 * 1024);
});

test('hackathons supplement the original featured work', async () => {
  const home = await html('index.html');
  const work = home.slice(home.indexOf('id="projects"'), home.indexOf('id="hackathons"'));
  for (const title of [
    'Executive Copilot',
    'Marketing &amp; Finance workflows',
    'CommonRoad &amp; ARCH',
    'Yearbook',
    'FlexFit',
  ])
    assert.ok(work.includes(title), title);
  assert.match(work, /href="\/thesis"/);
  const events = home.slice(home.indexOf('id="hackathons"'), home.indexOf('id="education"'));
  assert.equal((events.match(/class="event"/g) || []).length, 5);
  for (const [org, count] of [
    ['HackerRank Orchestrate', 2],
    ['Apart Research', 2],
    ['OMMAX', 1],
  ])
    assert.equal(events.split(org).length - 1, count);
  assert.doesNotMatch(events, /github.com\/hakanduranC\/(ti-forecast|agent-attribution)/);
});

test('the homepage connects AI engineering to evaluation and infrastructure', async () => {
  const page = await html('index.html');
  const hero = page.slice(page.indexOf('class="hero"'), page.indexOf('</section>'));
  assert.match(hero, /<strong>AI Engineer<\/strong>/);
  assert.match(hero, /Computer Engineer &amp; Scientist/);
  assert.match(hero, /full-stack applications/);
  assert.match(hero, /href="#architecture">cloud infrastructure/);
  assert.match(hero, /href="\/thesis"[^>]*>\s*Explore my master’s thesis/);
  assert.match(page, /B.Sc. Computer Engineering/);
  assert.match(page, /M.Sc. Informatics/);
  assert.match(page, /LLM evaluation harness/);
  assert.match(page, /20 MCP tools/);
  assert.match(page, /Provisioned AWS infrastructure with Terraform/);
  const architecture = page.slice(page.indexOf('id="architecture"'), page.indexOf('id="hackathons"'));
  assert.match(architecture, /yearbook\/blob\/main\/docs\/diagrams\/seq-upload.png/);
  assert.match(architecture, /team-code-compass\/tree\/main\/helm\/flexfit/);
  assert.doesNotMatch(page, /Artemis/);
});

test('skills stay readable as lists and spoken languages retain proficiency levels', async () => {
  const page = await html('index.html');
  const skills = page.slice(page.indexOf('id="skills"'), page.indexOf('id="contact"'));
  assert.equal((skills.match(/class="skill-row"/g) || []).length, 6);
  assert.equal((skills.match(/<ul /g) || []).length, 6);
  for (const term of ['LangGraph', 'Kubernetes', 'TypeScript', 'React', 'PostgreSQL']) {
    assert.ok(skills.includes('>' + term + '</li>'), term);
  }
  const levels = [...skills.matchAll(/<li class="spoken"[^>]*>(.*?)<\/li>/gs)].map(([, html]) =>
    html
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
  assert.deepEqual(levels, ['Turkish Native', 'English C1 certified', 'German A2']);
});
