import { AWARDS, AWARDS_COPY, TALLY } from "@/data/awards";

/** Awards with the camera switched off: the same objects, listed to be read. */
export function AwardsStatic() {
  return (
    <section id="awards" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-gold/70" />
        {AWARDS_COPY.eyebrow}
      </p>
      <h2 className="display mt-4 max-w-3xl text-4xl leading-[0.92] text-bone sm:text-6xl">
        {AWARDS_COPY.heading.join(" ")}
      </h2>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash">{AWARDS_COPY.body}</p>

      <ol className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {AWARDS.map((a) => (
          <li key={a.id} className="border-l-2 border-gold/40 pl-4">
            <p className="hud-type text-[0.58rem] text-gold">{a.year}</p>
            <h3 className="display mt-1 text-xl text-bone">{a.title}</h3>
            <p className="hud-type mt-1 text-[0.55rem] text-ash-dim">{a.body}</p>
          </li>
        ))}
      </ol>

      <ol className="mt-16 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {TALLY.map((t) => (
          <li key={t.label}>
            <p className="display text-5xl text-gold">{t.figure}</p>
            <p className="hud-type mt-2 text-[0.58rem] text-ash">{t.label}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
