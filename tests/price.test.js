import assert from 'node:assert/strict';
import test from 'node:test';
import { departments, sampleProducts } from '../shared/catalog.js';
import { readPrice } from '../shared/price.js';

test('readPrice parses valid dollar strings into integer cents', () => {
  assert.equal(readPrice('', 0), 0);
  assert.equal(readPrice('25', 0), 2500);
  assert.equal(readPrice('19.9', 0), 1990);
  assert.equal(readPrice('349.99', 0), 34999);
  assert.equal(readPrice('.50', 0), 50);
  assert.equal(readPrice('10.', 0), 1000);
});

test('readPrice rejects invalid or over-precision values', () => {
  assert.ok(Number.isNaN(readPrice('-5', 0)));
  assert.ok(Number.isNaN(readPrice('10.999', 0)));
  assert.ok(Number.isNaN(readPrice('abc', 0)));
});

test('shared catalog fixtures have valid categories, integer cents, and sale prices', () => {
  const categoryIds = new Set(departments.map((d) => d.id));
  assert.equal(departments.length, 4);
  assert.equal(sampleProducts.length, 4);

  for (const product of sampleProducts) {
    assert.ok(categoryIds.has(product.categoryId), `Missing category for ${product.id}`);
    assert.ok(Number.isSafeInteger(product.price) && product.price >= 0);
    if (product.previousPrice !== undefined) {
      assert.ok(Number.isSafeInteger(product.previousPrice) && product.previousPrice > product.price);
    }
  }
});
