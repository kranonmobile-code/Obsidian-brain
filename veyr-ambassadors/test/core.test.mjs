import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import {
  berekenCommissie, buildCode, corsHeaders, DEFAULT_CONFIG, isValidCodeWord, isValidEmail, isValidIban, maskIban,
  normalizeIban, parseConfig, refundedQuantities, sanitizeCodeWord, shopifyHmac, verifyShopifyHmac, round2, addDays,
} from '../supabase/functions/veyr-ambassadors/_shared/core.ts';

test('IBAN: valid Belgian and Dutch numbers pass, corrupted ones fail', () => {
  assert.equal(isValidIban('BE68 5390 0754 7034'), true);
  assert.equal(isValidIban('be71 0961 2345 6769'), true);
  assert.equal(isValidIban('NL02ABNA0123456789'), true);
  assert.equal(isValidIban('BE68 5390 0754 7035'), false); // one digit off
  assert.equal(isValidIban('BE68 5390 0754 703'), false); // wrong length
  assert.equal(isValidIban(''), false);
  assert.equal(isValidIban('1234'), false);
  assert.equal(normalizeIban(' be68-5390 0754 7034 '), 'BE685390075470 34'.replace(' ', ''));
});

test('IBAN masking keeps country and last four only', () => {
  assert.equal(maskIban('BE68539007547034'), 'BE** **** **** 7034');
});

test('Code word sanitising and code building', () => {
  assert.equal(sanitizeCodeWord(' Sarah-Élise! '), 'SARAHELISE');
  assert.equal(buildCode('sarah', 10), 'SARAH10');
  assert.equal(buildCode('SARAH10', 10), 'SARAH10');
  assert.equal(buildCode('10', 10), '1010');
  assert.equal(isValidCodeWord('AB'), false);
  assert.equal(isValidCodeWord('ABC'), true);
  assert.equal(sanitizeCodeWord('averyveryverylongword').length, 12);
});

test('Email validation', () => {
  assert.equal(isValidEmail('a@b.be'), true);
  assert.equal(isValidEmail('a@b'), false);
  assert.equal(isValidEmail('not an email'), false);
});

test('Config parsing falls back to defaults on bad values', () => {
  const cfg = parseConfig([
    { key: 'commissie_basis', value: 'nonsense' },
    { key: 'commissie_pct', value: '12,5' },
    { key: 'auto_goedkeuren', value: 'true' },
    { key: 'iban_landen', value: 'be, nl' },
    { key: 'wachttijd_dagen', value: '-3' },
  ]);
  assert.equal(cfg.commissie_basis, 'marge');
  assert.equal(cfg.commissie_pct, 12.5);
  assert.equal(cfg.auto_goedkeuren, true);
  assert.deepEqual(cfg.iban_landen, ['BE', 'NL']);
  assert.equal(cfg.wachttijd_dagen, DEFAULT_CONFIG.wachttijd_dagen);
});

test('Shopify HMAC matches node:crypto and rejects tampering', async () => {
  const secret = 'shhh-secret';
  const body = '{"id":1,"name":"#1001"}';
  const expected = createHmac('sha256', secret).update(body).digest('base64');
  assert.equal(await shopifyHmac(secret, body), expected);
  assert.equal(await verifyShopifyHmac(secret, body, expected), true);
  assert.equal(await verifyShopifyHmac(secret, body + ' ', expected), false);
  assert.equal(await verifyShopifyHmac(secret, body, null), false);
  assert.equal(await verifyShopifyHmac('', body, expected), false);
});

import { ORDER } from './fixtures.mjs';

const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.011, `${msg}: ${a} vs ${b}`);

test('Commission on gross margin: costs known → 10 % of the margin, gift cards ignored', () => {
  const costs = new Map([[111, 8], [222, 6]]);
  const calc = berekenCommissie(ORDER, costs, DEFAULT_CONFIG);
  near(calc.netto_omzet, 37.17 + 14.87, 'netto');
  near(calc.kostprijs, 22, 'kostprijs');
  near(calc.marge, 30.04, 'marge');
  near(calc.bedrag, 3.0, 'bedrag');
  assert.equal(calc.kost_ontbreekt, false);
  assert.equal(calc.regels.length, 2);
});

test('Commission on gross margin: a missing cost flags the order for review', () => {
  const costs = new Map([[111, 8], [222, null]]);
  const calc = berekenCommissie(ORDER, costs, DEFAULT_CONFIG);
  assert.equal(calc.kost_ontbreekt, true);
  near(calc.bedrag, 2.12, 'partial bedrag over the line with a cost');
  assert.equal(calc.regels[1].marge, null);
});

test('Commission on net revenue ignores costs entirely', () => {
  const cfg = { ...DEFAULT_CONFIG, commissie_basis: 'netto_omzet', commissie_pct: 10 };
  const calc = berekenCommissie(ORDER, new Map(), cfg);
  near(calc.bedrag, 5.2, 'bedrag');
  assert.equal(calc.kost_ontbreekt, false);
});

test('Refunds scale a line down; a fully refunded order earns nothing', () => {
  const costs = new Map([[111, 8], [222, 6]]);
  const half = berekenCommissie(ORDER, costs, DEFAULT_CONFIG, new Map([[1, 1]]));
  near(half.netto_omzet, 18.585 + 14.87, 'netto after one of two chains returned');
  near(half.bedrag, round2((18.585 - 8 + 8.87) * 0.1), 'bedrag');
  const all = berekenCommissie(ORDER, costs, DEFAULT_CONFIG, new Map([[1, 2], [2, 1]]));
  assert.equal(all.bedrag, 0);
  assert.equal(all.netto_omzet, 0);
});

test('Negative margins never earn a commission and never subtract from other lines', () => {
  const costs = new Map([[111, 40], [222, 6]]);
  const calc = berekenCommissie(ORDER, costs, DEFAULT_CONFIG);
  near(calc.bedrag, 0.89, 'only the ring counts');
});

test('refundedQuantities sums per line item', () => {
  const m = refundedQuantities([{ refund_line_items: [{ line_item_id: 1, quantity: 1 }] }, { refund_line_items: [{ line_item_id: 1, quantity: 1 }, { line_item_id: 2, quantity: 1 }] }]);
  assert.equal(m.get(1), 2);
  assert.equal(m.get(2), 1);
});

test('CORS only echoes known origins', () => {
  assert.equal(corsHeaders('https://veyrjewelry.com')['Access-Control-Allow-Origin'], 'https://veyrjewelry.com');
  assert.equal(corsHeaders('https://evil.example')['Access-Control-Allow-Origin'], 'https://veyrjewelry.com');
  assert.equal(corsHeaders('https://preview.example', ['https://preview.example'])['Access-Control-Allow-Origin'], 'https://preview.example');
});

test('round2 rounds exact half cents up, also when the float sits just below', () => {
  assert.equal(round2(18.585), 18.59);
  assert.equal(round2(37.17 * 0.5), 18.59);
  assert.equal(round2(2.675), 2.68);
  assert.equal(round2(1.005), 1.01);
  assert.equal(round2(-1.005), -1);
  assert.equal(round2(3), 3);
});

test('addDays', () => {
  assert.equal(addDays('2026-09-20T10:00:00Z', 14), '2026-10-04T10:00:00.000Z');
});
