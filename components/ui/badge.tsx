import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#ede9ff] text-[#5a4fcf]",
        secondary: "bg-[#f5f0eb] text-[#9c8b7e]",
        destructive: "bg-red-100 text-red-700",
        outline: "border-2 border-[#e8ddd5] text-[#9c8b7e]",
        peach: "bg-[#fff1e8] text-[#c45a1a]",
        mint: "bg-[#e8faf5] text-[#1a6b55]",
        rose: "bg-[#fff0f5] text-[#c45a7a]",
        sky: "bg-[#e8f4ff] text-[#1971c2]",
        yellow: "bg-[#fff9e0] text-[#856404]",
        green: "bg-green-100 text-green-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
