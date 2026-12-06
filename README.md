# mini-wall-time-arithmetic

Add and subtract hours and minutes on a local wall-clock time, carrying across midnight and wrapping past 24 hours, with no date or timezone context.

```js
import { add, subtract, format } from "mini-wall-time-arithmetic";

add(23, 45, 0, 30);        // { hours: 0, minutes: 15 }
subtract(0, 15, 0, 30);    // { hours: 23, minutes: 45 }
format(23, 90);            // "00:30"
```

## Why this exists

Most time libraries want an instant: a date, a timezone, a DST table. But a wall-clock time like "09:30" is not an instant. It is a point on a 24-hour circle, and adding 45 minutes to it is circle arithmetic. Pulling in a full date library to do that drags in timezone data and DST rules that do not apply, and it makes the operation depend on the machine's clock and locale.

This library makes one decision: a wall-clock time is an integer number of minutes since midnight, always normalized to `[0, 1440)`. There is no date, no timezone, and no hidden clock. The trade-off is that it cannot tell you what day it is after a carry, which is exactly the point. If you need that, you need a real date library.

## API

- `toMinutes(hours, minutes)` -> integer in `[0, 1440)`. Exposed because it is the natural way to compare or store a wall-clock time.
- `add(hours, minutes, deltaHours, deltaMinutes)` -> `{ hours, minutes }`.
- `subtract(hours, minutes, deltaHours, deltaMinutes)` -> `{ hours, minutes }`.
- `format(hours, minutes)` -> zero-padded `"HH:MM"` string.

## The awkward edge

Offsets are signed, and a mixed-sign offset is applied as a single net delta. `add(12, 0, -1, 30)` means "minus one hour, plus thirty minutes", i.e. a net change of -30 minutes, and returns `11:30`. It does not apply the two parts as separate wraps. That is the only reading that keeps `add` and `subtract` consistent: `subtract(t, h, m)` is exactly `add(t, -h, -m)`.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

