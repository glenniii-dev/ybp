import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors duration-(--motion-quick) ease-(--ease-out) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-dark",
        blue: "bg-accent text-accent-foreground hover:bg-accent/90",
        outline: "bg-card text-foreground shadow-border hover:bg-muted",
        ghost: "bg-transparent text-primary-foreground hover:bg-white/15",
        danger: "bg-danger-soft text-danger hover:bg-danger-soft/80",
        edit: "bg-accent-soft text-accent hover:bg-accent-soft/80",
      },
      size: {
        default: "h-11 rounded-lg px-4 text-sm",
        sm: "h-8 rounded-md px-2.5 text-xs",
        icon: "size-10 rounded-lg",
        iconSm: "size-9 rounded-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
