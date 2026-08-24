import { CLIENTS, CLIENTS_COPY, ROSTER } from "@/data/clients";

/** Clients with the projector off: the same roster, listed to be read. */
export function ClientsStatic() {
  return (
    <section id="clients" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-gold/70" />
        {CLIENTS_COPY.eyebrow}
      </p>
      <h2 className="display mt-4 max-w-3xl text-4xl leading-[0.92] text-bone sm:text-6xl">
        {CLIENTS_COPY.heading.join(" ")}
      </h2>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash">{CLIENTS_COPY.body}</p>

      <ul className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
        {CLIENTS.map((c) => (
          <li key={c.id}>
            <div className="relative aspect-video overflow-hidden bg-ink-2">
              <img
                src={c.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-70"
              />
            </div>
            <h3 className="display mt-3 text-xl text-bone">{c.name}</h3>
            <p className="hud-type mt-1 text-[0.55rem] text-ash-dim">
              {c.project} · {c.year}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-10 max-w-3xl text-sm leading-loose text-ash-dim">
        {ROSTER.join(" · ")}
      </p>
    </section>
  );
}
