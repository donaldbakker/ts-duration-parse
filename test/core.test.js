import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDuration, formatDuration } from '../src/index.js';

test('parseDuration handles simple units', () => {
  assert.equal(parseDuration('2h'), 7200);
  assert.equal(parseDuration('30m'), 1800);
  assert.equal(parseDuration('45s'), 45);
  assert.equal(parseDuration('1d'), 86400);
});

test('parseDuration handles multiple units in any order', () => {
  assert.equal(parseDuration('2h30m'), 9000);
  assert.equal(parseDuration('30m2h'), 9000);
  assert.equal(parseDuration('1d2h3m4s'), 86400 + 7200 + 180 + 4);
});

test('parseDuration ignores whitespace between pairs', () => {
  assert.equal(parseDuration(' 2h 30m '), 9000);
  assert.equal(parseDuration('1d 2h 3m 4s'), 86400 + 7200 + 180 + 4);
});

test('parseDuration rejects empty and whitespace-only strings', () => {
  assert.throws(() => parseDuration(''), SyntaxError);
  assert.throws(() => parseDuration('   '), SyntaxError);
});

test('parseDuration rejects non-string input', () => {
  assert.throws(() => parseDuration(123), TypeError);
  assert.throws(() => parseDuration(null), TypeError);
  assert.throws(() => parseDuration(undefined), TypeError);
});

test('parseDuration rejects missing units', () => {
  assert.throws(() => parseDuration('2h30'), SyntaxError);
  assert.throws(() => parseDuration('30'), SyntaxError);
});

test('parseDuration rejects unknown units', () => {
  assert.throws(() => parseDuration('2x'), SyntaxError);
  assert.throws(() => parseDuration('2h30q'), SyntaxError);
});

test('parseDuration rejects duplicate units', () => {
  assert.throws(() => parseDuration('2h3h'), SyntaxError);
  assert.throws(() => parseDuration('1d1d'), SyntaxError);
});

test('parseDuration rejects numbers out of safe integer range', () => {
  assert.throws(() => parseDuration('9007199254740992s'), SyntaxError);
});

test('parseDuration rejects totals out of safe integer range', () => {
  assert.throws(() => parseDuration('9007199254740991d'), SyntaxError);
});

test('formatDuration formats simple values', () => {
  assert.equal(formatDuration(0), '0s');
  assert.equal(formatDuration(45), '45s');
  assert.equal(formatDuration(1800), '30m');
  assert.equal(formatDuration(7200), '2h');
  assert.equal(formatDuration(86400), '1d');
});

test('formatDuration combines units', () => {
  assert.equal(formatDuration(9000), '2h30m');
  assert.equal(formatDuration(86400 + 7200 + 180 + 4), '1d2h3m4s');
});

test('formatDuration truncates fractional seconds', () => {
  assert.equal(formatDuration(45.9), '45s');
  assert.equal(formatDuration(59.999), '59s');
});

test('formatDuration rejects non-finite numbers', () => {
  assert.throws(() => formatDuration(Infinity), TypeError);
  assert.throws(() => formatDuration(NaN), TypeError);
  assert.throws(() => formatDuration('10'), TypeError);
});

test('formatDuration rejects negative durations', () => {
  assert.throws(() => formatDuration(-1), RangeError);
});

test('parseDuration and formatDuration round-trip', () => {
  assert.equal(parseDuration(formatDuration(9000)), 9000);
  assert.equal(parseDuration(formatDuration(0)), 0);
});
