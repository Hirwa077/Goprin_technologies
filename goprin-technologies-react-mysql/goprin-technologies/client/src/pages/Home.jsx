import { Link } from "react-router-dom";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Globe2,
  Sparkles,
  ShieldCheck,
  Braces,
  Cpu,
  Network,
  Zap,
} from "lucide-react";
import globe from "@/assets/technology-globe.svg";
import { usePageHead } from "@/lib/usePageHead";
import { siteQuery } from "@/lib/site-query";
import { ServiceCard, CTA, EmptyProjects } from "@/components/site/shared";
export default function Home() {
  usePageHead(
    "Technology that moves you forward",
    "Web development, AI, automation and technology solutions from Goprin Technologies.",
  );
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <>
      <section className="hero">
        <div className="hero-grid container">
          <div className="hero-copy">
            <span className="hero-pill">
              <span /> YOUR PARTNER IN INNOVATION
            </span>
            <h1>
              {data.company.headline === "Turning ideas into digital possibilities." ? (
                <>
                  Turning ideas into
                  <br />
                  <span>digital possibilities.</span>
                </>
              ) : (
                data.company.headline
              )}
            </h1>
            <p>{data.company.description}</p>
            <div className="hero-actions">
              <Link to="/contact" className="btn">
                Let’s build your idea <ArrowUpRight size={18} />
              </Link>
              <Link to="/projects" className="btn btn-outline">
                Explore our work <ArrowRight size={17} />
              </Link>
            </div>
            <div className="hero-assurances">
              <span>
                <Check size={15} /> Built around you
              </span>
              <span>
                <Check size={15} /> Driven by innovation
              </span>
            </div>
          </div>
          <div className="hero-art">
            <img src={globe} alt="Luminous blue connected technology globe" fetchPriority="high" />
            <div className="floating-label label-top">
              <span className="float-icon">
                <Braces size={19} />
              </span>
              <div>
                Built for tomorrow<small>Engineered for your success</small>
              </div>
            </div>
            <div className="floating-label label-bottom">
              <span className="float-icon">
                <Sparkles size={19} />
              </span>
              <div>
                Ideas. Engineered.<small>From vision to reality</small>
              </div>
            </div>
            <div className="art-caption">
              <span /> CONNECTING IDEAS TO POSSIBILITY
            </div>
          </div>
        </div>
        <div className="container capability-strip">
          <span>ONE PARTNER. ENDLESS POSSIBILITIES.</span>
          <div>
            <Braces /> Web development
          </div>
          <div>
            <Cpu /> AI & automation
          </div>
          <div>
            <Globe2 /> Digital solutions
          </div>
          <div>
            <Network /> Connected systems
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHAT WE DO</span>
            <h2>
              Smart solutions.
              <br />
              Real impact.
            </h2>
          </div>
          <div>
            <p>
              Technology should move you forward, not hold you back.
              <br />
              We bring the expertise to make that happen.
            </p>
            <Link to="/services" className="text-link">
              View all services <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="services-grid">
          {data.services.slice(0, 6).map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} />
          ))}
        </div>
      </section>
      <section className="why-section">
        <div className="container why-grid">
          <div>
            <span className="eyebrow">THE GOPRIN DIFFERENCE</span>
            <h2>
              More than technology.
              <br />A partner in your growth.
            </h2>
            <p>
              We combine creativity, technical expertise, and a genuine understanding of your goals
              to create solutions that make a difference.
            </p>
            <Link to="/about" className="text-link">
              Get to know us <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="values-grid">
            {[
              [
                Sparkles,
                "Innovation, with purpose",
                "Forward-thinking solutions for real-world challenges.",
              ],
              [
                ShieldCheck,
                "Quality you can trust",
                "Professional work. Reliable technology. No shortcuts.",
              ],
              [
                Globe2,
                "Built around your goals",
                "Your vision is our starting point, every single time.",
              ],
              [Zap, "Support beyond delivery", "A technology partner for the journey ahead."],
            ].map(([Icon, title, copy]) => {
              const I = Icon;
              return (
                <div key={title}>
                  <I size={25} />
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">IDEAS BROUGHT TO LIFE</span>
            <h2>Our work. Your possibilities.</h2>
          </div>
          <Link to="/projects" className="text-link">
            Explore our projects <ArrowUpRight size={17} />
          </Link>
        </div>
        {data.projects.some((p) => p.featured) ? (
          <div className="project-grid">
            {data.projects
              .filter((p) => p.featured)
              .slice(0, 3)
              .map((p) => (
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
        ) : (
          <EmptyProjects />
        )}
      </section>
      <CTA />
    </>
  );
}
