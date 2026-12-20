import { useSuspenseQuery } from "@tanstack/react-query";
import { Target, Telescope, Sparkles, ShieldCheck, HeartHandshake } from "lucide-react";
import { usePageHead } from "@/lib/usePageHead";
import { siteQuery } from "@/lib/site-query";
import { CTA, PageIntro } from "@/components/site/shared";
export default function About() {
  usePageHead(
    "About us",
    "Meet Goprin Technologies: your partner in innovative, reliable digital solutions.",
  );
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <>
      <PageIntro
        label="GET TO KNOW GOPRIN"
        title="Technology with a purpose."
        description="We turn challenges into opportunities, and ideas into solutions that make a difference."
      />
      <section className="section container about-grid">
        <div>
          <span className="eyebrow">WHO WE ARE</span>
          <h2>
            Creative minds.
            <br />
            Technical expertise.
            <br />
            <span className="text-primary">Shared ambition.</span>
          </h2>
        </div>
        <div>
          <p className="lead-text">{data.company.about}</p>
          <p>
            We combine creativity, technical expertise, and modern technology to deliver solutions
            that improve business operations, digital presence, communication, and productivity.
          </p>
        </div>
      </section>
      <section className="container mission-grid">
        <article>
          <Target size={30} />
          <h3>Our mission</h3>
          <p>
            To provide innovative, reliable, and affordable technology solutions that empower
            businesses and individuals to achieve their goals.
          </p>
        </article>
        <article>
          <Telescope size={30} />
          <h3>Our vision</h3>
          <p>
            To become a recognized technology company known for delivering excellent digital
            solutions and transforming businesses through innovation.
          </p>
        </article>
      </section>
      <section className="section container">
        <span className="eyebrow">WHAT WE STAND FOR</span>
        <h2>Our values guide every solution.</h2>
        <div className="values-grid standalone">
          {[
            [
              Sparkles,
              "Innovation & creativity",
              "We keep learning, exploring and finding better ways.",
            ],
            [
              ShieldCheck,
              "Reliability & integrity",
              "We work professionally and stand behind our commitments.",
            ],
            [
              HeartHandshake,
              "Customer satisfaction",
              "Your goals and experience are at the heart of our work.",
            ],
          ].map(([Icon, title, copy]) => {
            const I = Icon;
            return (
              <article key={title}>
                <I />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            );
          })}
        </div>
      </section>
      <CTA />
    </>
  );
}
