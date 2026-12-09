import { cn } from "@/lib/cn";

type Props = {
  text: string;
  className?: string;
  charClassName?: string;
};

/**
 * Renders text as individually animatable `.char` spans.
 * Server-rendered, so there is no layout jump while JS loads. Each letter
 * carries its index as `--i` so CSS animations can stagger them.
 */
export default function SplitChars({ text, className, charClassName }: Props) {
  return (
    <span className={cn("inline-block whitespace-nowrap", className)} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden className={cn("char inline-block", charClassName)} style={{ "--i": i } as React.CSSProperties}>
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}
