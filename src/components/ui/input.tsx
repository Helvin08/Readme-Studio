import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-9 w-full rounded-xl border-2 border-[#171717] bg-white px-3 py-1.5 text-sm text-[#171717] placeholder:text-[#4A4A4A]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AA8AF5] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
