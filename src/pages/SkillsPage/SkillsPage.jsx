import { useLayoutEffect, useRef } from "react";
import { skills } from "../../skills";
import "./SkillsPage.css";

function ease(value) {
  return value * value * (3 - 2 * value);
}

export default function SkillsPage() {
  const deckRef = useRef(null);

  useLayoutEffect(() => {
    const deck = deckRef.current;
    const stack = deck.querySelector(".skills-card-stack");
    const cards = Array.from(deck.querySelectorAll(".skills-card"));
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)");
    let frame = null;

    function update() {
      frame = null;
      const { top } = stack.getBoundingClientRect();
      const stride = stack.offsetHeight / cards.length;
      if (stride <= 0) return;

      // Start with a closed deck even when the introduction fits on screen.
      const viewportHeight = window.innerHeight;
      const trigger = Math.min(top + window.scrollY, viewportHeight * .55);
      const remainingScroll = document.documentElement.scrollHeight - viewportHeight;
      const distance = Math.max(1, Math.min(stride * cards.length, remainingScroll - (top + window.scrollY - trigger)));
      const position = Math.max(0, (trigger - top) / distance * cards.length);
      let opened = 0;

      cards.forEach((card, index) => {
        const amount = ease(Math.min(1, Math.max(0, (position - index) / .8)));
        card.style.setProperty("--card-open", String(amount));
        card.style.setProperty("--card-spin", `${amount * 360}deg`);
        card.style.setProperty("--card-offset", `${opened * stride + (index - opened) * 2}px`);
        opened += amount;
      });
    }

    function queueUpdate() {
      if (motion.matches && frame === null) frame = window.requestAnimationFrame(update);
    }

    function syncMotion() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      deck.classList.toggle("skills-deck-animated", motion.matches);
      if (motion.matches) update();
    }

    syncMotion();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    motion.addEventListener("change", syncMotion);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      motion.removeEventListener("change", syncMotion);
    };
  }, []);

  return (
    <section className="skills-deck" ref={deckRef} aria-labelledby="skills-title">
      <div className="skills-stage">
        <div className="skills-stage-inner">
          <h1 id="skills-title">Technical Skills</h1>
          <p className="skills-scroll-hint">Scroll through the deck <span aria-hidden="true">↓</span></p>
          <ul className="skills-card-stack" style={{ "--card-count": skills.length }}>
            {skills.map(([name, icon, stack], index) => (
              <li className="skills-card" key={name} style={{
                "--card-depth": index,
                "--card-order": skills.length - index,
              }}>
                <div className="skills-card-face">
                  <div className="skills-card-heading">
                    <span className="skill-icon" aria-hidden="true">
                      <span className={`skill-icon-shape ${icon}`} />
                    </span>
                    <h2>{name}</h2>
                  </div>
                  <p className="skills-card-content">{stack}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
