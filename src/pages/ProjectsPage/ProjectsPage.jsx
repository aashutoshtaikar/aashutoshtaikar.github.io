import { NavLink, useParams } from "react-router-dom";
import data from "../../data.json";
import Project from "../../components/Project/Project";

const categoryLabels = { cpp: "C/C++", web: "Java & Go", misc: "Miscellaneous" };

export default function ProjectsPage() {
  const { category } = useParams();
  const groups = category ? data.projectsPage.filter((group) => group.category === category) : data.projectsPage;

  return (
    <div className="section projects-page">
      <header className="projects-heading">
        <h1>Projects.</h1>
        <p>Work in parallel computing, distributed systems, and embedded hardware.</p>
      </header>
      <nav className="filters" aria-label="Project categories">
        <NavLink to="/projects" end>All projects</NavLink>
        {data.projectsPage.map((group) => (
          <NavLink key={group.category} to={`/projects/${group.category}`}>
            {categoryLabels[group.category]}
          </NavLink>
        ))}
      </nav>
      {groups.length === 0 && <p>Choose a category above to browse projects.</p>}
      {groups.map((group) => (
        <section className="project-group" key={group.category}>
          <h2>{categoryLabels[group.category]}</h2>
          <div className="project-grid">
            {group.projects.map((project) => <Project key={project.link} project={project} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
