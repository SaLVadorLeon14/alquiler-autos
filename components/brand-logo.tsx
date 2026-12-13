import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  iconClassName?: string;
  showWordmark?: boolean;
  wordmarkClassName?: string;
}

export function BrandLogo({
  className,
  iconClassName,
  showWordmark = true,
  wordmarkClassName,
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/logo-autoxpress.png"
        alt={showWordmark ? "" : "AutoXpress"}
        width={600}
        height={254}
        sizes="96px"
        loading="eager"
        className={cn("h-7 w-auto max-w-none shrink-0 sm:h-9", iconClassName)}
      />

      {showWordmark && (
        <span
          className={cn(
            "text-lg font-semibold tracking-tight text-[#1D1D1F]",
            wordmarkClassName,
          )}
        >
          AutoXpress
        </span>
      )}
    </span>
  );
}
