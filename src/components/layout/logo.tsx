import React from "react";
import { cn } from "@/lib/utils";

export type LogoVariant =
  | "primary"
  | "icon"
  | "horizontal"
  | "light"
  | "dark"
  | "mono-black"
  | "mono-white";

interface LogoProps {
  variant?: LogoVariant;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

export function Logo({
  variant = "primary",
  size = "md",
  showTagline = true,
  className,
}: LogoProps) {
  const iconBoxSize =
    size === "sm" ? "h-7 w-7 rounded-lg" : size === "lg" ? "h-11 w-11 rounded-xl" : "h-9 w-9 rounded-xl";

  const svgDim = size === "sm" ? 18 : size === "lg" ? 26 : 22;

  const isMonoBlack = variant === "mono-black";
  const isMonoWhite = variant === "mono-white";
  const isDarkText = variant === "dark" || isMonoWhite;

  const bgStyle = isMonoBlack
    ? "bg-[#171717] text-white border-2 border-[#171717]"
    : isMonoWhite
    ? "bg-white text-[#171717] border-2 border-[#171717]"
    : "bg-[#AA8AF5] text-white border-2 border-[#171717] shadow-[2px_2px_0_#171717]";

  const strokeColor = isMonoWhite ? "#111318" : "#FFFFFF";

  const symbol = (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        iconBoxSize,
        bgStyle
      )}
    >
      <svg
        width={svgDim}
        height={svgDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M16 44V20L32 34L48 20V44"
          stroke={strokeColor}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 34V45"
          stroke={strokeColor}
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        {!isMonoBlack && !isMonoWhite && (
          <circle cx="48" cy="14" r="3.8" fill="#FFFFFF" fillOpacity="0.92" />
        )}
      </svg>
    </div>
  );

  if (variant === "icon") {
    return <span className={cn("inline-flex", className)}>{symbol}</span>;
  }

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      {symbol}
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-semibold tracking-tight",
            size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm",
            isDarkText ? "text-white" : "text-[#111318]"
          )}
        >
          README Studio
        </span>
        {showTagline && (
          <span
            className={cn(
              "font-medium tracking-wide mt-0.5",
              size === "sm" ? "text-[9px]" : "text-[10px]",
              isDarkText ? "text-zinc-400" : "text-[#52525B]"
            )}
          >
            Create. Customize. Showcase.
          </span>
        )}
      </div>
    </div>
  );
}
