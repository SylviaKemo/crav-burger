import { cn } from "@/lib/cn";
import SplitChars from "@/components/ui/SplitChars";

export default function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#home"
      aria-label="CRAV home"
      className={cn(
        "font-logo text-[clamp(2.1rem,3.7vw,4.8rem)] leading-none tracking-[0.02em] text-crav-red outline-letters [--outline-w:0.16em]",
        className,
      )}
    >
      <SplitChars text="CRAV" />
    </a>
  );
}
