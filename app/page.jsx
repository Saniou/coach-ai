import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/hero";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { features } from "@/data/features";
import { testimonial } from "@/data/testimonial";
import { faqs } from "@/data/faqs";
import { howItWorks } from "@/data/howltWorks";

const STATS = [
  { value: "50+", label: "Industries covered" },
  { value: "1000+", label: "Interview questions" },
  { value: "05", label: "Quiz languages" },
  { value: "24/7", label: "AI support" },
];

function SectionHead({ num, eyebrow, title, aside }) {
  return (
    <div className="mb-12 grid gap-6 border-t border-border pt-6 md:grid-cols-12">
      <p className="label md:col-span-3">
        {num} — {eyebrow}
      </p>
      <h2 className="gradient-title text-3xl md:col-span-6 md:text-5xl">{title}</h2>
      {aside && <p className="text-muted-foreground md:col-span-3">{aside}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <HeroSection />

      <section className="container py-24 md:py-32">
        <SectionHead
          num="01"
          eyebrow="Features"
          title="Everything you need to grow."
          aside="One workspace for every step of the job hunt."
        />
        <div className="grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group flex min-h-64 flex-col border-b border-r border-border bg-gradient-to-b from-transparent to-transparent p-6 transition-colors duration-300 hover:from-white/[0.06]"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs text-muted-foreground">F.0{i + 1}</span>
                <span className="text-muted-foreground transition-colors group-hover:text-foreground">{f.icon}</span>
              </div>
              <h3 className="mt-auto font-display text-xl font-medium tracking-[-0.02em]">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container">
        <div className="grid grid-cols-2 border-y border-border md:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`py-10 ${i ? "md:border-l" : ""} ${i % 2 ? "border-l" : ""} border-border px-6`}>
              <p className="text-gradient-brand font-display text-4xl font-medium tracking-[-0.03em] md:text-6xl">{s.value}</p>
              <p className="label mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="container scroll-mt-24 py-24 md:py-32">
        <SectionHead num="02" eyebrow="Process" title="Four steps to your next offer." />
        <ol className="border-t border-border">
          {howItWorks.map((item, i) => (
            <li
              key={item.title}
              className="group grid gap-2 border-b border-border bg-gradient-to-r from-transparent to-transparent py-6 transition-colors duration-300 hover:from-white/[0.06] md:grid-cols-12 md:items-center md:px-4"
            >
              <span className="font-mono text-sm text-muted-foreground md:col-span-3">0{i + 1}</span>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] md:col-span-4">{item.title}</h3>
              <p className="text-muted-foreground md:col-span-4">{item.description}</p>
              <span className="hidden justify-self-end text-muted-foreground group-hover:text-foreground md:col-span-1 md:block">
                {item.icon}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="container py-12 md:py-20">
        <SectionHead num="03" eyebrow="Testimonials" title="Loved by job seekers." />
        <div className="grid border-l border-t border-border md:grid-cols-3">
          {testimonial.map((t) => (
            <figure key={t.author} className="flex flex-col border-b border-r border-border bg-gradient-to-br from-white/[0.04] to-transparent p-6 md:p-8">
              <blockquote className="flex-1 text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-8 flex items-center gap-3">
                <Image width={40} height={40} src={t.image} alt={t.author} className="rounded-full object-cover grayscale" />
                <div>
                  <p className="text-sm font-medium">{t.author}</p>
                  <p className="label">
                    {t.role} · {t.company}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container py-24 md:py-32">
        <SectionHead num="04" eyebrow="FAQ" title="Frequently asked questions." />
        <div className="md:ml-[25%]">
          <Accordion type="single" collapsible className="border-t border-border">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="gap-6 py-5 text-left text-base hover:no-underline">
                  <span className="flex gap-6">
                    <span className="font-mono text-xs text-muted-foreground">Q.{String(i + 1).padStart(2, "0")}</span>
                    {faq.question}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-14 leading-relaxed text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="container">
        <div className="glow-border relative grid gap-8 overflow-hidden border border-border bg-[radial-gradient(ellipse_at_top_left,rgb(255_255_255/0.12),transparent_60%)] p-8 md:grid-cols-12 md:items-end md:p-12">
          <div className="md:col-span-9">
            <p className="label mb-6">05 — Start</p>
            <h2 className="gradient-title text-4xl tracking-[-0.035em] md:text-6xl">
              Ready to accelerate
              <br />
              your career?
            </h2>
          </div>
          <Link href="/dashboard" className="md:col-span-3">
            <Button size="lg" className="w-full justify-between">
              Start your journey <ArrowRight />
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
