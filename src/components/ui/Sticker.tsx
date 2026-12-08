import { cn } from "@/lib/cn";

type Props = {
  /** One entry per line. */
  lines: string[] | string;
  tone?: "yellow" | "red" | "cream";
  rotate?: number;
  className?: string;
};

const tones = {
  yellow: "text-crav-yellow",
  red: "text-crav-red",
  cream: "text-cream",
} as const;

/** Chunky die-cut text sticker ("SMASHED FRESH", "TOP CLASSIC"...). */
export default function Sticker({ lines, tone = "yellow", rotate = -6, className }: Props) {
  const list = Array.isArray(lines) ? lines : [lines];
  return (
    <span
      className={cn(
        "sticker-text inline-block uppercase leading-[0.85] select-none",
        "font-logo tracking-[0.04em] outline-word",
        tones[tone],
        className,
      )}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {list.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </span>
  );
}
