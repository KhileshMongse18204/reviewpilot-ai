import React from 'react'
import { cn } from '@/lib/utils'

const variants = {
  default:
    'bg-slate-950 text-white hover:bg-slate-800 shadow-lg shadow-slate-950/20',
  secondary:
    'bg-white text-slate-950 hover:bg-slate-100 border border-slate-200',
  outline:
    'border border-slate-300 bg-transparent text-slate-900 hover:bg-slate-100',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100',
}

const sizes = {
  default: 'h-11 px-5 py-2',
  sm: 'h-9 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  children,
  ...props
}) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
