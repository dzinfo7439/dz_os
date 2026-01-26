import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Base layout and structure
          "flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background transition-colors duration-200 ease-in-out",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground",
          
          // --- Interaction Styles (for enabled elements) ---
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
Input.displayName = "Input"

export { Input }
