import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Reusable heading component that respects the design system fonts.
 * - Levels 1‑3 use the display font (Cormorant Garamond).
 * - Levels 4‑6 use the UI/base font (DM Sans).
 *
 * The component simply renders the appropriate <h*> element with sensible
 * Tailwind size classes. It can be extended later if needed.
 */
export type HeadingProps = {
  /** Heading level (1–6). */
  level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Content of the heading. */
  children: React.ReactNode;
  /** Additional Tailwind classes. */
  className?: string;
};

export const Heading: React.FC<HeadingProps> = ({ level, children, className }) => {
  // Determine element tag and basic styling based on level
  const Tag = (`h${level}` as keyof JSX.IntrinsicElements) ?? 'h2';

  const sizeClass = {
    1: 'text-4xl',
    2: 'text-3xl',
    3: 'text-2xl',
    4: 'text-xl',
    5: 'text-lg',
    6: 'text-base',
  }[level];

  const fontClass = level <= 3 ? 'font-display' : 'font-sans';

  const classes = cn('font-bold', sizeClass, fontClass, className);

  return React.createElement(Tag, { className: classes }, children);
};
