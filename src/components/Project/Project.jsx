import PropTypes from "prop-types";

const featuredCopy = {
  "C/C++": {
    label: "Parallel computing",
    title: "Signal autocorrelation",
    description: "Compared OpenMP and SIMD on the CPU with OpenCL on the GPU for the same signal-processing workload.",
  },
  "Web(Java/GoLang)": {
    label: "Distributed systems",
    title: "Raft leader election",
    description: "Implemented leader election and failover so a cluster can elect a new leader when the current one fails.",
  },
  Misc: {
    label: "Embedded systems",
    title: "FarmBot",
    description: "Designed the circuitry and wrote microcontroller code for an agricultural robot prototype.",
  },
};

export default function Project({ project, category, featured = false }) {
  const copy = featured ? featuredCopy[category] : project;
  return (
    <article className={featured ? "project-card featured-card" : "project-card"} data-reveal>
      {featured && <p className="eyebrow">{copy.label}</p>}
      <h3><a href={project.link}>{copy.title} <span aria-hidden="true">↗</span></a></h3>
      <p className="project-description">{copy.description}</p>
    </article>
  );
}

Project.propTypes = {
  project: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired,
  }).isRequired,
  category: PropTypes.string,
  featured: PropTypes.bool,
};
