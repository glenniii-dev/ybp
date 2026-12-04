import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-lg border border-border bg-card px-3 text-base text-foreground shadow-none",
        "placeholder:text-muted-foreground/80",
        "focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
