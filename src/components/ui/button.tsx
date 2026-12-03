import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary: 'bg-cocoa text-paper hover:bg-ink',
        secondary: 'border border-line bg-paper text-ink hover:border-cocoa/40 hover:bg-shell',
        outline: 'border border-cocoa/25 text-cocoa hover:bg-shell',
        ghost: 'text-ink hover:bg-shell',
        soft: 'bg-blush-soft text-cocoa hover:bg-blush',
        danger: 'bg-danger text-paper hover:bg-danger/90',
        link: 'h-auto rounded-none px-0 text-cocoa underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = 'button',
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} type={type} {...props} />
}

export { buttonVariants }
