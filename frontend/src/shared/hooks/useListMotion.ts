import { useLayoutEffect, useRef } from 'react';

/** Animates keyed entries from their previous positions after a list is sorted. */
export function useListMotion(order: string) {
  const ref = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<Element, readonly [number, number]>());
  const animations = useRef(new WeakMap<Element, Animation>());

  useLayoutEffect(() => {
    if (!ref.current) return;
    const next = new Map<Element, readonly [number, number]>();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    for (const item of ref.current.children) {
      if (!(item instanceof HTMLElement)) continue;
      const position = [item.offsetLeft, item.offsetTop] as const;
      next.set(item, position);
      const before = positions.current.get(item);
      const active = animations.current.get(item);
      const transform = active?.playState === 'running' ? getComputedStyle(item).transform : 'none';
      active?.cancel();
      if (reduced || !before || typeof item.animate !== 'function') continue;

      const shift = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
      const x = before[0] - position[0] + (shift?.m41 ?? 0);
      const y = before[1] - position[1] + (shift?.m42 ?? 0);
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      animations.current.set(item, item.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }],
        { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ));
    }
    positions.current = next;
  }, [order]);

  return ref;
}
