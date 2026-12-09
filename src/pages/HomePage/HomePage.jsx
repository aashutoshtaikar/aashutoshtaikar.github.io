import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Project from "../../components/Project/Project";
import data from "../../data.json";
import { skills } from "../../skills";

const featured = data.projectsPage.map(({ title, projects }) => ({ title, project: projects[0] }));
const experience = [
  {
    company: "Fitch Learning",
    logo: "fitch-learning.png",
    role: "Senior Software Engineer",
    period: "Dec 2025 – Present",
    description: "Modernize enterprise learning and certification applications. Designed the move from Okta to Auth0, integrated single sign-on, and led deployment automation work during the platform migration.",
  },
  {
    company: "Moody’s Analytics",
    logo: "moodys.svg",
    darkLogoBackground: true,
    role: "Senior Software Engineer",
    period: "Oct 2022 – Dec 2025",
    description: "Led the redesign of an enterprise exam-booking platform across the booking interface and Java/Spring APIs. Built the Datahub application with an Angular front end and role-based access to business data.",
  },
  {
    company: "Deloitte Consulting LLP",
    logo: "deloitte.png",
    role: "Java Developer Solution Specialist",
    period: "Aug 2021 – Jan 2022",
    description: "Built and maintained web services, interfaces, and batch jobs for a benefits portal used to review documents and process applications.",
  },
  {
    company: "Marlabs Inc.",
    logo: "marlabs.png",
    role: "Software Application Developer",
    period: "Oct 2019 – Aug 2021",
    description: "Built reusable Angular components for Nationwide’s centralized notifications system and provisioned AWS infrastructure with CloudFormation. On the real estate investment portal, helped build four Spring Boot microservices and set up reusable Concourse CI tasks.",
  },
  {
    company: "Marlabs Inc.",
    logo: "marlabs.png",
    role: "Programmer/Analyst",
    period: "Jun 2019 – Oct 2019",
    description: "Built Spring Boot and Hibernate services for an inventory and client management system, configured Jenkins pipelines, and helped deploy containerized services on AWS EC2 and ECS.",
  },
  {
    company: "ON Semiconductor",
    logo: "onsemi.svg",
    role: "Technology Reliability (Programmer) Intern",
    period: "Jun 2018 – Sep 2018",
    description: "Built a Spring MVC and AngularJS application to automate semiconductor reliability testing, with instrument controls, safety checks, and Excel exports for test results.",
  },
  {
    company: "Oregon State University",
    logo: "oregon-state.svg",
    darkLogoBackground: true,
    role: "Graduate Teaching Assistant, Introduction to Parallel Programming",
    period: "Mar 2018 – Jun 2018",
    description: "Coached students during office hours and project reviews and built automated evaluators for parallel programming assignments.",
  },
  {
    company: "Continuum Managed Solutions",
    logo: "continuum.svg",
    role: "Level 1 NOC Support Engineer",
    period: "Oct 2015 – Jun 2016",
    description: "Troubleshot Windows Server and network services, analyzed event logs, and maintained scripts for diagnostics, patching, and recovery.",
  },
];
const education = [
  ["Georgian College", "Graduate Certificate in Project Management", "2022"],
  ["Oregon State University", "Master of Engineering in Electrical and Computer Engineering", "2018"],
  ["University of Mumbai", "Bachelor of Engineering in Electronics and Telecommunications", "2015"],
];

export default function HomePage() {
  const heroRef = useRef(null);
  const experienceRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current;
    const cards = Array.from(experienceRef.current.children);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = null;

    function updateScrollAnimation() {
      frame = null;
      const { top, height } = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (hero.offsetTop - top) / height || 0));
      const viewportHeight = window.innerHeight;
      const cardProgress = cards.map((card) => {
        const { top: cardTop } = card.getBoundingClientRect();
        return Math.min(1, Math.max(0, (.96 * viewportHeight - cardTop) / (.32 * viewportHeight)));
      });

      hero.style.setProperty("--hero-shift", `${progress * -16}%`);
      hero.style.setProperty("--hero-scale", 1 + progress * .26);
      cards.forEach((card, index) => {
        card.style.setProperty("--card-enter", cardProgress[index]);
      });
    }

    function queueUpdate() {
      if (!reducedMotion.matches && frame === null) {
        frame = window.requestAnimationFrame(updateScrollAnimation);
      }
    }

    function resetMotion() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      hero.style.removeProperty("--hero-shift");
      hero.style.removeProperty("--hero-scale");
      cards.forEach((card) => card.style.removeProperty("--card-enter"));
      queueUpdate();
    }

    queueUpdate();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    reducedMotion.addEventListener("change", resetMotion);
    return () => {
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      reducedMotion.removeEventListener("change", resetMotion);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <section ref={heroRef} className="hero" aria-labelledby="hero-title">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-inner">
          <p className="eyebrow">Software Engineer</p>
          <h1 id="hero-title">Aashutosh Taikar<span>.</span></h1>
          <p className="hero-description">I build and modernize enterprise applications, from Java services and web interfaces to identity and cloud deployments.</p>
          <div className="hero-actions">
            <Link className="button" to="/#experience">View experience <span aria-hidden="true">↓</span></Link>
            <Link className="hero-link" to="/#about">About me <span aria-hidden="true">›</span></Link>
          </div>
        </div>
      </section>

      <section id="experience" className="section" aria-labelledby="experience-title">
        <div className="section-heading" data-reveal>
          <h2 id="experience-title">Experience.</h2>
        </div>
        <ol ref={experienceRef} className="experience-list">
          {experience.map(({ company, logo, darkLogoBackground, role, period, description }) => (
            <li key={`${company}-${role}`}>
              <div className="experience-card">
                <div>
                  <div className={darkLogoBackground ? "experience-logo experience-logo-dark" : "experience-logo"}>
                    <img src={`${import.meta.env.BASE_URL}logos/${logo}`} alt="" decoding="async" />
                  </div>
                  <h3>{company}</h3>
                  <p className="experience-period">{period}</p>
                </div>
                <div>
                  <p className="experience-role">{role}</p>
                  <p className="experience-description">{description}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="about" className="about-section" aria-labelledby="about-title">
        <div className="section">
          <div className="about-intro" data-reveal>
            <h2 id="about-title">About Me</h2>
            <h3>From application code to cloud infrastructure.</h3>
            <p>I work across application development and production operations. I mentor developers and DevOps teams and help keep services running during platform upgrades and migrations.</p>
          </div>
          <section className="education" aria-labelledby="education-title" data-reveal>
            <h2 id="education-title">Education</h2>
            <ul>
              {education.map(([school, credential, year]) => (
                <li key={school}><strong>{school}</strong> · {credential} · {year}</li>
              ))}
            </ul>
          </section>
          <section id="skills" className="skills-section" aria-labelledby="home-skills-title">
            <h2 id="home-skills-title" data-reveal>Technical Skills</h2>
            <div className="skills-grid">
              {skills.map(([name, icon, stack]) => (
                <div data-reveal key={name}>
                  <div className="skill-details">
                    <span className="skill-icon" aria-hidden="true">
                      <span className={`skill-icon-shape ${icon}`} />
                    </span>
                    <div>
                      <h3>{name}</h3>
                      <p>{stack}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section id="work" className="section work-section">
        <div className="section-heading" data-reveal>
          <h2>Personal Projects</h2>
          <Link className="text-link" to="/projects">All projects <span aria-hidden="true">›</span></Link>
        </div>
        <div className="project-grid">
          {featured.map(({ title, project }) => (
            <Project key={project.link} project={project} category={title} featured />
          ))}
        </div>
      </section>
    </>
  );
}
