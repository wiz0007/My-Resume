import { useEffect } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import SiteLayout from "../layout/SiteLayout";
import { routePrefetchers } from "./prefetchRoutes";
import { lazyWithRetry } from "../utils/lazyWithRetry";

const HomePage = lazyWithRetry(routePrefetchers["/"]);
const ContactPage = lazyWithRetry(routePrefetchers["/contact"]);
const ProcessPage = lazyWithRetry(routePrefetchers["/process"]);
const ProfilePage = lazyWithRetry(routePrefetchers["/profile"]);
const ProjectsPage = lazyWithRetry(routePrefetchers["/projects"]);
const SkillsPage = lazyWithRetry(routePrefetchers["/skills"]);

const ResumeRedirect = () => {
  useEffect(() => {
    window.location.replace("/resume.pdf");
  }, []);
  return null;
};

const AllRoutes = () => (
  <Routes>
    <Route element={<SiteLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/process" element={<ProcessPage />} />
      <Route path="/skills" element={<SkillsPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/resume" element={<ResumeRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

export default AllRoutes;
