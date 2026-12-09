import { Link } from "react-router-dom";
import Project from "../../components/Project/Project";
import data from "../../data.json";

const featured = data.projectsPage.map(({ title, projects }) => ({ title, project: projects[0] }));
const skills = [
  ["Applications & identity", "Java, Spring Boot, TypeScript, React, Angular, Node.js, Auth0, OIDC, SAML"],
  ["Cloud & delivery", "AWS, Docker, Kubernetes, Helm, Jenkins, Ansible, GitHub Actions"],
  ["Data & scripting", "PostgreSQL, Oracle, MySQL, SQL Server, MongoDB, Python, Bash"],
];
const experience = [
  {
    company: "Fitch Learning",
    role: "Senior Software Engineer",
    period: "Dec 2025 – Present",
    description: "Modernize enterprise learning and certification applications. Designed the move from Okta to Auth0, integrated single sign-on, and led deployment automation work during the platform migration.",
  },
  {
    company: "Moody’s Analytics",
    role: "Senior Software Engineer",
    period: "Oct 2022 – Dec 2025",
    description: "Led the redesign of an enterprise exam-booking platform across the booking interface and Java/Spring APIs. Built the Datahub application with an Angular front end and role-based access to business data.",
  },
  {
    company: "Deloitte Consulting LLP",
    role: "Java Developer Solution Specialist",
    period: "Aug 2021 – Jan 2022",
    description: "Built and maintained web services, interfaces, and batch jobs for a benefits portal used to review documents and process applications.",
  },
  {
    company: "Marlabs Inc.",
    role: "Programmer/Analyst → Software Application Developer",
    period: "Jun 2019 – Aug 2021",
    description: "Built Spring Boot microservices and Angular applications for client projects, and automated cloud provisioning and deployments with AWS CloudFormation and Concourse CI.",
  },
];
const education = [
  ["Georgian College", "Graduate Certificate in Project Management", "2022"],
  ["Oregon State University", "Master of Engineering in Electrical and Computer Engineering", "2018"],
  ["University of Mumbai", "Bachelor of Engineering in Electronics and Telecommunications", "2015"],
];

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-inner">
          <p className="eyebrow">Senior software engineer</p>
          <h1 id="hero-title">Aashutosh Taikar<span>.</span></h1>
          <p className="hero-description">I build and modernize enterprise applications, from Java services and web interfaces to identity and cloud deployments.</p>
          <div className="hero-actions">
            <Link className="button" to="/#work">Explore my work <span aria-hidden="true">↓</span></Link>
            <Link className="hero-link" to="/#about">About me <span aria-hidden="true">›</span></Link>
          </div>
        </div>
      </section>

      <section id="work" className="section work-section">
        <div className="section-heading" data-reveal>
          <h2>Selected work.</h2>
          <Link className="text-link" to="/projects">All projects <span aria-hidden="true">›</span></Link>
        </div>
        <div className="project-grid">
          {featured.map(({ title, project }) => (
            <Project key={project.link} project={project} category={title} featured />
          ))}
        </div>
      </section>

      <section id="experience" className="section experience-section" aria-labelledby="experience-title">
        <div className="section-heading" data-reveal>
          <h2 id="experience-title">Experience.</h2>
        </div>
        <ol className="experience-list">
          {experience.map(({ company, role, period, description }) => (
            <li key={company} data-reveal>
              <div>
                <h3>{company}</h3>
                <p className="experience-period">{period}</p>
              </div>
              <div>
                <p className="experience-role">{role}</p>
                <p className="experience-description">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="about" className="about-section">
        <div className="section">
          <div className="about-intro" data-reveal>
            <p className="eyebrow">About me</p>
            <h2>From application code to cloud infrastructure.</h2>
            <p>I work across application development and production operations. I mentor developers and DevOps teams and help keep services running during platform upgrades and migrations.</p>
          </div>
          <div className="education" data-reveal>
            <h3>Education</h3>
            <ul>
              {education.map(([school, credential, year]) => (
                <li key={school}><strong>{school}</strong> · {credential} · {year}</li>
              ))}
            </ul>
          </div>
          <div className="skills-grid">
            {skills.map(([name, stack]) => (
              <article data-reveal key={name}>
                <h3>{name}</h3>
                <p>{stack}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
