/**
 * Parses a duration string like "2h30m" into total seconds.
 *
 * The format is a sequence of number+unit pairs, where unit is one of:
 *   d (days), h (hours), m (minutes), s (seconds).
 * Units may appear in any order, but each unit may appear at most once.
 * Numbers are non-negative integers. Whitespace between pairs is ignored.
 *
 * Why this strictness? It makes the grammar unambiguous and avoids
 * surprising interpretations like "1h30" (missing unit) or "1h1h" (duplicate).
 * If you need to accept looser input, normalise it before calling.
 *
 * @param {string} input
 * @returns {number} total duration in seconds
 * @throws {TypeError} if input is not a string
 * @throws {SyntaxError} if the string does not match the expected format
 */
export function parseDuration(input) {
  if (typeof input !== 'string') {
    throw new TypeError('parseDuration expects a string');
  }

  const trimmed = input.trim();
  if (trimmed === '') {
    throw new SyntaxError('duration string is empty');
  }

  // Unit multipliers in seconds.
  const units = {
    d: 86400,
    h: 3600,
    m: 60,
    s: 1,
  };

  const seen = new Set();
  let total = 0;
  let i = 0;
  const len = trimmed.length;

  while (i < len) {
    // Skip whitespace between pairs.
    while (i < len && /\s/.test(trimmed[i])) {
      i++;
    }
    if (i >= len) break;

    // Read digits.
    const start = i;
    while (i < len && /[0-9]/.test(trimmed[i])) {
      i++;
    }
    if (i === start) {
      throw new SyntaxError(`expected a number at position ${start} in "${trimmed}"`);
    }

    const numStr = trimmed.slice(start, i);
    const value = Number(numStr);
    if (!Number.isSafeInteger(value)) {
      throw new SyntaxError(`number "${numStr}" is out of safe integer range`);
    }

    // Skip whitespace before unit.
    while (i < len && /\s/.test(trimmed[i])) {
      i++;
    }

    // Read unit (single letter).
    if (i >= len) {
      throw new SyntaxError(`missing unit after number "${numStr}"`);
    }
    const unit = trimmed[i];
    if (!(unit in units)) {
      throw new SyntaxError(`unknown unit "${unit}" at position ${i}`);
    }
    i++;

    if (seen.has(unit)) {
      throw new SyntaxError(`duplicate unit "${unit}"`);
    }
    seen.add(unit);

    total += value * units[unit];
    if (!Number.isSafeInteger(total)) {
      throw new SyntaxError('total duration exceeds safe integer range');
    }
  }

  return total;
}

/**
 * Formats a duration in seconds as a compact string like "2h30m".
 *
 * Only non-zero components are included, and zero formats as "0s".
 * Negative durations throw; this library deals with durations, not offsets.
 *
 * @param {number} totalSeconds
 * @returns {string}
 * @throws {TypeError} if totalSeconds is not a finite number
 * @throws {RangeError} if totalSeconds is negative
 */
export function formatDuration(totalSeconds) {
  if (typeof totalSeconds !== 'number' || !Number.isFinite(totalSeconds)) {
    throw new TypeError('formatDuration expects a finite number of seconds');
  }
  if (totalSeconds < 0) {
    throw new RangeError('duration cannot be negative');
  }
  if (totalSeconds === 0) {
    return '0s';
  }

  // Work in whole seconds. Fractional seconds are truncated because the
  // input grammar only produces integers, and rounding would be surprising.
  let remaining = Math.floor(totalSeconds);

  const parts = [];
  const days = Math.floor(remaining / 86400);
  if (days > 0) {
    parts.push(`${days}d`);
    remaining -= days * 86400;
  }
  const hours = Math.floor(remaining / 3600);
  if (hours > 0) {
    parts.push(`${hours}h`);
    remaining -= hours * 3600;
  }
  const minutes = Math.floor(remaining / 60);
  if (minutes > 0) {
    parts.push(`${minutes}m`);
    remaining -= minutes * 60;
  }
  if (remaining > 0) {
    parts.push(`${remaining}s`);
  }

  return parts.join('');
}
