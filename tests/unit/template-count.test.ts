/**
 * Template-count drift guard.
 *
 * Three different template counts were live at once: the README headline said
 * "340+", the README's own screenshot caption said 355, and counting `name:`
 * entries across the 19 category files gives 359. All three are recoverable
 * from the registry, so nothing here is hand-maintained:
 *
 *   359 = raw entries across src/features/<category>/templates.js
 *   355 = distinct template names — what getAllTemplates() serves
 *     4 = names defined twice, in two different categories (pinned below)
 *
 * The number the product ships is the distinct one, so every claim in the copy
 * must equal it. This test fails when the registry grows and the copy doesn't.
 */
import { describe, expect, test } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '../..');

type Template = { name: string };
type Category = { id: string };

const registry = require(path.join(ROOT, 'src/core/TemplateRegistry.js')) as {
  getAllTemplates: () => Template[];
  getCategories: () => Category[];
  getTemplatesByCategory: (id: string) => Template[];
};

const CATEGORIES = registry.getCategories();
const TEMPLATE_COUNT = registry.getAllTemplates().length;
const CATEGORY_COUNT = CATEGORIES.length;

/**
 * Every file that states a whole-catalogue count. Add new ones here — a claim
 * site outside this list is unguarded.
 */
const CLAIM_FILES = [
  'README.md',
  'CLAUDE.md',
  'package.json',
  'og/og-cover.html',
  'docs/REFACTORING_ARCHITECTURE.md',
  'src/components/layout/Sidebar/SidebarSearch.tsx',
  'src/components/seo/GEOHead.tsx',
  'src/pages/_document.tsx',
  'src/pages/api-docs.tsx',
  'src/pages/create.tsx',
  'src/pages/index.tsx',
  'src/pages/templates.tsx',
];

/**
 * A three-or-four digit number introducing a catalogue noun, e.g.
 * "355 templates", "355 professional templates", "355 animated gradient SVG
 * banners". Three digits is the floor on purpose: the README's per-section
 * headings carry two-digit per-category counts, which are a different claim.
 */
const COUNT_CLAIM = /\b(\d{3,4})\+?\s+(?:[\w-]+\s+){0,4}?(?:templates|banners|gradients)\b/gi;

/** The markdown table form: `| Templates | 355 |`. */
const TABLE_CLAIM = /\|\s*Templates\s*\|\s*(\d{3,4})\+?\s*\|/gi;

/**
 * "19 categories", "19 specialized categories". Deliberately tight: a looser
 * word window swallows CLAUDE.md's architecture diagram, whose "…21 more
 * categories" node counts effect *generators*, not template categories.
 */
const CATEGORY_CLAIM = /\b(\d{1,3})\+?\s+(?:specialized\s+)?categories\b/gi;

/** The markdown table form: `| Categories | 19 |`. */
const CATEGORY_TABLE_CLAIM = /\|\s*Categories\s*\|\s*(\d{1,3})\+?\s*\|/gi;

function claimsIn(file: string, pattern: RegExp): string[] {
  const source = readFileSync(path.join(ROOT, file), 'utf8');
  return [...source.matchAll(pattern)].map((m) => m[1] as string);
}

describe('template registry', () => {
  test('serves a stable, deduplicated catalogue', () => {
    const all = registry.getAllTemplates();
    const names = new Set(all.map((t) => t.name));
    expect(names.size).toBe(all.length);
    expect(TEMPLATE_COUNT).toBeGreaterThan(0);
  });

  test('the 359-vs-355 gap is exactly four cross-category name collisions', () => {
    const seen = new Map<string, string[]>();
    let rawEntries = 0;

    for (const category of CATEGORIES) {
      for (const template of registry.getTemplatesByCategory(category.id)) {
        rawEntries += 1;
        const where = seen.get(template.name) ?? [];
        where.push(category.id);
        seen.set(template.name, where);
      }
    }

    const collisions = [...seen.entries()]
      .filter(([, where]) => where.length > 1)
      .map(([name]) => name)
      .sort();

    // These four names are defined twice, with *different* colours and
    // gradient types each time, so getAllTemplates()'s first-wins dedup makes
    // one definition of each unreachable by name. Pinned so a fifth collision
    // shows up here rather than as a silently shadowed template.
    expect(collisions).toEqual(['gold-luxury', 'luminance-glow', 'neon-pulse', 'rainbow-wave']);

    expect(rawEntries - collisions.length).toBe(TEMPLATE_COUNT);
  });
});

describe('published counts match the registry', () => {
  test.each(CLAIM_FILES)('%s states the template count as %s', (file) => {
    const claims = [...claimsIn(file, COUNT_CLAIM), ...claimsIn(file, TABLE_CLAIM)];
    for (const claim of claims) {
      expect(
        claim,
        `${file} claims ${claim} templates; the registry serves ${TEMPLATE_COUNT}. ` +
          `Update the copy (or this list) rather than the registry.`,
      ).toBe(String(TEMPLATE_COUNT));
    }
  });

  test.each(CLAIM_FILES)('%s states the category count', (file) => {
    const claims = [...claimsIn(file, CATEGORY_CLAIM), ...claimsIn(file, CATEGORY_TABLE_CLAIM)];
    for (const claim of claims) {
      expect(claim, `${file} claims ${claim} categories; the registry has ${CATEGORY_COUNT}.`).toBe(
        String(CATEGORY_COUNT),
      );
    }
  });

  test('the README headline carries the count at all', () => {
    const readme = readFileSync(path.join(ROOT, 'README.md'), 'utf8');
    expect(readme).toContain(`${TEMPLATE_COUNT} animated gradient SVG banners`);
  });

  test('the package description carries the count at all', () => {
    const pkg = readFileSync(path.join(ROOT, 'package.json'), 'utf8');
    expect(pkg).toContain(`${TEMPLATE_COUNT} professional templates`);
  });
});
