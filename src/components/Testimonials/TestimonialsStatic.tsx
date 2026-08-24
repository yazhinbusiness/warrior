import { TESTIMONIALS, TESTIMONIALS_COPY } from "@/data/testimonials";

/** Testimonials with the camera off: the same evidence, stacked to be read. */
export function TestimonialsStatic() {
  return (
    <section id="testimonials" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-gold/70" />
        {TESTIMONIALS_COPY.eyebrow}
      </p>
      <h2 className="display mt-4 max-w-3xl text-4xl leading-[0.92] text-bone sm:text-6xl">
        {TESTIMONIALS_COPY.heading.join(" ")}
      </h2>

      <ol className="mt-12 grid gap-10 lg:grid-cols-2">
        {TESTIMONIALS.map((t) => (
          <li key={t.id} className="border-l-2 border-gold/40 pl-5">
            <blockquote className="text-lg leading-relaxed text-bone">{t.quote}</blockquote>
            <p className="display mt-4 text-base text-bone">{t.name}</p>
            <p className="hud-type mt-1 text-[0.55rem] text-ash-dim">
              {t.role} · {t.company}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
