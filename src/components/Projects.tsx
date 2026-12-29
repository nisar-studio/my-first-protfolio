import { useCallback, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ExternalLink, Github, Trophy } from "lucide-react";
import {
  additionalProjects,
  featuredProjects,
  projects,
  selectedProjects,
  type Project,
} from "../data/projects";
import { profile } from "../data/profile";
import { ProjectShowcase } from "./ProjectArt";
import { ProjectModal } from "./ProjectModal";
import { Section } from "./Section";

const FILTER_OPTIONS = ["All", "AI Agents", "Generative AI", "Full-stack", "3D & WebGL", "Data & Analytics"] as const;
type Filter = (typeof FILTER_OPTIONS)[number];

function ProjectTags({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {project.live ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-green/35 bg-green/10 px-2.5 py-0.5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-green">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green" />
          </span>
          Live
        </span>
      ) : null}
      {project.categories.map((category) => (
        <span key={category} className="tag">
          {category}
        </span>
      ))}
      <span className="ml-auto font-mono text-[0.64rem] tracking-[0.08em] text-faint">{project.year}</span>
    </div>
  );
}

function CardActions({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
      <button
        type="button"
        onClick={onOpen}
        className="group/btn inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-ink transition-colors hover:text-violet"
      >
        View case study
        <ArrowRight
          aria-hidden="true"
          size={14}
          className="text-violet transition-transform duration-200 group-hover/btn:translate-x-1"
        />
        <span className="sr-only"> for {project.name}</span>
      </button>
      <div className="flex items-center gap-1.5">
        <a
          href={project.repo}
          target="_blank"
          rel="noreferrer noopener"
          className="icon-link h-8 w-8"
          aria-label={`View ${project.name} source code on GitHub (opens in a new tab)`}
        >
          <Github aria-hidden="true" size={14} />
        </a>
        {project.live ? (
          <a
            href={project.live}
            target="_blank"
            rel="noreferrer noopener"
            className="icon-link h-8 w-8 border-green/35 text-green hover:border-green hover:bg-green/10"
            aria-label={`Open the live ${project.name} demo (opens in a new tab)`}
          >
            <ExternalLink aria-hidden="true" size={14} />
          </a>
        ) : null}
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  onOpen,
  index,
}: {
  project: Project;
  onOpen: (project: Project) => void;
  index: number;
}) {
  return (
    <article
      style={{ animationDelay: `${index * 45}ms` }}
      data-tilt-max="3.6"
      className="panel spotlight-card tilt-card project-card card-enter group flex h-full flex-col overflow-hidden"
    >
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`Open ${project.name} case study`}
        className="relative block aspect-[16/11] w-full overflow-hidden border-b border-line text-left"
      >
        <ProjectShowcase visual={project.visual} liveUrl={project.live} />
      </button>
      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <ProjectTags project={project} />
            </div>
            <span
              aria-hidden="true"
              className="hidden shrink-0 font-mono text-[0.62rem] tracking-[0.12em] text-faint/70 sm:inline"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <h3 className="mt-3.5 text-[1.18rem] font-medium tracking-[-0.025em] text-ink">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="text-left transition-colors hover:text-violet"
            >
              {project.name}
            </button>
          </h3>
          <p className="mt-0.5 text-[0.79rem] text-muted">{project.subtitle}</p>
          {project.metrics ? (
            <p className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.09em] text-cyan">
              {project.metrics}
            </p>
          ) : null}
          <p className="mt-3 line-clamp-3 text-[0.84rem] leading-relaxed text-muted">{project.summary}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${project.name} technologies`}>
            {project.stack.slice(0, 4).map((tech) => (
              <li key={tech} className="tag">
                {tech}
              </li>
            ))}
            {project.stack.length > 4 ? <li className="tag">+{project.stack.length - 4}</li> : null}
          </ul>
        </div>
        <CardActions project={project} onOpen={() => onOpen(project)} />
      </div>
    </article>
  );
}

export function Projects() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const featured = featuredProjects[0] ?? projects[0];
  const liveCount = projects.filter((project) => project.live).length;

  const closeModal = useCallback(() => setActiveProject(null), []);

  const counts = useMemo(() => {
    const map: Record<Filter, number> = {
      All: projects.length,
      "AI Agents": 0,
      "Generative AI": 0,
      "Full-stack": 0,
      "3D & WebGL": 0,
      "Data & Analytics": 0,
    };
    projects.forEach((p) => {
      p.categories.forEach((c) => {
        if (c in map) map[c as Filter] += 1;
      });
    });
    return map;
  }, []);

  const filtered = useMemo(
    () => (filter === "All" ? selectedProjects : projects.filter((p) => p.categories.includes(filter))),
    [filter],
  );

  return (
    <>
      <Section
        id="projects"
        eyebrow="03 — Selected Work"
        title={
          <>
            Flagship <span className="text-gradient-flow font-serif italic font-normal">systems</span> &amp; builds
          </>
        }
        description={`Curated from 11 public repositories — ${selectedProjects.length + 1} primary case studies plus ${additionalProjects.length} hackathon builds. ${liveCount} are deployed live, with real screenshots of every built app and a system architecture diagram inside each modal.`}
        aside={
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            className="btn btn-ghost !px-4 !py-2 !text-[0.78rem]"
          >
            <Github aria-hidden="true" size={14} />
            All repositories
            <ArrowUpRight aria-hidden="true" size={13} />
            <span className="sr-only"> (opens GitHub in a new tab)</span>
          </a>
        }
      >
        {/* Floating Glass Category Filter Dock */}
        <div className="mb-9 flex">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line-strong bg-bg-soft/75 p-1.5 shadow-[inset_0_1px_0_var(--specular),0_14px_34px_-22px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            {FILTER_OPTIONS.filter((opt) => counts[opt] > 0).map((opt) => {
              const active = filter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(opt)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-[0.78rem] font-medium transition-all duration-250 ${
                    active
                      ? "bg-gradient-to-r from-violet/25 to-cyan/15 text-ink shadow-[inset_0_0_0_1px_rgba(155,130,255,0.48),0_8px_22px_-12px_rgba(155,130,255,0.75)]"
                      : "text-muted hover:bg-panel-strong/60 hover:text-ink"
                  }`}
                >
                  {opt}
                  <span
                    className={`tabular font-mono text-[0.62rem] ${
                      active ? "text-cyan" : "text-faint"
                    }`}
                  >
                    {counts[opt]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          {filter === "All" ? (
            <article
              data-tilt-max="1.8"
              className="panel beam-card spotlight-card tilt-card project-card card-enter group grid overflow-hidden border-violet/30 lg:grid-cols-[1.16fr_0.84fr]"
            >
              <button
                type="button"
                onClick={() => setActiveProject(featured)}
                aria-label={`Open ${featured.name} case study`}
                className="relative block min-h-[20rem] w-full overflow-hidden border-b border-line text-left lg:min-h-[28rem] lg:border-b-0 lg:border-r"
              >
                <ProjectShowcase visual={featured.visual} liveUrl={featured.live} priority featured />
              </button>
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:p-9">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet-soft px-2.5 py-0.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-violet">
                        Featured #01
                      </span>
                      <span className="font-mono text-[0.64rem] tracking-[0.08em] text-faint">
                        {featured.year}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[1.85rem] font-medium leading-tight tracking-[-0.035em] text-ink sm:text-[2.15rem]">
                      <button
                        type="button"
                        onClick={() => setActiveProject(featured)}
                        className="text-left transition-colors hover:text-violet"
                      >
                        {featured.name}
                      </button>
                    </h3>
                    <p className="mt-1 text-[0.86rem] font-medium text-violet">{featured.subtitle}</p>
                    {featured.metrics ? (
                      <p className="mt-2 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-cyan">
                        {featured.metrics}
                      </p>
                    ) : null}
                    <p className="mt-4 text-[0.92rem] leading-[1.72] text-muted">{featured.summary}</p>
                    <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Featured project technologies">
                      {featured.stack.slice(0, 6).map((tech) => (
                        <li key={tech} className="tag">
                          {tech}
                        </li>
                      ))}
                      <li className="tag">+{featured.stack.length - 6} more</li>
                    </ul>
                    {featured.highlights ? (
                      <ul className="mt-5 space-y-2 border-t border-line pt-4">
                        {featured.highlights.map((highlight) => (
                          <li key={highlight} className="flex gap-2.5 text-[0.82rem] leading-relaxed text-muted">
                            <Check aria-hidden="true" size={14} className="mt-0.5 shrink-0 text-green" />
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <CardActions project={featured} onOpen={() => setActiveProject(featured)} />
                </div>
              </article>
          ) : null}

          <div key={filter} className="grid gap-5 sm:grid-cols-2">
            {filtered.map((project, index) => (
              <ProjectCard key={project.id} project={project} onOpen={setActiveProject} index={index} />
            ))}
          </div>

          {filter === "All" && additionalProjects.length > 0 ? (
              <div className="card-enter mt-10 border-t border-line pt-8">
                <p className="eyebrow">Hackathon &amp; specialized builds</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {additionalProjects.map((project) => (
                    <article
                      key={project.id}
                      data-tilt-max="3"
                      className="panel beam-card beam-card--warm spotlight-card tilt-card project-card group flex h-full flex-col overflow-hidden border-warn/20"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        aria-label={`Open ${project.name} case study`}
                        className="relative block aspect-[16/11] w-full overflow-hidden border-b border-line text-left"
                      >
                        <ProjectShowcase visual={project.visual} liveUrl={project.live} />
                      </button>
                      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Trophy aria-hidden="true" size={15} className="shrink-0 text-warn" />
                              <h3 className="text-[1rem] font-medium tracking-[-0.015em] text-ink">
                                <button
                                  type="button"
                                  onClick={() => setActiveProject(project)}
                                  className="text-left transition-colors hover:text-violet"
                                >
                                  {project.name}
                                </button>
                              </h3>
                            </div>
                            {project.live ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-green/35 bg-green/10 px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-green">
                                <span className="h-1.5 w-1.5 rounded-full bg-green" />
                                Live
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-[0.76rem] text-muted">{project.subtitle}</p>
                          {project.metrics ? (
                            <p className="mt-1.5 font-mono text-[0.62rem] uppercase tracking-[0.09em] text-warn">
                              {project.metrics}
                            </p>
                          ) : null}
                          <p className="mt-3 text-[0.83rem] leading-relaxed text-muted">{project.summary}</p>
                        </div>
                        <CardActions project={project} onOpen={() => setActiveProject(project)} />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
          ) : null}
        </div>
      </Section>

      {activeProject ? <ProjectModal project={activeProject} onClose={closeModal} /> : null}
    </>
  );
}
