import { cn } from "@/lib/utils";

interface DotGridProps {
    className?: string;

    variant?: "dots" | "lines";

    fade?: boolean;
}

export function DotGrid({
  className,
  variant = "dots",
  fade = true,
}: DotGridProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0",
        variant === "lines" ? "bg-line-grid" : "bg-dot-grid",
        fade && "mask-fade",
        className
      )}
    />
  );
}