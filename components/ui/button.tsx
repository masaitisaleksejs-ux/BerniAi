"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#7c6af7] to-[#9d8dff] text-white shadow-md shadow-[#7c6af7]/25 hover:shadow-lg hover:shadow-[#7c6af7]/35 hover:-translate-y-0.5",
        destructive:
          "bg-gradient-to-r from-red-400 to-red-500 text-white shadow-md shadow-red-400/25 hover:shadow-lg hover:-translate-y-0.5",
        outline:
          "border-2 border-[#7c6af7]/30 bg-white text-[#7c6af7] hover:bg-[#ede9ff] hover:border-[#7c6af7]/60",
        secondary:
          "bg-[#f0eeff] text-[#5a4fcf] hover:bg-[#e4deff]",
        ghost:
          "text-[#7c6af7] hover:bg-[#ede9ff]",
        link:
          "text-[#7c6af7] underline-offset-4 hover:underline p-0 h-auto",
        peach:
          "bg-gradient-to-r from-[#ffb997] to-[#ffd6b0] text-[#8b4513] shadow-md shadow-[#ffb997]/25 hover:shadow-lg hover:-translate-y-0.5",
        mint:
          "bg-gradient-to-r from-[#6ecfb5] to-[#9de4d1] text-[#1a6b55] shadow-md shadow-[#6ecfb5]/25 hover:shadow-lg hover:-translate-y-0.5",
        rose:
          "bg-gradient-to-r from-[#ff8fab] to-[#ffb3c8] text-[#7c1d3a] shadow-md shadow-[#ff8fab]/25 hover:shadow-lg hover:-translate-y-0.5",
        sky:
          "bg-gradient-to-r from-[#74c0fc] to-[#a5d8ff] text-[#1971c2] shadow-md shadow-[#74c0fc]/25 hover:shadow-lg hover:-translate-y-0.5",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-8 text-base",
        xl: "h-16 px-10 text-lg rounded-3xl",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12",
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
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
