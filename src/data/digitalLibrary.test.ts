import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BILINGUAL_DICTIONARY,
  filterDictionary,
  LIBRARY_BOOKS,
  LIBRARY_GENRES,
  SWAHILI_PROVERBS,
} from './digitalLibrary';

test('Digital library covers literary and grammar genres plus dictionaries and proverbs', () => {
  const readingGenres = new Set(LIBRARY_BOOKS.map((book) => book.genre));
  for (const genre of LIBRARY_GENRES) {
    if (genre === 'Dictionaries') {
      assert.ok(BILINGUAL_DICTIONARY.length >= 10);
    } else if (genre === 'Proverbs & Expressions') {
      assert.ok(SWAHILI_PROVERBS.length >= 5);
    } else {
      assert.ok(readingGenres.has(genre), `Missing book for genre ${genre}`);
    }
  }
});

test('filterDictionary matches both Swahili and English terms', () => {
  const dhowHits = filterDictionary('dhow');
  assert.equal(dhowHits.length, 1);
  assert.equal(dhowHits[0]?.swahili, 'Jahazi');

  const swahiliHits = filterDictionary('Bahari');
  assert.ok(swahiliHits.some((e) => e.swahili === 'Bahari'));
});
