import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

interface LogoProps {
  className?: string
  tone?: 'dark' | 'light'
  compact?: boolean
}

export function Logo({ className, tone = 'dark', compact = false }: LogoProps) {
  return (
    <Link
      to="/"
      className={cn('group inline-flex flex-col leading-none', className)}
      aria-label="DearBake home"
    >
      <span
        className={cn(
          'font-display text-[1.55rem] font-semibold tracking-[-0.045em] transition-colors',
          tone === 'dark' ? 'text-ink' : 'text-paper',
        )}
      >
        DearBake
        <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-blush align-middle" />
      </span>
      {!compact ? (
        <span
          className={cn(
            'mt-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.24em]',
            tone === 'dark' ? 'text-cocoa-soft' : 'text-paper/60',
          )}
        >
          by Joyce Ardina
        </span>
      ) : null}
    </Link>
  )
}
