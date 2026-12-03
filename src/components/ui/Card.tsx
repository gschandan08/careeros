import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className = '', hover = false }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-800/80 bg-[#0F1629] ${
        hover ? 'transition-colors duration-150 hover:border-slate-700 hover:bg-[#121B33]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

type BadgeTone = 'blue' | 'violet' | 'emerald' | 'amber' | 'slate' | 'rose';

const TONE_MAP: Record<BadgeTone, string> = {
  blue: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
  violet: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
  slate: 'bg-slate-800/80 text-slate-300 border-slate-700/80',
};

export function Badge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const variantStyles = {
    primary:
      'bg-blue-600 text-white hover:bg-blue-500 active:bg-blue-700 border border-blue-500/50 shadow-sm shadow-blue-950/50',
    secondary:
      'bg-slate-800/90 text-slate-100 hover:bg-slate-700/90 active:bg-slate-800 border border-slate-700',
    ghost:
      'bg-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent',
    danger:
      'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/30',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-5 py-2.5 text-sm rounded-xl',
  };

  return (
    <button
      className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 disabled:cursor-not-allowed disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
