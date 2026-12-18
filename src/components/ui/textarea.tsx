import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[84px] w-full rounded-xl border-2 border-[#171717] bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#4A4A4A]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AA8AF5] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
