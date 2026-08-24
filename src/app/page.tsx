import { ReelSequence } from "@/components/Reel/ReelSequence";
import { ProcessSequence } from "@/components/Process/ProcessSequence";
import { AboutSequence } from "@/components/About/AboutSequence";
import { AwardsSequence } from "@/components/Awards/AwardsSequence";
import { ClientsSequence } from "@/components/Clients/ClientsSequence";
import { TestimonialsSequence } from "@/components/Testimonials/TestimonialsSequence";
import { SocialSequence } from "@/components/Social/SocialSequence";
import { FinaleSequence } from "@/components/Finale/FinaleSequence";

/**
 * THE WHOLE FILM.
 *
 *   HERO      → [into the monitor]
 *   WORK      → [back out through the glass]
 *   SERVICES  → [off the lens; the rig, the crew, the room goes dark]
 *   PROCESS   → [the board turns out to be one thing on a much bigger wall]
 *   ABOUT     → [into the last photograph; it drains to monochrome]
 *   AWARDS    → [the photograph turns out to be framed; the room goes black]
 *   CLIENTS   → [a projector strikes on; the wall becomes light]
 *   TESTIMONIALS → [the light becomes paper, and the paper is evidence]
 *   SOCIAL    → [SHUTTER — the only hard cut in the film, and it is earned]
 *   FINALE    → [SHUTTER — back on the set, empty, one camera left running]
 *   CONTACT   → opens over the frozen frame rather than navigating away
 *
 * The handoffs in brackets are the point. Every one is a camera move that ends
 * exactly where the next section begins, so nothing here is ever cut TO — with
 * two deliberate exceptions, both shutters, both at the moment the film leaves
 * the building it has been walking through since the first frame.
 */
export default function Home() {
  return (
    <>
      <ReelSequence />
      <ProcessSequence />
      <AboutSequence />
      <AwardsSequence />
      <ClientsSequence />
      <TestimonialsSequence />
      <SocialSequence />
      <FinaleSequence />
    </>
  );
}
