import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      <span className="h-px w-8 bg-rose" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && <Eyebrow className={cn(align === "center" && "justify-center")}>{eyebrow}</Eyebrow>}
      <h2 className="mt-4 text-4xl leading-[1.05] text-balance-pretty md:text-5xl">{title}</h2>
      {intro && <p className="mt-5 text-base leading-relaxed text-muted-foreground">{intro}</p>}
    </div>
  );
}

const pill =
  "inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[0.72rem] font-medium uppercase tracking-[0.22em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export const pillStyles = {
  solid: cn(pill, "bg-primary text-primary-foreground hover:bg-rose hover:text-ink"),
  outline: cn(pill, "border border-foreground/30 text-foreground hover:border-foreground hover:bg-foreground hover:text-background"),
  rose: cn(pill, "bg-gradient-rose text-ink shadow-soft hover:brightness-105"),
  light: cn(pill, "border border-ink-foreground/40 text-ink-foreground hover:bg-ink-foreground hover:text-ink"),
};

export function BookButton({ className, label = "Book an appointment", variant = "solid" }: {
  className?: string;
  label?: string;
  variant?: keyof typeof pillStyles;
}) {
  return (
    <Link to="/booking" className={cn(pillStyles[variant], className)}>
      {label}
    </Link>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-sand/50">
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-16 md:px-10 md:pb-20 md:pt-24">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-5 max-w-3xl text-5xl leading-[1.02] text-balance-pretty md:text-7xl">{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">{intro}</p>}
      </div>
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-rose/30" aria-hidden />
      <div className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full border border-rose/20" aria-hidden />
    </section>
  );
}
