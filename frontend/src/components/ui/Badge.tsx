import React from 'react';
import { cn } from '@/lib/utils';

export type StatusVariant = 'passed' | 'pending' | 'flagged' | 'rejected' | 'expired';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: StatusVariant | string;
  children?: React.ReactNode;
}

/**
 * Small status badge that uses the existing `status` colour palette.
 * Unknown status values fall back to a neutral gray.
 */
export const Badge: React.FC<BadgeProps> = ({ status, children, className, ...rest }) => {
  const bgClass = (
    {
      passed: 'bg-status-passed',
      pending: 'bg-status-pending',
      flagged: 'bg-status-flagged',
      rejected: 'bg-status-rejected',
      expired: 'bg-status-expired',
    } as Record<string, string>
  )[status] ?? 'bg-gray-400';

  const textClass = (
    {
      passed: 'text-black',
      pending: 'text-black',
      flagged: 'text-black',
      rejected: 'text-black',
      expired: 'text-white',
    } as Record<string, string>
  )[status] ?? 'text-black';

  const classes = cn(
    'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
    textClass,
    bgClass,
    className,
  );

  return (
    <span className={classes} {...rest}>
      {children ?? status}
    </span>
  );
};
