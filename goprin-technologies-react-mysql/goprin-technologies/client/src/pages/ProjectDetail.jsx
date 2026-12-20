import { Link, useParams } from "react-router-dom";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { usePageHead } from "@/lib/usePageHead";
import { siteQuery } from "@/lib/site-query";
import { safeUrl, contactPath } from "@/lib/site";
export default function ProjectDetail() {
  usePageHead(
    "Project details",
    "Discover a Goprin Technologies digital project and discuss your next idea.",
  );
  const { id } = useParams();
  const { data } = useSuspenseQuery(siteQuery);
  const p = data.projects.find((p) => p.id === id);
  if (!p)
    return (
      <section className="section container">
        <h1>Project not found</h1>
        <p>This project is not available.</p>
        <Link to="/projects" className="text-link">
          Back to projects
        </Link>
      </section>
    );
  return (
    <section className="section container project-detail">
      <Link to="/projects" className="text-link">
        <ArrowLeft size={16} /> All projects
      </Link>
      <span className="eyebrow">{p.category}</span>
      <h1>{p.name}</h1>
      <p className="lead-text">{p.description}</p>
      <div className="project-images">
        {p.image_urls.map((url) => (
          <img key={url} src={url} alt={p.name} />
        ))}
      </div>
      {p.features && (
        <>
          <h2>Key features</h2>
          <p className="preserve-lines">{p.features}</p>
        </>
      )}
      {p.technologies && (
        <>
          <h3>Technologies</h3>
          <p>{p.technologies}</p>
        </>
      )}
      {p.completion_date && <p>Completed: {p.completion_date}</p>}
      <div className="hero-actions">
        {safeUrl(p.demo_url) && (
          <a
            href={safeUrl(p.demo_url)}
            className="btn btn-outline"
            target="_blank"
            rel="noreferrer"
          >
            View demo <ArrowUpRight size={16} />
          </a>
        )}
        {safeUrl(p.website_url) && (
          <a
            href={safeUrl(p.website_url)}
            className="btn btn-outline"
            target="_blank"
            rel="noreferrer"
          >
            Visit website <ArrowUpRight size={16} />
          </a>
        )}
        <Link to={contactPath(p.name)} className="btn">
          Ask about this project <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
