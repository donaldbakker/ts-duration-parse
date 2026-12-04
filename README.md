# ts-duration-parse

Convert strings like `2h30m` into total seconds, and format seconds back into a compact duration string.

```js
import { parseDuration, formatDuration } from './src/index.js';

parseDuration('2h30m'); // 9000
formatDuration(9000);   // '2h30m'
```

The parser accepts a sequence of number+unit pairs where the unit is one of `d`, `h`, `m`, `s`, in any order, each at most once. Whitespace between pairs is ignored. Anything else throws.

The formatter emits only non-zero components, largest first, and returns `'0s'` for zero. Fractional seconds are truncated.

## Why this exists

Durations show up in config files and logs as short strings, and parsing them ad hoc tends to accept too much: `1h30`, `1h1h`, `1h30x`. This library takes the opposite trade-off — a small, strict grammar with clear errors — so that a malformed duration fails at the boundary instead of producing a quietly wrong number.

## The awkward edge

The strict grammar means `parseDuration('90m')` works (5400 seconds) but `parseDuration('1.5h')` does not: decimals are rejected because the unit multipliers are integer seconds and accepting them would force a decision about rounding that the library has not made. If your input can contain decimals, convert it to whole seconds before calling.

## API

### `parseDuration(input: string): number`

Returns the total duration in seconds. Throws `TypeError` for non-strings and `SyntaxError` for malformed input, including empty strings, missing units, unknown units, duplicate units, and values outside the safe integer range.

### `formatDuration(totalSeconds: number): string`

Returns a compact string such as `'1d2h3m4s'`. Throws `TypeError` for non-finite numbers and `RangeError` for negative durations.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

