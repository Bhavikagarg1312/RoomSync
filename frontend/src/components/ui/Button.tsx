import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type BaseProps = {
  variant?: 'primary' | 'secondary';
  className?: string;
  children: React.ReactNode;
};

type ButtonAsButton = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export const Button: React.FC<ButtonProps> = ({
  href,
  variant = 'primary',
  className,
  children,
  ...rest
}) => {
  const baseClasses =
    'px-4 py-2 rounded-btn font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';
  const variantClasses =
    variant === 'primary'
      ? 'bg-espresso text-warmLinen hover:bg-warmLinen hover:text-espresso'
      : 'bg-warmLinen text-espresso border border-espresso hover:bg-espresso hover:text-warmLinen';
  const classes = cn(baseClasses, variantClasses, className);

  if (href) {
    return (
      <Link href={href} className={classes} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </Link>
    );
  }
  return (
    <button className={classes} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
};
