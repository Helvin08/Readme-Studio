import * as React from "react";
import { cn } from "@/lib/utils";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "flex h-9 w-full rounded-xl border-2 border-[#171717] bg-white px-3 py-1.5 text-sm font-medium text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AA8AF5] cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";
