import { POSTS, SOCIAL_COPY } from "@/data/social";
import { CONTACT } from "@/lib/constants";

/** Social with the camera off: the same posts, laid out to be browsed. */
export function SocialStatic() {
  return (
    <section id="social" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-gold/70" />
        {SOCIAL_COPY.eyebrow}
      </p>
      <h2 className="display mt-4 max-w-3xl text-4xl leading-[0.92] text-bone sm:text-6xl">
        {SOCIAL_COPY.heading.join(" ")}
      </h2>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash">{SOCIAL_COPY.body}</p>

      <ul className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {POSTS.map((p) => (
          <li key={p.id}>
            <div className="relative aspect-video overflow-hidden bg-ink-2">
              <img
                src={p.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-80"
              />
            </div>
            <p className="hud-type mt-3 text-[0.55rem] text-gold">{p.kind}</p>
            <h3 className="display mt-1 text-lg text-bone">{p.caption}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ash">{p.note}</p>
          </li>
        ))}
      </ul>

      <a
        className="hud-type mt-10 inline-block text-[0.6rem] tracking-[0.3em] text-gold"
        href={CONTACT.instagram}
        target="_blank"
        rel="noreferrer noopener"
      >
        {SOCIAL_COPY.follow} →
      </a>
    </section>
  );
}
