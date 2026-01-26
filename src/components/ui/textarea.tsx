import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          // Base layout and structure for textarea
          "flex min-h-[80px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground",
          
          // --- Interaction Styles (for enabled elements) ---
          "transition-colors ease-in-out duration-200",
          "hover:bg-accent",
          "hover:border-destructive",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-destructive/50 focus-visible:border-destructive",

          // --- Disabled State ---
          // Overrides to prevent hover effects on disabled elements
          "disabled:opacity-50 disabled:hover:border-border disabled:hover:bg-background",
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
