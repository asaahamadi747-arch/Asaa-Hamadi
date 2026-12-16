import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ATTRACTION_CATEGORIES,
  filterAttractionsByCategory,
  ZANZIBAR_ATTRACTIONS,
} from './zanzibarAttractions';

test('ZANZIBAR_ATTRACTIONS includes all unique attraction photos and valid files on disk', () => {
  assert.ok(ZANZIBAR_ATTRACTIONS.length >= 30, 'Expected at least 30 attractions');

  const seenPaths = new Set<string>();
  for (const item of ZANZIBAR_ATTRACTIONS) {
    assert.ok(item.title.length > 0, `Missing title on ${item.id}`);
    assert.ok(item.description.length > 40, `Description too short on ${item.id}`);
    assert.ok(item.swahiliPhrase.length > 0, `Missing Swahili phrase on ${item.id}`);
    assert.ok(item.englishTranslation.length > 0, `Missing English translation on ${item.id}`);
    assert.ok(!seenPaths.has(item.imageSrc), `Duplicate imageSrc: ${item.imageSrc}`);
    seenPaths.add(item.imageSrc);

    const diskPath = path.join(process.cwd(), 'public', item.imageSrc.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing image asset on disk: ${diskPath}`);
  }
});

test('filterAttractionsByCategory returns matching items for each category', () => {
  assert.equal(filterAttractionsByCategory('All').length, ZANZIBAR_ATTRACTIONS.length);
  for (const category of ATTRACTION_CATEGORIES) {
    const filtered = filterAttractionsByCategory(category);
    assert.ok(filtered.length > 0, `Category ${category} should have attractions`);
    assert.ok(filtered.every((item) => item.category === category));
  }
});
