// Input controls (SCREENS §0.5): Stepper, Toggle, Segmented and StepSlider.
import { useEffect, useRef, useState } from 'preact/hooks';

interface StepperProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  /** Formats the value for display, e.g. pct or money. */
  format?: (v: number) => string;
  /** Converts a typed string back to a value (defaults to Number). */
  parse?: (s: string) => number;
  /** Text shown when the player taps to type, in the units parse expects (e.g. 3.25 for 3.25%). */
  editText?: (v: number) => string;
  label?: string;
  hint?: string;
  disabled?: boolean;
}

/** How long − or + is held before it repeats, then the time between repeats. */
const HOLD_MS = 400;
const REPEAT_MS = 90;

/**
 * − value +. A tap steps once, on the click, so a swipe that starts here only
 * scrolls and Enter or Space work too. Long-press repeats and accelerates; tap
 * the value to type one.
 */
export function Stepper(p: StepperProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const hold = useRef<{ t?: ReturnType<typeof setTimeout>; n: number; v: number }>({ n: 0, v: 0 });
  /** The press in hand has already stepped, so its click must not. */
  const held = useRef(false);
  const fmt = p.format ?? ((v: number) => String(v));
  const clampV = (v: number) => Math.min(p.max, Math.max(p.min, Math.round(v / p.step) * p.step));

  useEffect(() => () => clearTimeout(hold.current.t), []);

  const start = (dir: 1 | -1) => {
    if (p.disabled) return;
    const h = hold.current;
    clearTimeout(h.t);
    held.current = false;
    h.n = 1;
    h.v = p.value;
    const tick = () => {
      const mult = h.n > 20 ? 10 : h.n > 8 ? 4 : 1;
      const next = clampV(h.v + dir * p.step * mult);
      held.current = true;
      // At the end of the range the button greys out, and its release may never arrive.
      if (next === h.v) return;
      h.v = next;
      p.onChange(next);
      h.n += 1;
      h.t = setTimeout(tick, REPEAT_MS);
    };
    h.t = setTimeout(tick, HOLD_MS);
  };
  const click = (dir: 1 | -1, e: MouseEvent) => {
    clearTimeout(hold.current.t);
    // A click from the keyboard has no press behind it (detail 0).
    if (held.current && e.detail > 0) return;
    const next = clampV(p.value + dir * p.step);
    if (next !== p.value) p.onChange(next);
  };
  const stop = () => clearTimeout(hold.current.t);

  const commit = () => {
    setEditing(false);
    // A cleared field (or one with no digits) keeps the old value instead of the minimum.
    if (!/\d/.test(text)) return;
    const raw = (p.parse ?? Number)(text);
    if (Number.isFinite(raw)) p.onChange(clampV(raw));
  };

  return (
    <div class={`stepper${p.disabled ? ' is-disabled' : ''}`}>
      {p.label && <div class="stepper-label">{p.label}</div>}
      <div class="stepper-body">
        <button
          type="button"
          class="stepper-btn"
          aria-label={`Decrease ${p.label ?? ''}`}
          disabled={p.disabled || p.value <= p.min}
          onPointerDown={() => start(-1)}
          onClick={(e) => click(-1, e)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          −
        </button>
        {editing ? (
          <input
            class="stepper-input"
            inputMode="decimal"
            value={text}
            autoFocus
            onInput={(e) => setText((e.target as HTMLInputElement).value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
          />
        ) : (
          <button
            type="button"
            class="stepper-value"
            disabled={p.disabled}
            onClick={() => {
              setText((p.editText ?? String)(p.value));
              setEditing(true);
            }}
          >
            {fmt(p.value)}
          </button>
        )}
        <button
          type="button"
          class="stepper-btn"
          aria-label={`Increase ${p.label ?? ''}`}
          disabled={p.disabled || p.value >= p.max}
          onPointerDown={() => start(1)}
          onClick={(e) => click(1, e)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          +
        </button>
      </div>
      {p.hint && <div class="stepper-hint">{p.hint}</div>}
    </div>
  );
}

export function Toggle(p: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <label class={`toggle${p.disabled ? ' is-disabled' : ''}`}>
      <span class="toggle-text">
        <span>{p.label}</span>
        {p.hint && <span class="toggle-hint">{p.hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={p.checked}
        disabled={p.disabled}
        onChange={(e) => p.onChange((e.target as HTMLInputElement).checked)}
      />
      <span class="toggle-track" aria-hidden="true">
        <span class="toggle-thumb" />
      </span>
    </label>
  );
}

export function Segmented<T extends string>(p: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div class="segmented" role="radiogroup" aria-label={p.label}>
      {p.options.map((o) => (
        <button
          type="button"
          role="radio"
          aria-checked={o.value === p.value}
          class={`segmented-opt${o.value === p.value ? ' is-active' : ''}`}
          onClick={() => p.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * A stepped slider: a rail with a few named stops, one lit. For settings with
 * a handful of sensible values (a morale target of 70, 80 or 90; quarterly or
 * annual reviews). Each stop is a 44 px tap target; the hint under the rail
 * says what the chosen stop means.
 */
export function StepSlider<T extends string | number>(p: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  hint?: string;
  disabled?: boolean;
}) {
  const n = Math.max(1, p.options.length - 1);
  const at = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.value),
  );
  const frac = (i: number) => `${((i / n) * 100).toFixed(2)}%`;
  return (
    <div class={`dial${p.disabled ? ' is-disabled' : ''}`}>
      <div class="dial-label">{p.label}</div>
      <div class="dial-track" role="radiogroup" aria-label={p.label}>
        <span class="dial-rail" aria-hidden="true" />
        <span class="dial-fill" aria-hidden="true" style={{ '--frac': frac(at) }} />
        {p.options.map((o, i) => (
          <button
            type="button"
            role="radio"
            aria-checked={i === at}
            disabled={p.disabled}
            class={`dial-stop${i === at ? ' is-active' : i < at ? ' is-passed' : ''}`}
            style={{ '--frac': frac(i) }}
            onClick={() => p.onChange(o.value)}
          >
            <span class="dial-dot" aria-hidden="true" />
            <span class="dial-name">{o.label}</span>
          </button>
        ))}
      </div>
      {p.hint && <div class="dial-hint">{p.hint}</div>}
    </div>
  );
}
