// The small public function `veyr` ships its own copy of the files it shares with the
// main function, because an edge-function deploy carries only its own folder. Git keeps
// one source of truth: these copies must stay byte-identical, or a fix lands in one
// function and not the other.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'supabase', 'functions');
const SHARED = ['core.ts', 'db.ts', 'env.ts', 'config.ts', 'stats.ts', 'signup.ts'];

test('the public function ships byte-identical copies of the shared files', () => {
  for (const f of SHARED) {
    const main = readFileSync(join(root, 'veyr-ambassadors', '_shared', f), 'utf8');
    const copy = readFileSync(join(root, 'veyr', '_shared', f), 'utf8');
    assert.equal(copy, main, `${f} drifted; copy it again from veyr-ambassadors/_shared/`);
  }
});

test('the public function pulls in no Shopify, mail or admin code', () => {
  const forbidden = /from '\.\/(shopify|mail|program|portal|context|admin|webhook|secrets|signup-json)\.ts'/;
  for (const f of [...SHARED, 'join.ts']) {
    const src = readFileSync(join(root, 'veyr', '_shared', f), 'utf8');
    assert.doesNotMatch(src, forbidden, `${f} imports something the public function must not ship`);
  }
});
