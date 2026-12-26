// Builds data/search-index.json from ALL authored chapters in js/curriculum.js
// AND validates every single chapter individually for Phase 2 completeness.
// Run with: node tools/build-index-and-verify.mjs

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const { CURRICULUM, getAllChapters, getReadyChapters } = await import(
  pathToFileURL(path.join(ROOT, 'js/curriculum.js')).href
);

const diagramsSrc = fs.readFileSync(path.join(ROOT, 'js/diagrams.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase4-patterns.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase5-database.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase6-hld.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase7-distributed.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase8-scalability.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase9-cases.js'), 'utf8')
  + '\n' + fs.readFileSync(path.join(ROOT, 'js/phase10-masterclass.js'), 'utf8');
const allIds = new Set(getAllChapters().map((c) => c.id));
const ready = getReadyChapters();

const indexEntries = [];
const issues = [];
const reportRows = [];

let totalWords = 0;
let totalQuizzes = 0;
let totalQuizQuestions = 0;
let totalWidgets = 0;
let totalInlineSvgs = 0;
let totalAccordions = 0;
let totalCodeBlocks = 0;

function stripTags(s) {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const ch of ready) {
  const fullPath = path.join(ROOT, ch.file);
  if (!fs.existsSync(fullPath)) {
    issues.push(`MISSING FILE: ${ch.id} -> ${ch.file}`);
    continue;
  }

  const html = fs.readFileSync(fullPath, 'utf8');
  const plainText = stripTags(html);
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  totalWords += wordCount;

  // Check structure signals
  const hasRevision = html.includes('revision-only');
  const hasObjectives = /Learning Objectives/i.test(html);
  const hasAnalogy = html.includes('callout-analogy');
  const svgs = (html.match(/<svg\b/gi) || []).length;
  const widgets = [...html.matchAll(/data-widget="([^"]+)"/g)].map((m) => m[1]);
  const codeBlocks = (html.match(/class="code-block"/gi) || []).length;
  const accordions = (html.match(/class="accordion-item"/gi) || []).length;
  const jsonBlocks = [...html.matchAll(/<script type="application\/json">([\s\S]*?)<\/script>/g)];

  totalInlineSvgs += svgs;
  totalWidgets += widgets.length;
  totalCodeBlocks += codeBlocks;
  totalAccordions += accordions;

  // Validate widgets exist in js/diagrams.js
  for (const w of widgets) {
    if (!diagramsSrc.includes(`"${w}"`) && !diagramsSrc.includes(`'${w}'`)) {
      issues.push(`UNHANDLED WIDGET in ${ch.id}: ${w}`);
    }
  }

  // Validate embedded JSON blocks (quizzes / flashcards)
  let qCount = 0;
  for (const [bi, m] of jsonBlocks.entries()) {
    try {
      const parsed = JSON.parse(m[1]);
      if (Array.isArray(parsed.questions)) {
        totalQuizzes++;
        qCount += parsed.questions.length;
        totalQuizQuestions += parsed.questions.length;
      }
    } catch (err) {
      issues.push(`INVALID JSON in ${ch.id} block #${bi + 1}: ${err.message}`);
    }
  }

  // Validate internal chapter links (#/chapter/...)
  for (const lm of html.matchAll(/href="#\/chapter\/([^"~#]+)/g)) {
    const targetId = lm[1];
    if (!allIds.has(targetId)) {
      issues.push(`BROKEN INTERNAL LINK in ${ch.id}: #/chapter/${targetId}`);
    }
  }

  // Check for placeholder anti-patterns
  for (const bad of [/\bTODO\b/i, /\bFIXME\b/i, /Coming Soon/i, /lorem ipsum/i]) {
    if (bad.test(plainText)) {
      issues.push(`PLACEHOLDER TEXT (${bad}) found in ${ch.id}`);
    }
  }

  const isSpecialPage = new Set([
    'solid/payment-processing-project',
    'design-patterns/explorer',
    'design-patterns/comparisons',
    'design-patterns/java-spring-real-world',
    'design-patterns/interview-exercises',
    'design-patterns/project-payment-processing',
    'design-patterns/project-notification-framework',
    'design-patterns/project-ecommerce-order',
    'design-patterns/project-logging-framework',
    'design-patterns/project-file-storage',
    'database-design/sql-lab',
    'database-design/sql-interview-40',
    'database-design/db-projects',
    'database-design/db-interview-100',
    'database-design/db-case-studies-1',
    'database-design/db-case-studies-2',
    'hld/architecture-playground',
    'hld/hld-interview-100',
    'distributed-systems/ds-overview',
    'distributed-systems/ds-interview-100',
    'distributed-systems/project-distributed-order',
    'distributed-systems/project-distributed-cache',
    'distributed-systems/project-distributed-rate-limiter',
    'distributed-systems/project-distributed-notification',
    'distributed-systems/project-distributed-lock',
    'scalability/phase8-overview',
    'scalability/project-url-shortener',
    'scalability/project-notification-platform',
    'scalability/project-multitenant-saas',
    'scalability/project-production-microservice',
    'microservices/project-ecommerce-platform',
    'microservices/p8-interview-120',
    'interview-preparation/phase9-overview',
    'interview-preparation/architecture-builder',
    'interview-preparation/interview-simulator',
    'interview-preparation/java-implementation-labs',
    'interview-preparation/question-bank-200',
    'interview-masterclass/masterclass-overview',
    'interview-masterclass/estimation-practice-50',
    'interview-masterclass/hld-question-bank-50',
    'interview-masterclass/lld-question-bank-40',
    'interview-masterclass/java-backend-250',
    'interview-masterclass/machine-coding-15',
    'interview-masterclass/mock-interview-engine',
    'interview-masterclass/company-tracks',
    'interview-masterclass/dsa-revision',
    'interview-masterclass/behavioral-star',
    'interview-masterclass/planner-revision-challenges'
  ]).has(ch.id);

  if (wordCount < 450) issues.push(`LOW WORD COUNT (${wordCount}) in ${ch.id}`);
  if (!hasObjectives && ch.id !== 'design-patterns/explorer') issues.push(`MISSING Learning Objectives in ${ch.id}`);
  if (!hasRevision) issues.push(`MISSING Quick Revision block in ${ch.id}`);
  if (!hasAnalogy && !isSpecialPage) {
    issues.push(`MISSING Analogy callout in ${ch.id}`);
  }
  if (svgs === 0 && widgets.length === 0) issues.push(`NO DIAGRAM OR ANIMATION in ${ch.id}`);
  if (accordions < 2 && !isSpecialPage) {
    issues.push(`FEW INTERVIEW Q&As (${accordions}) in ${ch.id}`);
  }
  if (qCount === 0 && !isSpecialPage) {
    issues.push(`MISSING QUIZ in ${ch.id}`);
  }

  // Extract section-level search entries from <h2 id="...">
  const h2Matches = [...html.matchAll(/<h2[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi)];
  if (h2Matches.length > 0) {
    // Featured overview entry for chapter
    indexEntries.push({
      chapterId: ch.id,
      anchor: '',
      title: ch.title,
      module: ch.moduleTitle,
      section: 'Full Chapter Overview',
      status: 'ready',
      featured: ch.id === 'hld/load-balancing' || ch.id === 'fundamentals/horizontal-scaling' || ch.id === 'solid/payment-processing-project',
      tags: ch.tags || [ch.moduleTitle.toLowerCase()],
      content: (ch.summary || plainText.slice(0, 220)).slice(0, 240)
    });

    for (let i = 0; i < h2Matches.length; i++) {
      const anchor = h2Matches[i][1];
      const headingText = stripTags(h2Matches[i][2]).replace(/^Level \d\s*[–-]\s*\w+\s*/i, '').trim();
      const startPos = h2Matches[i].index + h2Matches[i][0].length;
      const endPos = i + 1 < h2Matches.length ? h2Matches[i + 1].index : Math.min(html.length, startPos + 1800);
      const snippet = stripTags(html.slice(startPos, endPos)).slice(0, 280);
      if (headingText && snippet) {
        indexEntries.push({
          chapterId: ch.id,
          anchor,
          title: ch.title,
          module: ch.moduleTitle,
          section: headingText,
          status: 'ready',
          featured: false,
          tags: ch.tags || [],
          content: snippet
        });
      }
    }
  } else {
    indexEntries.push({
      chapterId: ch.id,
      anchor: '',
      title: ch.title,
      module: ch.moduleTitle,
      section: 'Chapter',
      status: 'ready',
      featured: false,
      tags: ch.tags || [],
      content: plainText.slice(0, 280)
    });
  }

  reportRows.push({
    id: ch.id,
    words: wordCount,
    svgs,
    widgets: widgets.length,
    code: codeBlocks,
    qas: accordions,
    quizQ: qCount,
    rev: hasRevision ? 'Y' : 'N',
    obj: hasObjectives ? 'Y' : 'N',
    anlg: hasAnalogy ? 'Y' : 'N'
  });
}

// Write updated search index
fs.writeFileSync(path.join(ROOT, 'data/search-index.json'), JSON.stringify(indexEntries, null, 2), 'utf8');

// Verify HTTP 200 for every ready chapter via server.mjs
const srv = spawn(process.execPath, [path.join(ROOT, 'server.mjs')], { env: { ...process.env, PORT: '8124' } });
await new Promise((res) => {
  srv.stdout.on('data', (d) => { if (d.toString().includes('8124')) res(); });
  setTimeout(res, 1500);
});
let httpFailures = 0;
try {
  for (const ch of ready) {
    const r = await fetch(`http://127.0.0.1:8124/${ch.file}`);
    if (r.status !== 200) {
      issues.push(`HTTP ${r.status} serving ${ch.file}`);
      httpFailures++;
    }
  }
  const idxRes = await fetch('http://127.0.0.1:8124/data/search-index.json');
  if (idxRes.status !== 200) {
    issues.push(`HTTP ${idxRes.status} serving data/search-index.json`);
    httpFailures++;
  }
} finally {
  srv.kill();
}

// Print clean summary
console.log('=== SYSTEM DESIGN ACADEMY — PHASE 2 AUDIT SUMMARY ===');
console.log(`Modules: ${CURRICULUM.length} | Authored Ready Chapters: ${ready.length} | Planned Remaining: ${allIds.size - ready.length}`);
console.log(`Total Prose Words (excluding SVG/JSON/HTML tags): ${totalWords.toLocaleString()}`);
console.log(`Search Index Entries Written: ${indexEntries.length}`);
console.log(`Inline SVGs: ${totalInlineSvgs} | Interactive Animation/Sim Widgets: ${totalWidgets}`);
console.log(`Code Blocks: ${totalCodeBlocks} | Interview Q&As: ${totalAccordions} | Quizzes: ${totalQuizzes} (${totalQuizQuestions} questions)`);
console.log(`HTTP Serving Check: ${ready.length - httpFailures}/${ready.length} returned 200 OK`);

if (issues.length > 0) {
  console.log(`\nISSUES FOUND (${issues.length}):`);
  for (const iss of issues) console.log('  - ' + iss);
  process.exitCode = 1;
} else {
  console.log('\nZERO ISSUES FOUND — ALL CHAPTERS PASSED EVERY CHECK!');
}
console.log('\nPer-Chapter Metrics (id | words | svg | widgets | code | Q&A | quizQ):');
for (const r of reportRows) {
  console.log(`  ${r.id.padEnd(36)} | ${String(r.words).padStart(4)}w | svg:${r.svgs} | w:${r.widgets} | c:${r.code} | qa:${r.qas} | q:${r.quizQ}`);
}
