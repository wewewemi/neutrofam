"use client";

import { cn } from "@/lib/utils";
import { Link } from "@/lib/router";

/* NEUTROFAM brand logo — hexagonal molecule mark + bilingual wordmark */

interface LogoProps {
  variant?: "light" | "dark"; // light = for white bg, dark = for navy bg
  size?: "sm" | "md" | "lg" | "hero";
  showTagline?: boolean;
  withWordmark?: boolean;
  className?: string;
}

const markSizes = { sm: 32, md: 42, lg: 56, hero: 72 } as const;
const titleSizes = {
  sm: "text-lg",
  md: "text-[1.4rem]",
  lg: "text-3xl",
  hero: "text-[1.75rem] sm:text-4xl md:text-5xl",
} as const;
const latinSizes = {
  sm: "text-[10px] tracking-[0.18em]",
  md: "text-[10px] tracking-[0.18em]",
  lg: "text-[10px] tracking-[0.18em]",
  hero: "text-[11px] sm:text-xs md:text-sm tracking-[0.22em]",
} as const;
const taglineSizes = {
  sm: "text-[10px]",
  md: "text-[10px]",
  lg: "text-[10px]",
  hero: "text-[11px] sm:text-xs",
} as const;

export function Logo({
  variant = "light",
  size = "md",
  showTagline = false,
  withWordmark = true,
  className,
}: LogoProps) {
  const markSize = markSizes[size];
  const isHero = size === "hero";

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center group",
        isHero ? "gap-3 sm:gap-3.5" : "gap-2.5",
        className
      )}
      ariaLabel="نوتروفام — صفحه اصلی"
    >
      <span className="relative shrink-0">
        <img
          src="/images/brand/logo-mark.png"
          alt="نشان نوتروفام"
          width={markSize}
          height={markSize}
          className={cn(
            "object-contain transition-transform duration-300 group-hover:rotate-6",
            isHero &&
              "w-14 h-14 sm:w-16 sm:h-16 md:w-[4.5rem] md:h-[4.5rem] drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
          )}
          style={isHero ? undefined : { width: markSize, height: markSize }}
        />
      </span>
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-tight",
              titleSizes[size],
              variant === "dark" ? "text-white" : "text-navy-900",
              isHero && "drop-shadow-[0_6px_20px_rgba(0,0,0,0.4)]"
            )}
          >
            نوتروفام
          </span>
          <span
            className={cn(
              "font-semibold mt-1",
              latinSizes[size],
              variant === "dark" ? "text-brand-300" : "text-brand-600"
            )}
            dir="ltr"
          >
            NEUTROFAM
          </span>
          {showTagline && (
            <span
              className={cn(
                "mt-1 font-medium",
                taglineSizes[size],
                isHero
                  ? "mt-1.5 text-brand-200/90"
                  : variant === "dark"
                    ? "text-navy-200"
                    : "text-navy-400"
              )}
            >
              شیمی در پسِ نوآوری
            </span>
          )}
        </span>
      )}
    </Link>
  );
}

/* Standalone latin wordmark for footer */
export function LogoLatin({ variant = "dark" }: { variant?: "light" | "dark" }) {
  return (
    <div className="flex flex-col" dir="ltr">
      <span
        className={cn(
          "font-extrabold text-xl tracking-[0.22em]",
          variant === "dark" ? "text-white" : "text-navy-900"
        )}
      >
        NEUTROFAM
      </span>
      <span className="text-[10px] font-medium tracking-[0.3em] text-brand-400 mt-0.5">
        CHEMISTRY BEHIND INNOVATION
      </span>
    </div>
  );
}
