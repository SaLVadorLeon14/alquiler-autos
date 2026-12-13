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
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn("h-9 w-9 shrink-0 shadow-sm rounded-xl", iconClassName)}
      >
        <defs>
          <linearGradient
            id="autoxpress-bg"
            x1="4"
            y1="2"
            x2="36"
            y2="38"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0A84FF" />
            <stop offset="100%" stopColor="#0066CC" />
          </linearGradient>
        </defs>

        <rect width="40" height="40" rx="11" fill="url(#autoxpress-bg)" />

        {/* Letra A */}
        <path
          d="M6.5 27.5L11.5 12.5L16.5 27.5"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 22.5H14.5"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
        />

        {/* Rueda con X integrada */}
        <circle
          cx="26.5"
          cy="20"
          r="7.8"
          stroke="white"
          strokeWidth="2.2"
        />
        <circle
          cx="26.5"
          cy="20"
          r="5.1"
          stroke="white"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <path
          d="M21.4 14.9L31.6 25.1M31.6 14.9L21.4 25.1"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="26.5" cy="20" r="1.9" fill="white" />
      </svg>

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
