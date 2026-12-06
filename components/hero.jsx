import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "./ui/button";
import HeroReveal from "./hero-reveal";
import HeroTilt from "./hero-tilt";

export default function HeroSection() {
  return (
    <section className="container relative pt-32 md:pt-40">
      <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[32rem] w-[min(60rem,100vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(255_255_255/0.09),transparent)]" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4 animate-fade-up">
        <p className="label">— SensAI / AI career coach</p>
        <p className="label">Insights · Resume · Letters · Interview</p>
      </div>

      <div className="grid gap-10 py-12 md:grid-cols-12 md:py-20">
        <h1 className="font-display text-5xl font-medium leading-[0.95] tracking-[-0.035em] animate-fade-up [animation-delay:80ms] md:col-span-9 md:text-7xl lg:text-8xl">
          <span className="gradient-title">Build the career</span>
          <br />
          <span className="bg-gradient-to-r from-[#8e8d88] to-[#3a3a38] bg-clip-text text-transparent">you&apos;re aiming for.</span>
        </h1>
        <div className="flex flex-col justify-end gap-6 animate-fade-up [animation-delay:160ms] md:col-span-3">
          <p className="leading-relaxed text-muted-foreground">
            Industry insights, an ATS-ready resume, tailored cover letters and mock interviews — personalised to your
            skills by AI.
          </p>
          <div className="flex flex-col gap-2">
            <Link href="/dashboard">
              <Button size="lg" className="w-full justify-between">
                Get started <ArrowRight />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button size="lg" variant="outline" className="w-full justify-between">
                How it works <ArrowUpRight />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <HeroTilt>
      <figure className="animate-fade-up [animation-delay:240ms]">
        <div className="glow-border border border-border bg-gradient-to-b from-white/[0.06] to-transparent p-2 shadow-[0_40px_120px_-40px_rgb(255_255_255/0.15)]">
          <HeroReveal alt="Career coach and candidate in a mock interview" />
        </div>
        <figcaption className="label mt-3 flex justify-between">
          <span>Fig. 01 — Mock interview</span>
          <span>Scroll, then hover to reveal colour</span>
        </figcaption>
      </figure>
      </HeroTilt>
    </section>
  );
}
