import type { ReactNode } from 'react';
import styles from './Card.module.css';

export interface CardProps {
  selected?: boolean;
  className?: string;
  children: ReactNode;
}

export function Card({ selected = false, className = '', children }: CardProps) {
  const classes = [styles.card, selected ? styles.selected : '', className].filter(Boolean).join(' ');
  return <article className={classes}>{children}</article>;
}
