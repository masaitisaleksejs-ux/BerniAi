import * as React from "react"
import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[100px] w-full rounded-2xl border-2 border-[#e8ddd5] bg-[#fef9f5] px-4 py-3 text-sm text-[#3d2c1e] placeholder:text-[#c4b4a8] transition-all duration-200 resize-none",
          "focus:border-[#7c6af7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7c6af7]/20",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
