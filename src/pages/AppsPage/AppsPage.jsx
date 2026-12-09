import { Link } from "react-router-dom";

const apps = [
  {
    name: "Jotboard",
    path: "/apps/jotboard",
    description: "Sketch ideas, draw shapes, and add notes on a whiteboard that grows as you work.",
  },
];

export default function AppsPage() {
  return (
    <section className="section projects-page" aria-labelledby="apps-title">
      <header className="projects-heading">
        <h1 id="apps-title">Apps</h1>
      </header>
      <div className="project-grid">
        {apps.map(({ name, path, description }) => (
          <article className="project-card" key={path}>
            <h3><Link to={path}>{name} <span aria-hidden="true">↗</span></Link></h3>
            <p className="project-description">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
