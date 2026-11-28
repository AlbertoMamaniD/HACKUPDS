import { useImperativeHandle, useRef, type Ref } from 'react';
import styles from './BrandShovel.module.css';

const strokeDuration = 680;
const soilBits = [
  { x: 14, y: 49, radius: 1.8, drift: -7, lift: 13 },
  { x: 10, y: 53, radius: 1.2, drift: -5, lift: 8 },
  { x: 17, y: 52, radius: 2, drift: 4, lift: 18 },
  { x: 21, y: 51, radius: 1.5, drift: 8, lift: 14 },
  { x: 16, y: 56, radius: 1.3, drift: -2, lift: 20 },
  { x: 12, y: 56, radius: 1.1, drift: -5, lift: 17 },
  { x: 23, y: 54, radius: 1.4, drift: 9, lift: 11 },
  { x: 19, y: 56, radius: 1.1, drift: 11, lift: 17 }
];

export interface BrandShovelHandle {
  play: () => Promise<void>;
}

interface BrandShovelProps {
  className?: string;
  size: number;
  header?: boolean;
  ref?: Ref<BrandShovelHandle>;
}

export function BrandShovel({ className, size, header, ref }: BrandShovelProps) {
  const shovel = useRef<SVGGElement>(null);
  const soil = useRef<SVGGElement>(null);

  useImperativeHandle(ref, () => ({
    async play() {
      const blade = shovel.current;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof blade?.animate !== 'function') return;

      blade.getAnimations().forEach((animation) => animation.cancel());
      soil.current?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
      const motion = blade.animate([
        { transform: 'none', offset: 0, easing: 'ease-out' },
        { transform: 'translate(3px, -3px) rotate(-14deg)', offset: .22, easing: 'ease-in' },
        { transform: 'translate(-5px, 5px) rotate(23deg)', offset: .47, easing: 'ease-out' },
        { transform: 'translate(3px, -6px) rotate(-13deg)', offset: .73, easing: 'ease-out' },
        { transform: 'none', offset: 1 }
      ], { duration: strokeDuration });
      soilBits.forEach(({ drift, lift }, index) => {
        soil.current?.children[index]?.animate([
          { opacity: 0, transform: 'translate(0, 0)', offset: 0, easing: 'ease-out' },
          { opacity: .95, transform: `translate(${drift * .35}px, ${-lift * .6}px)`, offset: .28, easing: 'ease-out' },
          { opacity: .8, transform: `translate(${drift * .7}px, ${-lift}px)`, offset: .57, easing: 'ease-in' },
          { opacity: 0, transform: `translate(${drift}px, ${-lift * .25}px)`, offset: 1 }
        ], { duration: 300, delay: 305 + index * 10 });
      });

      await motion.finished.catch(() => undefined);
    }
  }), []);

  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" fill="none"
      aria-hidden="true" focusable="false" data-shovel={header ? 'header' : 'login'}>
      <use href="/favicon.svg#logo-background" />
      <g ref={shovel} className={styles.shovel}>
        <use href="/favicon.svg#shovel" />
      </g>
      {!header && (
        <g ref={soil} className={styles.soil} fill="#6f2d0f">
          {soilBits.map(({ x, y, radius }) => <circle key={x} cx={x} cy={y} r={radius} />)}
        </g>
      )}
    </svg>
  );
}
