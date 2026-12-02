import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[hsl(var(--primary-hover))] shadow-sm dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        outline:
          "border-2 border-border bg-transparent text-foreground hover:bg-muted dark:border-gray-600 dark:text-white dark:hover:bg-gray-700/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[hsl(var(--secondary-hover))] shadow-sm dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600",
        ghost: "text-foreground hover:bg-muted dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-white",
        link: "text-primary underline-offset-4 hover:underline dark:text-gold",
        transparent: "bg-transparent border-2 border-border text-foreground hover:bg-muted shadow-sm dark:border-white dark:text-white dark:hover:bg-white/10",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-md px-4",
        lg: "h-12 rounded-lg px-8",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

