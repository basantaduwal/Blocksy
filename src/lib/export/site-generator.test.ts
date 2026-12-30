import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { SAMPLE_PREVIEW_WEBSITE } from '../ai/sample-schema';
import {
  buildExportSlug,
  buildGoogleFontsHref,
  escapeHtml,
  generateExportFiles,
} from './site-generator';
import { buildWebsiteZipBuffer } from './zip-builder';

test('buildExportSlug creates safe filesystem and npm package names', () => {
  assert.equal(buildExportSlug('Northwind Roasters!'), 'northwind-roasters');
  assert.equal(buildExportSlug('../../evil/name'), 'evil-name');
  assert.equal(buildExportSlug('   '), 'blocksy-website');
});

test('escapeHtml neutralizes HTML injection characters', () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script>'),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
  );
});

test('buildGoogleFontsHref skips system fonts and encodes custom fonts', () => {
  assert.equal(buildGoogleFontsHref('Georgia', 'Arial'), null);
  const href = buildGoogleFontsHref('Playfair Display', 'DM Sans');
  assert.ok(href);
  assert.match(href, /Playfair\+Display/);
  assert.match(href, /DM\+Sans/);
});

test('generateExportFiles includes complete runnable Vite + React project files', () => {
  const files = generateExportFiles(SAMPLE_PREVIEW_WEBSITE);
  for (const expected of [
    'package.json',
    'index.html',
    'vite.config.ts',
    'tsconfig.json',
    'README.md',
    'src/main.tsx',
    'src/App.tsx',
    'src/index.css',
    'src/types/website.ts',
    'src/lib/utils.ts',
    'src/components/WebsiteSections.tsx',
    'src/data/site-schema.json',
  ]) {
    assert.ok(typeof files[expected] === 'string' && files[expected].length > 0, `Missing ${expected}`);
  }

  const pkg = JSON.parse(files['package.json']) as { name: string; dependencies: Record<string, string> };
  assert.equal(pkg.name, 'northwind-roasters');
  assert.ok(pkg.dependencies.react);
  assert.ok(pkg.dependencies['lucide-react']);
});

test('generateExportFiles safely escapes malicious site metadata in index.html', () => {
  const malicious = {
    ...SAMPLE_PREVIEW_WEBSITE,
    site: {
      ...SAMPLE_PREVIEW_WEBSITE.site,
      name: 'Studio <script>alert(1)</script>',
      description: 'desc " onclick="alert(2)',
    },
  };
  const files = generateExportFiles(malicious);
  assert.doesNotMatch(files['index.html'], /<script>alert/);
  assert.match(files['index.html'], /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(files['index.html'], /&quot; onclick=&quot;/);
});

test('buildWebsiteZipBuffer outputs a valid readable ZIP archive with zero path traversal', async () => {
  const { buffer, filename } = await buildWebsiteZipBuffer(SAMPLE_PREVIEW_WEBSITE);
  assert.equal(filename, 'northwind-roasters-site.zip');
  // PK ZIP magic bytes
  assert.equal(buffer[0], 0x50);
  assert.equal(buffer[1], 0x4b);

  const loaded = await JSZip.loadAsync(buffer);
  const paths = Object.keys(loaded.files);
  assert.ok(paths.includes('northwind-roasters/package.json'));
  assert.ok(paths.includes('northwind-roasters/src/data/site-schema.json'));
  for (const p of paths) {
    assert.equal(p.includes('..'), false, `Unsafe zip entry: ${p}`);
  }
});
