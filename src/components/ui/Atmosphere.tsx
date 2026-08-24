/**
 * THE AIR IN THE ROOM.
 *
 * Haze at two depths, dust, bloom, grain and a vignette — the stack that makes
 * a flat dark div read as a photographed space. Every cinematic section from
 * here on shares this one component rather than growing its own copy, so the
 * whole back half of the site is lit by the same instrument.
 *
 * The two haze layers read `--cam-x` / `--cam-y` off the nearest pinned
 * ancestor and drift at fractions of it. Depth in a flat medium is parallax and
 * nothing else, so a section that does not publish those variables simply gets
 * still air — which is correct, not broken.
 */
export function Atmosphere({
  /** `far` sits behind the subject, `near` in front of it. */
  layer,
}: {
  layer: "far" | "near";
}) {
  if (layer === "far") {
    return <div className="atm atm--far" aria-hidden="true" />;
  }
  return (
    <>
      <div className="atm atm--near" aria-hidden="true" />
      <div className="atm-bloom" aria-hidden="true" />
      <div className="atm-dust" aria-hidden="true" />
      <div className="atm-grain" aria-hidden="true" />
      <div className="atm-vignette" aria-hidden="true" />
    </>
  );
}
