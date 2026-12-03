import { Minus, Plus } from 'lucide-react'
import { cn } from '../../lib/utils'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  compact?: boolean
  label?: string
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  compact = false,
  label = 'Quantity',
}: QuantityStepperProps) {
  const decrement = () => onChange(Math.max(min, value - 1))
  const increment = () => onChange(Math.min(max, value + 1))

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-line bg-paper',
        compact ? 'h-9' : 'h-11',
      )}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={value <= min}
        className="flex h-full w-9 items-center justify-center rounded-full text-cocoa transition hover:bg-shell disabled:opacity-30"
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      </button>
      <span
        className={cn(
          'min-w-7 text-center text-sm font-semibold tabular-nums text-ink',
          compact ? 'text-xs' : '',
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={value >= max}
        className="flex h-full w-9 items-center justify-center rounded-full text-cocoa transition hover:bg-shell disabled:opacity-30"
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      </button>
    </div>
  )
}
