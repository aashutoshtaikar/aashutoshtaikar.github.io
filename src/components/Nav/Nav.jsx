import { Link, NavLink } from "react-router-dom";

export default function Nav() {
  return (
    <header className="site-header">
      <nav className="nav-inner" aria-label="Main navigation">
        <Link className="wordmark" to="/" aria-label="Aashutosh Taikar home">
          <span className="monogram" aria-hidden="true">AT</span>
          <span className="nav-name">Aashutosh Taikar</span>
        </Link>
        <div className="nav-links">
          <Link to="/#about">About</Link>
          <Link to="/#experience">Experience</Link>
          <NavLink to="/skills" aria-label="Technical Skills">
            <span className="nav-skills-full">Technical Skills</span>
            <span className="nav-skills-short" aria-hidden="true">Skills</span>
          </NavLink>
          <NavLink to="/projects">Projects</NavLink>
          <Link to="/#contact">Contact</Link>
        </div>
      </nav>
    </header>
  );
}
