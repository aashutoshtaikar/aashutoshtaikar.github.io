import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Nav from "./components/Nav/Nav";
import HomePage from "./pages/HomePage/HomePage";
import ProjectsPage from "./pages/ProjectsPage/ProjectsPage";
import SkillsPage from "./pages/SkillsPage/SkillsPage";
import AppsPage from "./pages/AppsPage/AppsPage";
import Jotboard from "./myapps/jotboard/Jotboard";
import "./App.css";

function PageEffects() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    if (typeof IntersectionObserver === "undefined" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    const elements = document.querySelectorAll("[data-reveal]:not(.is-visible)");
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add("will-reveal");
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      elements.forEach((element) => element.classList.remove("will-reveal"));
    };
  }, [pathname, hash, key]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav />
      <PageEffects />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:category?" element={<ProjectsPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/apps" element={<AppsPage />} />
          <Route path="/apps/jotboard" element={<Jotboard />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <footer id="contact" className="site-footer">
        <div className="footer-inner">
          <h2>Get in touch.</h2>
          <a className="text-link" href="mailto:ataikar@outlook.com">ataikar@outlook.com <span aria-hidden="true">↗</span></a>
          <div className="footer-bottom">
            <span>Aashutosh Taikar</span>
            <a href="https://github.com/aashutoshtaikar/">GitHub</a>
            <a href="https://www.linkedin.com/in/aashutoshtaikar/">LinkedIn</a>
          </div>
        </div>
      </footer>
    </BrowserRouter>
  );
}

export default App;
