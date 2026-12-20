import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { ArrowUpRight, ArrowRight, Menu, X, Phone, Mail, MessageCircle, Code2 } from "lucide-react";
import logoUrl from "@/assets/goprin-logo.png";
import { serviceIcons, contactPath } from "@/lib/site";
export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="Goprin Technologies home">
          <img src={logoUrl} alt="Goprin logo" />
          <span>
            GOPRIN<span className="brand-small">TECHNOLOGIES</span>
          </span>
        </Link>
        <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          {[
            ["/", "Home"],
            ["/about", "About us"],
            ["/services", "Services"],
            ["/projects", "Projects"],
            ["/contact", "Contact"],
          ].map(([path, name]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) => (isActive ? "active" : undefined)}
              onClick={() => setOpen(false)}
            >
              {name}
            </NavLink>
          ))}
        </nav>
        <Link to="/contact" className="btn header-cta">
          Let’s talk <ArrowUpRight size={16} />
        </Link>
        <button
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand">
            <img src={logoUrl} alt="Goprin logo" />
            <span>
              GOPRIN<span className="brand-small">TECHNOLOGIES</span>
            </span>
          </Link>
          <p>
            Innovative technology.
            <br />
            Real-world possibilities.
          </p>
          <a
            href="https://wa.me/250799564111"
            target="_blank"
            rel="noreferrer"
            className="social-icon"
            aria-label="WhatsApp"
          >
            <MessageCircle size={19} />
          </a>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/about">About us</Link>
          <Link to="/services">Our services</Link>
          <Link to="/projects">Products & projects</Link>
          <Link to="/contact">Get in touch</Link>
        </div>
        <div>
          <h4>What we do</h4>
          <Link to="/services">Web development</Link>
          <Link to="/services">AI & automation</Link>
          <Link to="/services">Mobile applications</Link>
          <Link to="/services">Networking & security</Link>
        </div>
        <div>
          <h4>Let’s connect</h4>
          <a href="tel:+250799564111">
            <Phone size={15} /> +250 799 564 111
          </a>
          <a className="email-link" href="mailto:goprintechnolgies@gmail.com">
            <Mail size={15} /> goprintechnolgies@gmail.com
          </a>
          <p>
            Technology solutions for businesses,
            <br />
            individuals & organizations.
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Goprin Technologies. All rights reserved.</span>
        <Link to="/admin">
          Admin access <ArrowUpRight size={13} />
        </Link>
      </div>
    </footer>
  );
}
export function CTA() {
  return (
    <section className="cta-section container">
      <div>
        <span className="eyebrow">LET’S BUILD SOMETHING GREAT</span>
        <h2>
          Your next big idea
          <br />
          starts with a conversation.
        </h2>
        <p>Tell us what you have in mind. We’ll help bring it to life.</p>
      </div>
      <Link to="/contact" className="btn">
        Start a project <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
export function ServiceCard({ service, index }) {
  const Icon = serviceIcons[service.icon] ?? Code2;
  return (
    <Link to={contactPath(service.name)} className="service-card">
      <div className="service-top">
        <span className="service-icon">
          <Icon size={25} />
        </span>
        <span className="card-number">0{index + 1}</span>
      </div>
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      <span className="text-link">
        Explore service <ArrowUpRight size={16} />
      </span>
    </Link>
  );
}
export function PageIntro({ label, title, description }) {
  return (
    <section className="page-intro">
      <div className="container">
        <span className="eyebrow">{label}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
export function EmptyProjects() {
  return (
    <div className="empty-projects">
      <span className="service-icon">
        <Code2 size={28} />
      </span>
      <h3>Great work is on the way.</h3>
      <p>
        Our project showcase is being curated. Have something in mind? Let’s create it together.
      </p>
      <Link to="/contact" className="text-link">
        Discuss your project <ArrowRight size={17} />
      </Link>
    </div>
  );
}
