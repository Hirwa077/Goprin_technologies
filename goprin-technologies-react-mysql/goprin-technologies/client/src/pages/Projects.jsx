import { Link, useSearchParams } from "react-router-dom";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Braces, ArrowUpRight, Search } from "lucide-react";
import { usePageHead } from "@/lib/usePageHead";
import { siteQuery } from "@/lib/site-query";
import { categories } from "@/lib/site";
import { CTA, PageIntro, EmptyProjects } from "@/components/site/shared";
export default function Projects() {
  usePageHead(
    "Products & projects",
    "Explore digital products, websites, apps and technology solutions from Goprin Technologies.",
  );
  const { data } = useSuspenseQuery(siteQuery);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const setFilter = (key, value) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: key === "q" },
    );
  const projects = data.projects.filter(
    (p) =>
      (!category || category === "All projects" || p.category === category) &&
      (!q || `${p.name} ${p.description}`.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <>
      <PageIntro
        label="IDEAS BROUGHT TO LIFE"
        title="Built by Goprin. Made for impact."
        description="Discover the websites, applications, and intelligent solutions we bring to life."
      />
      <section className="section container">
        <div className="project-tools">
          <div className="filter-tabs">
            {categories.map((c) => (
              <button
                key={c}
                className={(!category && c === "All projects") || category === c ? "selected" : ""}
                onClick={() => setFilter("category", c)}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="search-box">
            <Search size={18} />
            <input
              aria-label="Search projects"
              placeholder="Search projects…"
              value={q ?? ""}
              onChange={(e) => setFilter("q", e.target.value)}
            />
          </label>
        </div>
        {projects.length ? (
          <div className="project-grid">
            {projects.map((p) => (
              <Link className="project-card" key={p.id} to={`/projects/${p.id}`}>
                <div className="project-cover">
                  {p.image_urls[0] ? (
                    <img src={p.image_urls[0]} alt={p.name} loading="lazy" />
                  ) : (
                    <Braces size={60} />
                  )}
                </div>
                <span className="eyebrow">{p.category}</span>
                <h3>
                  {p.name} <ArrowUpRight size={20} />
                </h3>
                <p>{p.description}</p>
              </Link>
            ))}
          </div>
        ) : data.projects.length ? (
          <div className="empty-projects">
            <h3>No projects match your search.</h3>
            <button className="btn" onClick={() => setSearchParams({})}>
              Clear filters
            </button>
          </div>
        ) : (
          <EmptyProjects />
        )}
      </section>
      <CTA />
    </>
  );
}
