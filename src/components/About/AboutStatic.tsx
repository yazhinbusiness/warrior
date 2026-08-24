import { ABOUT_COPY, MEMORIES } from "@/data/about";

/**
 * ABOUT, with the camera switched off.
 *
 * Same wall, same memories, same words — laid out to be read at the reader's
 * own pace instead of found by a light. Simplified choreography, never removed
 * content: every photograph and every caption that appears in the moving
 * version appears here too.
 */
export function AboutStatic() {
  return (
    <section id="about" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-gold/70" />
        {ABOUT_COPY.eyebrow}
      </p>
      <h2 className="display mt-4 max-w-3xl text-4xl leading-[0.92] text-bone sm:text-6xl">
        {ABOUT_COPY.heading.join(" ")}
      </h2>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash">{ABOUT_COPY.body}</p>

      <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
        {MEMORIES.map((m) => (
          <li key={m.id}>
            <figure className="aw-mem aw-mem--static">
              <span className="aw-mem__plate">
                <img src={m.src} alt={m.label} loading="lazy" decoding="async" />
              </span>
            </figure>
            <p className="hud-type mt-4 text-[0.58rem] text-gold">{m.year}</p>
            <h3 className="display mt-1 text-xl text-bone">{m.label}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ash">{m.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
