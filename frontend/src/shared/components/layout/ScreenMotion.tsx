import { useLayoutEffect, useRef, ViewTransition, type ReactNode } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import styles from './ScreenMotion.module.css';

export function ScreenMotion({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const navType = useNavigationType();
  const content = useRef<HTMLDivElement>(null);
  const previous = useRef({ pathname, search });
  const motion = pathname === '/prestador' ? 'chamba-tab'
    : /^\/(solicitudes|prestadores)\//.test(pathname) ? 'chamba-detail' : 'chamba-route';

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = { pathname, search };
    if (before.pathname === pathname && before.search === search) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof document.startViewTransition === 'function' && navType !== 'POP') return;

    const node = content.current;
    if (typeof node?.animate !== 'function') return;
    const from = before.pathname === pathname ? '-8px 0' : '0 8px';
    const animation = node.animate(
      [{ opacity: .45, translate: from }, { opacity: 1, translate: '0 0' }],
      { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    return () => animation.cancel();
  }, [pathname, search, navType]);

  return (
    <ViewTransition name="chamba-screen" update={motion} enter="chamba-route">
      <div className={styles.content} ref={content}>{children}</div>
    </ViewTransition>
  );
}
