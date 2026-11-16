import { nearlyEqual } from '@euclid/math-core';
import { describe, expect, it } from 'vitest';
import {
  addSandboxCircle,
  addSandboxLine,
  addSandboxMidpoint,
  addSandboxPoint,
  addSandboxSegment,
  createEmptySandbox,
  createI1SandboxPreset,
  formatSandboxLabel,
  intersectSandboxCurves,
  measureSandboxAngle,
  measureSandboxDistance,
} from '../src/domain';

describe('Compass & Straightedge Sandbox domain engine', () => {
  it('formats labels A-Z and then P1, P2, ...', () => {
    expect(formatSandboxLabel(0)).toBe('A');
    expect(formatSandboxLabel(25)).toBe('Z');
    expect(formatSandboxLabel(26)).toBe('P1');
    expect(formatSandboxLabel(27)).toBe('P2');
  });

  it('adds points, segments, lines, circles, midpoints, and rejects invalid inputs', () => {
    let s = createEmptySandbox();
    expect(addSandboxPoint(s, Number.NaN, 0)).toMatchObject({ ok: false, code: 'INVALID_NUMBER' });

    s = (addSandboxPoint(s, 0, 0) as { value: typeof s }).value;
    s = (addSandboxPoint(s, 4, 0) as { value: typeof s }).value;
    s = (addSandboxPoint(s, 0, 3, 'Top') as { value: typeof s }).value;
    expect(s.points).toHaveLength(3);
    expect(s.points[2]!.label).toBe('Top');

    expect(addSandboxSegment(s, 'sp-1', 'missing')).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(addSandboxSegment(s, 'sp-1', 'sp-1')).toMatchObject({ ok: false, code: 'DEGENERATE_GEOMETRY' });
    s = (addSandboxSegment(s, 'sp-1', 'sp-2') as { value: typeof s }).value;
    expect(s.segments).toHaveLength(1);

    expect(addSandboxLine(s, 'sp-1', 'missing')).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(addSandboxLine(s, 'sp-1', 'sp-1')).toMatchObject({ ok: false, code: 'DEGENERATE_GEOMETRY' });
    s = (addSandboxLine(s, 'sp-1', 'sp-2') as { value: typeof s }).value;
    s = (addSandboxLine(s, 'sp-1', 'sp-3') as { value: typeof s }).value;
    expect(s.lines).toHaveLength(2);

    expect(addSandboxCircle(s, 'sp-1', 'missing')).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(addSandboxCircle(s, 'sp-1', 'sp-1')).toMatchObject({ ok: false, code: 'DEGENERATE_GEOMETRY' });
    s = (addSandboxCircle(s, 'sp-1', 'sp-2') as { value: typeof s }).value;
    expect(s.circles).toHaveLength(1);

    expect(addSandboxMidpoint(s, 'sp-1', 'missing')).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    const midRes = addSandboxMidpoint(s, 'sp-1', 'sp-2');
    expect(midRes.ok).toBe(true);
    if (midRes.ok) {
      expect(midRes.value.points[3]!.position).toEqual({ x: 2, y: 0 });
    }
  });

  it('computes line-line, line-circle, and circle-circle intersections and rejects edge cases', () => {
    let s = createEmptySandbox();
    s = (addSandboxPoint(s, 0, 0) as { value: typeof s }).value; // sp-1
    s = (addSandboxPoint(s, 4, 0) as { value: typeof s }).value; // sp-2
    s = (addSandboxPoint(s, 0, 4) as { value: typeof s }).value; // sp-3
    s = (addSandboxPoint(s, 2, 0) as { value: typeof s }).value; // sp-4
    s = (addSandboxPoint(s, 2, 4) as { value: typeof s }).value; // sp-5
    s = (addSandboxPoint(s, 20, 0) as { value: typeof s }).value; // sp-6
    s = (addSandboxPoint(s, 21, 0) as { value: typeof s }).value; // sp-7

    s = (addSandboxLine(s, 'sp-1', 'sp-2') as { value: typeof s }).value; // sl-8
    s = (addSandboxLine(s, 'sp-4', 'sp-5') as { value: typeof s }).value; // sl-9
    s = (addSandboxLine(s, 'sp-3', 'sp-5') as { value: typeof s }).value; // sl-10 (parallel to sl-8)
    s = (addSandboxCircle(s, 'sp-1', 'sp-2') as { value: typeof s }).value; // sc-11
    s = (addSandboxCircle(s, 'sp-6', 'sp-7') as { value: typeof s }).value; // sc-12 (disjoint)

    // Same curve rejected
    expect(
      intersectSandboxCurves(s, { kind: 'line', id: 'sl-8' }, { kind: 'line', id: 'sl-8' }),
    ).toMatchObject({ ok: false, code: 'DEGENERATE_GEOMETRY' });

    // Missing curve checks
    expect(
      intersectSandboxCurves(s, { kind: 'line', id: 'sl-8' }, { kind: 'line', id: 'missing' }),
    ).toMatchObject({ ok: false, code: 'MISSING_CURVE' });
    expect(
      intersectSandboxCurves(s, { kind: 'circle', id: 'sc-11' }, { kind: 'circle', id: 'missing' }),
    ).toMatchObject({ ok: false, code: 'MISSING_CURVE' });
    expect(
      intersectSandboxCurves(s, { kind: 'line', id: 'sl-8' }, { kind: 'circle', id: 'missing' }),
    ).toMatchObject({ ok: false, code: 'MISSING_CURVE' });

    // Parallel lines caught cleanly
    expect(
      intersectSandboxCurves(s, { kind: 'line', id: 'sl-8' }, { kind: 'line', id: 'sl-10' }),
    ).toMatchObject({ ok: false, code: 'NO_INTERSECTION' });

    // Disjoint circles -> no intersection
    expect(
      intersectSandboxCurves(s, { kind: 'circle', id: 'sc-11' }, { kind: 'circle', id: 'sc-12' }),
    ).toMatchObject({ ok: false, code: 'NO_INTERSECTION' });

    // Valid line-line intersection (already at sp-4 -> DUPLICATE_POINT!)
    expect(
      intersectSandboxCurves(s, { kind: 'line', id: 'sl-8' }, { kind: 'line', id: 'sl-9' }),
    ).toMatchObject({ ok: false, code: 'DUPLICATE_POINT' });

    // Valid line-circle intersection stamps new point (-4, 0)
    const lcRes = intersectSandboxCurves(
      s,
      { kind: 'line', id: 'sl-8' },
      { kind: 'circle', id: 'sc-11' },
    );
    expect(lcRes.ok).toBe(true);
    if (lcRes.ok) {
      expect(lcRes.value.points.length).toBe(s.points.length + 1);
    }

    // Reversed circle-line ordering works identically
    const clRes = intersectSandboxCurves(
      s,
      { kind: 'circle', id: 'sc-11' },
      { kind: 'line', id: 'sl-8' },
    );
    expect(clRes.ok).toBe(true);

    // Preset I.1 builds 4 points (A, B, plus 2 circle intersections) and 3 segments
    const preset = createI1SandboxPreset();
    expect(preset.points).toHaveLength(4);
    expect(preset.circles).toHaveLength(2);
    expect(preset.segments).toHaveLength(3);
  });

  it('measures distances and interior angles safely', () => {
    let s = createEmptySandbox();
    s = (addSandboxPoint(s, 0, 0) as { value: typeof s }).value;
    s = (addSandboxPoint(s, 3, 0) as { value: typeof s }).value;
    s = (addSandboxPoint(s, 0, 4) as { value: typeof s }).value;

    expect(measureSandboxDistance(s, 'sp-1', 'missing')).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    const dRes = measureSandboxDistance(s, 'sp-2', 'sp-3');
    expect(dRes.ok).toBe(true);
    if (dRes.ok) {
      expect(dRes.value.lastMeasurement?.formatted).toBe('5.000');
      expect(nearlyEqual(dRes.value.lastMeasurement!.value, 5)).toBe(true);
    }

    expect(measureSandboxAngle(s, 'sp-2', 'missing', 'sp-3')).toMatchObject({ ok: false, code: 'MISSING_POINT' });
    expect(measureSandboxAngle(s, 'sp-1', 'sp-1', 'sp-2')).toMatchObject({ ok: false, code: 'DEGENERATE_GEOMETRY' });
    const aRes = measureSandboxAngle(s, 'sp-2', 'sp-1', 'sp-3');
    expect(aRes.ok).toBe(true);
    if (aRes.ok) {
      expect(aRes.value.lastMeasurement?.formatted).toBe('90.00°');
    }
  });
});
