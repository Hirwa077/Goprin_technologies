import { Link } from "react-router-dom";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Code2, Check } from "lucide-react";
import { usePageHead } from "@/lib/usePageHead";
import { siteQuery } from "@/lib/site-query";
import { serviceIcons, contactPath } from "@/lib/site";
import { CTA, PageIntro } from "@/components/site/shared";
export default function Services() {
  usePageHead(
    "Our services",
    "Explore web development, AI engineering, automation, hosting, mobile apps, networking and social media services.",
  );
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <>
      <PageIntro
        label="EXPERTISE THAT MAKES A DIFFERENCE"
        title="Your ambition. Our expertise."
        description="From your first website to intelligent systems that transform your business, we’ve got you covered."
      />
      <div className="container section service-detail-grid">
        {data.services.map((s) => {
          const Icon = serviceIcons[s.icon] ?? Code2;
          return (
            <article key={s.id} className="service-detail">
              <span className="service-icon">
                <Icon size={28} />
              </span>
              <h2>{s.name}</h2>
              <p>{s.description}</p>
              <p className="service-description">
                <Check size={17} />
                {s.details}
              </p>
              <Link to={contactPath(s.name)} className="text-link">
                Ask about this service <ArrowUpRight size={17} />
              </Link>
            </article>
          );
        })}
      </div>
      <CTA />
    </>
  );
}
