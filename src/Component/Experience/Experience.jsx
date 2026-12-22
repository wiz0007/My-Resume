import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Bug,
  Calendar,
  ExternalLink,
  GitMerge,
  Layers,
  ShieldCheck,
} from "lucide-react";
import SectionAtmosphere from "../SectionAtmosphere/SectionAtmosphere";
import { useReducedMotionPreference } from "../../hooks/useMediaPreferences";
import styles from "./Experience.module.scss";

const INTERNSHIP = {
  role: "Full Stack Developer Intern",
  company: "ModelSuite.AI",
  dates: "10 Jul – 10 Oct 2026",
  duration: "3 mos",
  status: "Completed",
  credentialId: "MS-B59C53C1",
  certificateUrl: "https://talents.modelsuite.ai/verify/MS-B59C53C1",
};

const HIGHLIGHTS = [
  {
    id: "features",
    icon: Layers,
    text: "Architected and deployed full-stack features, reusable UI components, and secure backend REST API endpoints across product workflows.",
  },
  {
    id: "defects",
    icon: Bug,
    text: "Investigated frontend and backend software defects, implemented robust fixes, and verified system behavior across testing environments.",
  },
  {
    id: "agile",
    icon: GitMerge,
    text: "Participated in sprint-based Agile iterations, structured Git workflows, code reviews, and branch merge management.",
  },
];

const Experience = () => {
  const reducedMotion = useReducedMotionPreference();

  return (
    <section
      className={styles.experience}
      id="experience"
      aria-labelledby="experience-heading"
    >
      <SectionAtmosphere accent="#38bdf8" secondary="#818cf8" side="right" subtle />

      <div className={styles.container}>
        <header className={styles.header}>
          <h2 id="experience-heading" className={styles.heading}>
            Industry <span className={styles.accent}>experience.</span>
          </h2>
          <p className={styles.subtitle}>
            Three months shipping full-stack features, fixes, and sprint releases.
          </p>
        </header>

        <motion.article
          className={styles.card}
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className={styles.topBar}>
            <div className={styles.roleIdentity}>
              <div className={styles.companyEmblem} aria-hidden="true">
                <BriefcaseBusiness size={20} strokeWidth={1.8} />
              </div>

              <div className={styles.roleCopy}>
                <div className={styles.titleRow}>
                  <h3 className={styles.roleTitle}>{INTERNSHIP.role}</h3>
                  <span className={styles.statusPill}>
                    <span className={styles.pulseDot} aria-hidden="true" />
                    <span>{INTERNSHIP.status}</span>
                  </span>
                </div>

                <div className={styles.metaLine}>
                  <span className={styles.companyName}>{INTERNSHIP.company}</span>
                  <span className={styles.dot} aria-hidden="true" />
                  <span className={styles.metaItem}>
                    <Calendar size={12} aria-hidden="true" />
                    <span>{INTERNSHIP.dates}</span>
                  </span>
                  <span className={styles.dot} aria-hidden="true" />
                  <span className={styles.monoMeta}>{INTERNSHIP.duration}</span>
                  <span className={styles.dot} aria-hidden="true" />
                  <span className={styles.monoMeta}>{INTERNSHIP.credentialId}</span>
                </div>
              </div>
            </div>

            <a
              href={INTERNSHIP.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.verifyBtn}
              aria-label="Verify ModelSuite.AI internship certificate"
            >
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Verify Certificate</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>

          <ul className={styles.highlightsList}>
            {HIGHLIGHTS.map(({ id, icon: Icon, text }) => (
              <li key={id} className={styles.highlightItem}>
                <span className={styles.highlightIcon} aria-hidden="true">
                  <Icon size={15} strokeWidth={1.85} />
                </span>
                <p className={styles.highlightText}>{text}</p>
              </li>
            ))}
          </ul>
        </motion.article>
      </div>
    </section>
  );
};

export default Experience;
