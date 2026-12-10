import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Garment, creditLine, libraryProblem, newGarmentId, photoFor, shareStatus } from './library';

const base: Garment = {
  id: 'a',
  name: 'Oxford shirt',
  slot: 'tee',
  itemId: 'oxford',
  colourName: 'Light blue',
  colourHex: '#A9C4E2',
  image: 'file:///a.jpg',
  source: 'mine',
  license: 'Own photo',
  credit: null,
  sourceUrl: null,
  status: 'private',
  garmentOnly: true,
  remotePath: null,
  addedAt: '2026-12-10T10:00:00Z',
};

test('own photos are fine, scraped or unlicensed ones are not', () => {
  assert.equal(libraryProblem(base), null);
  assert.match(libraryProblem({ ...base, source: 'free', license: 'All rights reserved' as never, sourceUrl: 'https://x' }) ?? '', /licence/);
  assert.match(libraryProblem({ ...base, source: 'free', license: 'CC0 1.0', sourceUrl: null }) ?? '', /source/);
  assert.match(libraryProblem({ ...base, source: 'free', license: 'CC BY 4.0', sourceUrl: 'https://x', credit: null }) ?? '', /credit/);
  assert.equal(libraryProblem({ ...base, source: 'free', license: 'CC0 1.0', sourceUrl: 'https://x' }), null);
  assert.match(libraryProblem({ ...base, source: 'feed', license: 'CC0 1.0', sourceUrl: 'https://x', credit: 'Shop' }) ?? '', /feed/);
});

test('credit shows only where a licence asks for it', () => {
  assert.equal(creditLine(base), null);
  assert.equal(creditLine({ ...base, source: 'free', license: 'CC BY 4.0', credit: 'Jo' }), 'Photo: Jo (CC BY 4.0)');
});

test('the person’s newest own photo wins, then an approved shared one', () => {
  const older = { ...base, id: 'old', addedAt: '2026-12-01T00:00:00Z' };
  assert.equal(photoFor('oxford', [older, base])?.id, 'a');
  const shared = { ...base, id: 's', source: 'free' as const, license: 'CC0 1.0' as const, sourceUrl: 'https://x', status: 'approved' as const };
  assert.equal(photoFor('oxford', [], [{ ...shared, status: 'pending' }]), null);
  assert.equal(photoFor('oxford', [], [shared])?.id, 's');
  assert.equal(photoFor('chinos', [base], [shared]), null);
});

test('sharing goes to review first', () => {
  assert.equal(shareStatus('private', true), 'pending');
  assert.equal(shareStatus('approved', true), 'approved');
  assert.equal(shareStatus('pending', false), 'private');
  assert.equal(shareStatus('private', true, false), 'private');
  assert.match(newGarmentId(1, () => 0.5), /^g1/);
});

test('example images made for the app are allowed and labelled', async () => {
  const { STARTER } = await import('./starter');
  assert.equal(STARTER.length, 15);
  for (const g of STARTER) {
    assert.equal(libraryProblem(g), null, g.id);
    assert.equal(creditLine(g), 'Example image, not a real product');
  }
  // His own photo still comes first.
  const mineTee = { ...base, id: 'm', itemId: 'white-tee', source: 'mine' as const, license: 'Own photo' as const, status: 'private' as const };
  assert.equal(photoFor('white-tee', [mineTee], STARTER)?.id, 'm');
  assert.equal(photoFor('white-tee', [], STARTER)?.id, 'starter-white-tee');
  // A downloaded photo can't pass itself off as made for the app.
  assert.notEqual(libraryProblem({ ...STARTER[0], source: 'free' }), null);
});
