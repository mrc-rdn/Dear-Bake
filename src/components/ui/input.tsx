import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-xl border border-line bg-paper px-3.5 text-sm text-ink placeholder:text-cocoa-soft/65 transition focus:border-cocoa/50 focus:ring-2 focus:ring-cocoa/10 disabled:cursor-not-allowed disabled:bg-shell disabled:opacity-70',
        className,
      )}
      {...props}
    />
  )
}
