import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAttendanceStats } from '../src/lib/calculations';

test('attendance below target calculates classes needed to recover', () => {
  const result = calculateAttendanceStats(10, 6, 75);
  assert.equal(result.percentage, 60);
  assert.equal(result.isAboveThreshold, false);
  assert.equal(result.classesNeeded, 6);
  assert.equal(result.safeToMiss, 0);
});

test('attendance at target reports classes that can be missed', () => {
  const result = calculateAttendanceStats(20, 16, 75);
  assert.equal(result.percentage, 80);
  assert.equal(result.isAboveThreshold, true);
  assert.equal(result.classesNeeded, 0);
  assert.equal(result.safeToMiss, 1);
});

test('an empty attendance record avoids division by zero', () => {
  const result = calculateAttendanceStats(0, 0, 75);
  assert.equal(result.percentage, 100);
  assert.equal(result.isAboveThreshold, true);
  assert.equal(result.classesNeeded, 0);
});
