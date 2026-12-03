import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'min-h-24 w-full resize-y rounded-xl border border-line bg-paper px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-cocoa-soft/65 transition focus:border-cocoa/50 focus:ring-2 focus:ring-cocoa/10 disabled:cursor-not-allowed disabled:bg-shell disabled:opacity-70',
        className,
      )}
      {...props}
    />
  )
}
