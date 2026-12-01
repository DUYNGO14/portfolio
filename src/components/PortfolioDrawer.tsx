"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ContainerId } from "@/lib/depot-data";
import {
  ARCHIVE_ITEMS,
  CAPABILITIES,
  EXPERIENCES,
  Locale,
  PROCESS_STEPS,
  PROFILE,
  PROJECTS,
  ProjectCategory,
  SKILL_GROUPS,
  UI_COPY,
} from "@/lib/portfolio-data";

interface PortfolioDrawerProps {
  open: boolean;
  activeTab: ContainerId;
  selectedProjectIndex: number | null;
  locale: Locale;
  onClose: () => void;
  onSelectTab: (tab: ContainerId) => void;
  onHoistContainer: (tab: ContainerId) => void;
  onSelectProjectIndex: (index: number | null) => void;
}

export function PortfolioDrawer({
  open,
  activeTab,
  selectedProjectIndex,
  locale,
  onClose,
  onSelectTab,
  onHoistContainer,
  onSelectProjectIndex,
}: PortfolioDrawerProps) {
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>("all");
  const [copied, setCopied] = useState(false);

  // Contact form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSent, setFormSent] = useState(false);

  useEffect(() => {
    setTopic(UI_COPY.drawer.form.topics[locale][0]);
  }, [locale]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (selectedProjectIndex !== null) {
      setProjectFilter("all");
    }
  }, [selectedProjectIndex]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFormError(data.error ?? "Unable to send message.");
      } else {
        setFormSent(true);
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setFormError(
        locale === "vi"
          ? "Không thể gửi lúc này, vui lòng gửi qua email trực tiếp."
          : "Network error. Please email directly instead."
      );
    } finally {
      setSending(false);
    }
  };

  const filteredProjects =
    projectFilter === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === projectFilter);

  const selectedProject =
    selectedProjectIndex !== null ? PROJECTS[selectedProjectIndex] ?? null : null;

  return (
    <div
      className={`drawer-backdrop ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      onClick={onClose}
    >
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={`${PROFILE.name} — ${PROFILE.role[locale]}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="drawer-head">
          <div className="drawer-identity">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <div className="drawer-name">{PROFILE.name}</div>
              <div className="drawer-role">
                {PROFILE.role[locale]} · {PROFILE.availability[locale]}
              </div>
            </div>
          </div>

          <div className="drawer-head-actions">
            <button
              type="button"
              className="drawer-btn drawer-btn-ghost"
              onClick={() => {
                onHoistContainer(activeTab);
                onClose();
              }}
            >
              {UI_COPY.drawer.hoistContainer[locale]}
            </button>
            <button
              type="button"
              className="drawer-btn drawer-btn-close"
              onClick={onClose}
              aria-label={UI_COPY.drawer.close[locale]}
            >
              ✕ <span className="hide-xs">{UI_COPY.drawer.close[locale]}</span>
            </button>
          </div>
        </div>

        {/* 7-container tab rail */}
        <nav className="drawer-tabs" aria-label="Portfolio sections">
          {UI_COPY.tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                className={`drawer-tab ${active ? "is-active" : ""}`}
                onClick={() => {
                  onSelectTab(tab.id);
                  if (tab.id !== "work") onSelectProjectIndex(null);
                }}
              >
                <span className="tab-num">{tab.num}</span>
                <span>{tab.label[locale]}</span>
              </button>
            );
          })}
        </nav>

        {/* Scrollable body */}
        <div className="drawer-body">
          {activeTab === "about" && (
            <div className="drawer-section">
              <div className="section-eyebrow">01 / {UI_COPY.tabs[0].label[locale]}</div>
              <h2 className="section-title">
                {PROFILE.name} — <em>{PROFILE.role[locale]}</em>
              </h2>
              <p className="section-lead">{PROFILE.bio[locale]}</p>

              <div className="meta-pills">
                <span className="meta-pill">📍 {PROFILE.location[locale]}</span>
                <span className="meta-pill">✉️ {PROFILE.email}</span>
              </div>

              <div className="stats-grid">
                {PROFILE.stats.map((s) => (
                  <div key={s.value} className="stat-box">
                    <div className="stat-val">{s.value}</div>
                    <div className="stat-lbl">{s.label[locale]}</div>
                  </div>
                ))}
              </div>

              <h3 className="sub-heading">{UI_COPY.drawer.experienceTitle[locale]}</h3>
              <div className="timeline">
                {EXPERIENCES.map((exp) => (
                  <article key={`${exp.company}-${exp.period}`} className="timeline-item">
                    <div className="timeline-top">
                      <div>
                        <div className="timeline-role">{exp.role[locale]}</div>
                        <div className="timeline-company">
                          {exp.company} · {exp.location}
                        </div>
                      </div>
                      <span className="timeline-period">{exp.period}</span>
                    </div>
                    <p className="timeline-desc">{exp.summary[locale]}</p>
                    <div className="tag-row">
                      {exp.stack.map((tech) => (
                        <span key={tech} className="mini-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              <h3 className="sub-heading">{UI_COPY.drawer.educationTitle[locale]}</h3>
              <div className="edu-card">
                <div className="timeline-top">
                  <div>
                    <div className="timeline-role">
                      {PROFILE.education.degree[locale]}
                    </div>
                    <div className="timeline-company">{PROFILE.education.school}</div>
                  </div>
                  <span className="timeline-period">{PROFILE.education.period}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "do" && (
            <div className="drawer-section">
              <div className="section-eyebrow">02 / {UI_COPY.tabs[1].label[locale]}</div>
              <h2 className="section-title">
                {locale === "vi" ? "Giải pháp kỹ thuật " : "Engineering "}
                <em>{locale === "vi" ? "toàn diện." : "end-to-end."}</em>
              </h2>

              <div className="cap-grid">
                {CAPABILITIES.map((cap) => (
                  <article key={cap.code} className="cap-card">
                    <div className="cap-code">{cap.code}</div>
                    <h3 className="cap-title">{cap.title[locale]}</h3>
                    <p className="cap-desc">{cap.description[locale]}</p>
                    <div className="cap-deliv-label">
                      {UI_COPY.drawer.deliverablesLabel[locale]}
                    </div>
                    <ul className="cap-list">
                      {cap.deliverables[locale].map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === "work" && (
            <div className="drawer-section">
              <div className="section-eyebrow">03 / {UI_COPY.tabs[2].label[locale]}</div>
              <h2 className="section-title">
                {locale === "vi" ? "Dự án " : "Selected "}
                <em>{locale === "vi" ? "tiêu biểu." : "case studies."}</em>
              </h2>

              <div className="filter-row">
                {(["all", "fullstack", "frontend", "backend"] as ProjectCategory[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-pill ${projectFilter === cat ? "is-active" : ""}`}
                      onClick={() => {
                        setProjectFilter(cat);
                        onSelectProjectIndex(null);
                      }}
                    >
                      {cat === "all"
                        ? UI_COPY.drawer.allFilter[locale]
                        : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  )
                )}
              </div>

              <div className="project-list">
                {filteredProjects.map((project) => {
                  const isFocused = selectedProject?.id === project.id;
                  return (
                    <article
                      key={project.id}
                      className={`project-card ${isFocused ? "is-focused" : ""}`}
                    >
                      <div className="project-top">
                        <div>
                          <div className="project-meta">
                            <span>{project.year}</span>
                            <span>·</span>
                            <span>{project.category.toUpperCase()}</span>
                            <span>·</span>
                            <span>{project.role[locale]}</span>
                          </div>
                          <h3 className="project-title">{project.title}</h3>
                        </div>
                      </div>

                      <p className="project-tagline">{project.tagline[locale]}</p>
                      <p className="project-summary">{project.summary[locale]}</p>

                      <div className="project-metrics">
                        {project.metrics.map((m) => (
                          <div key={m.label.en} className="metric-pill">
                            <strong>{m.value}</strong>
                            <span>{m.label[locale]}</span>
                          </div>
                        ))}
                      </div>

                      <ul className="project-highlights">
                        {project.highlights[locale].map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>

                      <div className="tag-row">
                        {project.stack.map((tech) => (
                          <span key={tech} className="mini-tag">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="project-links">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="drawer-btn drawer-btn-accent"
                        >
                          {UI_COPY.drawer.liveDemo[locale]}
                        </a>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="drawer-btn drawer-btn-ghost"
                        >
                          {UI_COPY.drawer.sourceCode[locale]}
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "process" && (
            <div className="drawer-section">
              <div className="section-eyebrow">04 / {UI_COPY.tabs[3].label[locale]}</div>
              <h2 className="section-title">
                {locale === "vi" ? "Quy trình " : "How I "}
                <em>{locale === "vi" ? "triển khai." : "ship."}</em>
              </h2>

              <div className="process-list">
                {PROCESS_STEPS.map((item) => (
                  <article key={item.step} className="process-card">
                    <div className="process-num">{item.step}</div>
                    <div>
                      <h3 className="cap-title">{item.title[locale]}</h3>
                      <p className="cap-desc">{item.description[locale]}</p>
                      <span className="process-output">{item.output[locale]}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === "kit" && (
            <div className="drawer-section">
              <div className="section-eyebrow">05 / {UI_COPY.tabs[4].label[locale]}</div>
              <h2 className="section-title">
                {locale === "vi" ? "Hệ sinh thái " : "Core "}
                <em>{locale === "vi" ? "công nghệ." : "tech stack."}</em>
              </h2>

              <div className="skill-groups">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.id} className="skill-group-card">
                    <h3 className="skill-group-title">{group.label[locale]}</h3>
                    <div className="skill-items">
                      {group.items.map((item) => (
                        <div
                          key={item.name}
                          className={`skill-row ${item.primary ? "is-primary" : ""}`}
                        >
                          <span className="skill-name">{item.name}</span>
                          <span className="skill-note">{item.note[locale]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "archive" && (
            <div className="drawer-section">
              <div className="section-eyebrow">06 / {UI_COPY.tabs[5].label[locale]}</div>
              <h2 className="section-title">
                {locale === "vi" ? "Open source & " : "Lab & "}
                <em>{locale === "vi" ? "thử nghiệm." : "side quests."}</em>
              </h2>

              <div className="archive-list">
                {ARCHIVE_ITEMS.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="archive-card"
                  >
                    <div className="archive-top">
                      <span className="archive-year">{item.year}</span>
                      <span className="archive-kind">{item.kind[locale]}</span>
                    </div>
                    <h3 className="archive-name">{item.name} ↗</h3>
                    <p className="archive-desc">{item.description[locale]}</p>
                    <div className="tag-row">
                      {item.stack.map((tech) => (
                        <span key={tech} className="mini-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {activeTab === "hello" && (
            <div className="drawer-section">
              <div className="section-eyebrow">07 / {UI_COPY.tabs[6].label[locale]}</div>
              <h2 className="section-title">
                {locale === "vi" ? "Kết nối với " : "Work with "}
                <em>Ngô Duy.</em>
              </h2>

              <div className="contact-quick">
                <div className="email-box">
                  <div>
                    <div className="email-label">EMAIL</div>
                    <a href={`mailto:${PROFILE.email}`} className="email-addr">
                      {PROFILE.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    className="drawer-btn drawer-btn-accent"
                    onClick={copyEmail}
                  >
                    {copied
                      ? UI_COPY.drawer.copied[locale]
                      : UI_COPY.drawer.copyEmail[locale]}
                  </button>
                </div>

                <div className="socials-row">
                  {PROFILE.socials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      className="social-card"
                    >
                      <span className="social-lbl">{soc.label} ↗</span>
                      <span className="social-handle">{soc.handle}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="contact-form-wrap">
                <h3 className="sub-heading">{UI_COPY.drawer.form.heading[locale]}</h3>

                {formSent ? (
                  <div className="form-success">
                    <h4>{UI_COPY.drawer.form.successTitle[locale]}</h4>
                    <p>{UI_COPY.drawer.form.successBody[locale]}</p>
                    <button
                      type="button"
                      className="drawer-btn drawer-btn-ghost"
                      onClick={() => setFormSent(false)}
                    >
                      {UI_COPY.drawer.form.sendAnother[locale]}
                    </button>
                  </div>
                ) : (
                  <form className="contact-form" onSubmit={handleSubmit}>
                    <div className="form-row-2">
                      <label className="field">
                        <span>{UI_COPY.drawer.form.nameLabel[locale]}</span>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={UI_COPY.drawer.form.namePlaceholder[locale]}
                        />
                      </label>
                      <label className="field">
                        <span>{UI_COPY.drawer.form.emailLabel[locale]}</span>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={UI_COPY.drawer.form.emailPlaceholder[locale]}
                        />
                      </label>
                    </div>

                    <label className="field">
                      <span>{UI_COPY.drawer.form.topicLabel[locale]}</span>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                      >
                        {UI_COPY.drawer.form.topics[locale].map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field">
                      <span>{UI_COPY.drawer.form.messageLabel[locale]}</span>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={UI_COPY.drawer.form.messagePlaceholder[locale]}
                      />
                    </label>

                    {formError && <div className="form-error">{formError}</div>}

                    <button
                      type="submit"
                      disabled={sending}
                      className="drawer-btn drawer-btn-accent form-submit"
                    >
                      {sending
                        ? UI_COPY.drawer.form.sending[locale]
                        : UI_COPY.drawer.form.submit[locale]}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
