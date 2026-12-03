import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <div className="relative w-full">
      <select
        className={cn(
          'h-11 w-full appearance-none rounded-xl border border-line bg-paper px-3.5 pr-9 text-sm text-ink transition focus:border-cocoa/50 focus:ring-2 focus:ring-cocoa/10 disabled:cursor-not-allowed disabled:bg-shell disabled:opacity-70',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
    </div>
  )
}
