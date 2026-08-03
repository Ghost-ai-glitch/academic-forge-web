import { GraduationCap } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="gradient-brand shadow-glow flex size-9 items-center justify-center rounded-xl">
        <GraduationCap className="text-primary-foreground size-5" aria-hidden />
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight">
          Edu<span className="text-gradient">Core</span>
        </span>
      )}
    </span>
  );
}
