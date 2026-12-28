import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../../../context/PortfolioContext";
import styles from "./FeaturdPortfolio.module.css";

const AUTOPLAY_DELAY = 5500;

const splitTech = (technology) =>
  String(technology || "")
    .split(/[,|/·]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const FeaturedPortfolio = () => {
  const { projects = [], loading } = usePortfolio();
  const featured = useMemo(
    () => (Array.isArray(projects) ? projects.slice(0, 6) : []),
    [projects],
  );

  const sectionRef = useRef(null);
  const pointerStart = useRef(null);

  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [featured.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const total = featured.length;

  const goTo = useCallback(
    (index) => {
      if (total === 0) return;
      setActiveIndex(((index % total) + total) % total);
    },
    [total],
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  // Autoplay: resets whenever the active slide changes or the user pauses.
  useEffect(() => {
    if (
      !visible ||
      isPaused ||
      isReducedMotion ||
      total < 2 ||
      !featured[activeIndex]
    ) {
      return;
    }

    const timer = setTimeout(() => {
      setActiveIndex((index) => (index + 1) % total);
    }, AUTOPLAY_DELAY);

    return () => clearTimeout(timer);
  }, [visible, isPaused, isReducedMotion, total, activeIndex, featured]);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    }
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse") return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    if (!pointerStart.current) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    pointerStart.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  };

  const handleCardMouseMove = (event) => {
    if (isReducedMotion) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    card.style.setProperty("--mx", `${px * 100}%`);
    card.style.setProperty("--my", `${py * 100}%`);
    card.style.setProperty("--ry", `${(px - 0.5) * 8}deg`);
    card.style.setProperty("--rx", `${(0.5 - py) * 8}deg`);
  };

  const handleCardMouseLeave = (event) => {
    const card = event.currentTarget;
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "50%");
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--rx", "0deg");
  };

  const railWords = useMemo(() => {
    const defaults = [
      "React",
      "Node.js",
      "Express",
      "MySQL",
      "JavaScript",
      "CSS",
      "REST API",
      "UI / UX",
    ];
    const fromProjects = featured.flatMap((project) =>
      splitTech(project.technology),
    );
    const unique = [...new Set([...fromProjects, ...defaults])];
    return unique.slice(0, 8);
  }, [featured]);

  // ---------- Loading: skeleton cards ----------
  if (loading) {
    return (
      <section className={styles.featured}>
        <div className={styles.container}>
          <div className={styles.header}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              Portfolio
            </span>
            <h2 className={styles.title}>
              Featured <span className={styles.gradient}>Projects</span>
            </h2>
            <p className={styles.subtitle}>Some of my best work</p>
          </div>
          <div className={styles.grid}>
            {[1, 2, 3].map((n) => (
              <div key={n} className={styles.skeletonCard}>
                <div className={styles.skeletonImage} />
                <div className={styles.skeletonContent}>
                  <div
                    className={styles.skeletonLine}
                    style={{ width: "70%" }}
                  />
                  <div
                    className={styles.skeletonLine}
                    style={{ width: "90%" }}
                  />
                  <div
                    className={styles.skeletonLine}
                    style={{ width: "50%" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ---------- No projects: render nothing ----------
  if (total === 0) return null;

  const activeProject = featured[activeIndex];

  return (
    <section
      ref={sectionRef}
      className={`${styles.featured} ${visible ? styles.visible : ""}`}
      id="portfolio"
    >
      {/* Background decoration */}
      <div className={styles.glow1} aria-hidden="true" />
      <div className={styles.glow2} aria-hidden="true" />

      <div className={styles.container}>
        {/* ---------- Header ---------- */}
        <div className={styles.header}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            Portfolio
          </span>
          <h2 className={styles.title}>
            Featured <span className={styles.gradient}>Projects</span>
          </h2>
          <p className={styles.subtitle}>Some of my best work</p>
        </div>

        {/* ---------- Carousel ---------- */}
        <div
          className={styles.carouselShell}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          <div className={styles.stage}>
            <div
              className={styles.viewport}
              role="region"
              aria-roledescription="carousel"
              aria-label="Featured projects"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                pointerStart.current = null;
              }}
            >
              <div
                className={styles.track}
                style={{
                  transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
                }}
              >
                {featured.map((project, index) => {
                  const isActive = index === activeIndex;
                  const techList = splitTech(project.technology);

                  return (
                    <div
                      key={project.id ?? index}
                      className={`${styles.slide} ${
                        isActive ? styles.slideActive : ""
                      }`}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${index + 1} of ${total}`}
                      aria-hidden={!isActive}
                    >
                      <article
                        className={styles.slideCard}
                        onMouseMove={
                          isActive ? handleCardMouseMove : undefined
                        }
                        onMouseLeave={
                          isActive ? handleCardMouseLeave : undefined
                        }
                      >
                        {/* ---------- MEDIA ---------- */}
                        <div className={styles.slideMedia}>
                          {project.image ? (
                            <img
                              src={project.image}
                              alt={project.title}
                              className={styles.slideImage}
                              loading={index === 0 ? "eager" : "lazy"}
                            />
                          ) : (
                            <div className={styles.imagePlaceholder}>
                              <span>No Image</span>
                            </div>
                          )}

                          <div
                            className={styles.mediaOverlay}
                            aria-hidden="true"
                          />

                          <span className={styles.mediaBadge}>
                            <span className={styles.mediaBadgeDot} />
                            Featured
                          </span>

                          {project.technology && (
                            <div className={styles.techBadge}>
                              {project.technology}
                            </div>
                          )}
                        </div>

                        {/* ---------- CONTENT ---------- */}
                        <div className={styles.slideBody}>
                          <div className={styles.slideMeta}>
                            <span className={styles.slideIndex}>
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className={styles.slideDivider} />
                            <span className={styles.slideTotal}>
                              {String(total).padStart(2, "0")}
                            </span>
                          </div>

                          <h3 className={styles.cardTitle}>{project.title}</h3>

                          <p className={styles.cardDescription}>
                            {project.description
                              ? project.description.substring(0, 180) +
                                (project.description.length > 180 ? "…" : "")
                              : "No description provided."}
                          </p>

                          {techList.length > 0 && (
                            <div className={styles.techChips}>
                              {techList.map((tech) => (
                                <span key={tech} className={styles.techChip}>
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className={styles.slideActions}>
                            <Link
                              to={`/portfolio/${project.id}`}
                              className={styles.primaryLink}
                              tabIndex={isActive ? 0 : -1}
                            >
                              View Project
                              <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                              </svg>
                            </Link>

                            {project.live_link && (
                              <a
                                href={project.live_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.secondaryLink}
                                tabIndex={isActive ? 0 : -1}
                              >
                                Live Demo
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                  <polyline points="15 3 21 3 21 9" />
                                  <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ---------- Vertical tech marquee ---------- */}
            <div className={styles.verticalRail} aria-hidden="true">
              {[railWords, [...railWords].reverse()].map((words, column) => (
                <div key={column} className={styles.railColumn}>
                  <div
                    className={`${styles.railTrack} ${
                      column === 0 ? styles.railUp : styles.railDown
                    }`}
                  >
                    {[0, 1].map((group) => (
                      <div key={group} className={styles.railGroup}>
                        {words.map((word, wordIndex) => (
                          <span
                            key={`${column}-${group}-${wordIndex}`}
                            className={styles.railWord}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ---------- Controls ---------- */}
          {total > 1 && (
            <>
              <div className={styles.controls}>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={prev}
                  aria-label="Previous project"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                <div className={styles.dots}>
                  {featured.map((project, index) => (
                    <button
                      key={project.id ?? index}
                      type="button"
                      className={`${styles.dot} ${
                        index === activeIndex ? styles.dotActive : ""
                      }`}
                      onClick={() => goTo(index)}
                      aria-label={`Go to ${project.title || `project ${index + 1}`}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={next}
                  aria-label="Next project"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              <div className={styles.progressTrack} aria-hidden="true">
                <span
                  key={activeIndex}
                  className={`${styles.progressFill} ${
                    isPaused || isReducedMotion ? styles.progressPaused : ""
                  }`}
                  style={{ animationDuration: `${AUTOPLAY_DELAY}ms` }}
                />
              </div>
            </>
          )}
        </div>

        {/* ---------- See All ---------- */}
        <div className={styles.seeAll}>
          <Link to="/portfolio" className={styles.seeAllBtn}>
            See All Projects
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Preload hidden reference to keep active project meaningful for a11y */}
      <span className={styles.srOnly} aria-live="polite">
        {activeProject
          ? `Showing ${activeProject.title}, project ${activeIndex + 1} of ${total}`
          : ""}
      </span>
    </section>
  );
};

export default FeaturedPortfolio;
