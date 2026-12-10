import assert from 'node:assert/strict';
import { test } from 'node:test';

import { shotFor } from './backdrops';

test('the background is the last video he saw', () => {
  assert.equal(shotFor({ levelTwoUnlocked: false, styleChosen: false, seen: null }), 'opening');
  assert.equal(shotFor({ levelTwoUnlocked: false, styleChosen: false, seen: 'opening' }), 'opening');
  // Foundation just played, before level two is unlocked.
  assert.equal(shotFor({ levelTwoUnlocked: false, styleChosen: false, seen: 'foundation' }), 'foundation');
  assert.equal(shotFor({ levelTwoUnlocked: true, styleChosen: false, seen: null }), 'foundation');
  // Range just played, before the style is saved.
  assert.equal(shotFor({ levelTwoUnlocked: true, styleChosen: false, seen: 'range' }), 'range');
  assert.equal(shotFor({ levelTwoUnlocked: true, styleChosen: true, seen: null }), 'range');
  // Replaying the opening later doesn't step the background back.
  assert.equal(shotFor({ levelTwoUnlocked: true, styleChosen: true, seen: 'opening' }), 'range');
});
