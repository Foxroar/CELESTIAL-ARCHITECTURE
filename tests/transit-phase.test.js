import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampledPhase } from '../public/transit-phase.js';

test('synthetic phase keeps the target branch through wrap and retrograde motion', () => {
  assert.equal(sampledPhase([359.8,359.9,0.01],90.2,90),'applying');
  assert.equal(sampledPhase([0.01,359.9,359.8],90.2,90),'separating');
  assert.equal(sampledPhase([90.3,90.2,90.1],0,90),'applying');
  assert.equal(sampledPhase([89.9,89.8,89.7],0,90),'separating');
});

test('synthetic exact crossing, cusp, reversal, near-station or insufficient precision is indeterminate', () => {
  for (const [points,target] of [
    [[89.95,90.01,90.2],90], [[359.95,0.01,0.2],0], [[179.95,180.01,180.2],180],
    [[90.2,90,89.9],90], [[90.2,90.00009,89.9],90], [[90.6,90.5,90.55],90],
    [[90.6,90.59995,90.5],90], [[90.6,90.6,90.5],90], [[NaN,90,90.1],90],
    [[90.2,90.1],90], [[89,90.2,90.4],90],
  ]) assert.equal(sampledPhase(points,0,target),'indeterminate');
});
