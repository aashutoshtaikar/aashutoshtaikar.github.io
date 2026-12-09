import { useLayoutEffect, useRef } from "react";
import { skills } from "../../skills";
import "./SkillsPage.css";

function edgeOffset(index) {
  return Math.ceil(index / 2) * (index % 2 ? -1 : 1);
}

function ease(value) {
  return value * value * (3 - 2 * value);
}

export default function SkillsPage() {
  const deckRef = useRef(null);

  useLayoutEffect(() => {
    const deck = deckRef.current;
    const stage = deck.firstElementChild;
    const cards = Array.from(deck.querySelectorAll(".skills-card"));
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)");
    let frame = null;

    function update() {
      frame = null;
      const start = parseFloat(window.getComputedStyle(stage).top);
      const distance = deck.offsetHeight - stage.offsetHeight;
      if (distance <= 0) return;
      const progress = Math.min(1, Math.max(0, (start - deck.getBoundingClientRect().top) / distance));
      const position = progress * cards.length;

      const current = Math.min(cards.length - 1, Math.floor(position));
      const step = position - current;
      const opening = ease(Math.min(1, step * 3));
      const closing = ease(Math.max(0, step * 3 - 2));
      const amount = opening - closing;

      cards.forEach((card, index) => {
        const active = index === current;
        const direction = current === 0 || current === cards.length - 1
          ? Math.sign(edgeOffset(index) - edgeOffset(current))
          : Math.sign(index - current);
        card.style.setProperty("--card-open", String(active ? amount : 0));
        card.style.setProperty("--card-spin", `${active ? (opening + closing) * 360 : 0}deg`);
        card.style.setProperty("--card-push", String(active ? 0 : direction * amount));
        card.style.setProperty("--card-dim", String(active ? 0 : amount));
        card.style.setProperty("--card-layer", String(active && amount > 0 ? cards.length + 1 : cards.length - index));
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
          <ul className="skills-card-stack">
            {skills.map(([name, icon, stack], index) => (
              <li className="skills-card" key={name} style={{
                "--card-depth": index,
                "--card-edge": edgeOffset(index),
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
