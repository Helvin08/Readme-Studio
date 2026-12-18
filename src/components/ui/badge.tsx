import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "outline" | "success";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border-2 border-[#171717] px-2.5 py-0.5 text-xs font-bold transition-colors",
        variant === "default" && "bg-[#FFD66B] text-[#171717]",
        variant === "accent" && "bg-[#AA8AF5] text-[#171717]",
        variant === "outline" && "bg-white text-[#171717]",
        variant === "success" && "bg-[#7BD995] text-[#171717]",
        className
      )}
      {...props}
    />
  );
}
