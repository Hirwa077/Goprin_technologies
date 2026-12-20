import { useState } from "react";
import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Phone, Mail, MessageCircle, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { usePageHead } from "@/lib/usePageHead";
import { siteQuery } from "@/lib/site-query";
import { sendInquiry } from "@/lib/api";
import { PageIntro } from "@/components/site/shared";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
export default function Contact() {
  usePageHead(
    "Get in touch",
    "Contact Goprin Technologies to discuss your website, app, AI or technology project.",
  );
  const { data } = useSuspenseQuery(siteQuery);
  const [searchParams] = useSearchParams();
  const initial = searchParams.get("service") ?? undefined;
  const [service, setService] = useState(initial ?? "");
  const [sent, setSent] = useState(false);
  const mutation = useMutation({ mutationFn: sendInquiry, onSuccess: () => setSent(true) });
  return (
    <>
      <PageIntro
        label="LET’S TALK POSSIBILITIES"
        title="Big ideas start here."
        description="Tell us what you’re thinking. We’re ready to listen, explore, and help you take the next step."
      />
      <section className="section container contact-grid">
        <aside>
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>
            We’d love to
            <br />
            hear from you.
          </h2>
          <p>Whether you have a project in mind or just a question, let’s connect.</p>
          <a className="contact-method" href={`tel:${data.company.phone.replace(/\s/g, "")}`}>
            <Phone />
            <span>
              Call us<strong>{data.company.phone}</strong>
            </span>
            <ArrowUpRight size={18} />
          </a>
          <a className="contact-method" href={`mailto:${data.company.email}`}>
            <Mail />
            <span>
              Email us<strong>{data.company.email}</strong>
            </span>
            <ArrowUpRight size={18} />
          </a>
          <a
            className="contact-method"
            href="https://wa.me/250799564111"
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle />
            <span>
              Chat on WhatsApp<strong>Let’s start a conversation</strong>
            </span>
            <ArrowUpRight size={18} />
          </a>
        </aside>
        {sent ? (
          <div className="contact-form success-panel">
            <CheckCircle2 size={44} />
            <h2>Message received.</h2>
            <p>Thank you for reaching out. Your inquiry has been saved for our team to review.</p>
            <button
              className="btn"
              onClick={() => {
                setSent(false);
                mutation.reset();
              }}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form
            className="contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              mutation.mutate({
                full_name: String(f.get("full_name")),
                email: String(f.get("email")),
                phone: String(f.get("phone")),
                subject: String(f.get("subject")),
                service,
                message: String(f.get("message")),
                trap: String(f.get("trap") ?? ""),
              });
            }}
          >
            <h3>Tell us about your idea</h3>
            <p>A few details today. New possibilities tomorrow.</p>
            <div className="form-row">
              <label>
                Full name
                <input
                  name="full_name"
                  required
                  minLength={2}
                  maxLength={120}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Phone number <span>(optional)</span>
                <input
                  name="phone"
                  maxLength={40}
                  placeholder="Your phone number"
                  autoComplete="tel"
                />
              </label>
              <label>
                Service of interest
                <Select value={service} onValueChange={setService}>
                  <SelectTrigger className="service-select">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {initial && !data.services.some((s) => s.name === initial) && (
                      <SelectItem value={initial}>{initial}</SelectItem>
                    )}
                    {data.services.map((s) => (
                      <SelectItem value={s.name} key={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                    <SelectItem value="Other">Other / Let’s discuss</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
            <label>
              Subject
              <input
                name="subject"
                required
                minLength={2}
                maxLength={200}
                placeholder="What can we help you with?"
              />
            </label>
            <label>
              Your message
              <textarea
                name="message"
                required
                minLength={10}
                maxLength={5000}
                rows={5}
                placeholder="Tell us a little about your project or question…"
              />
            </label>
            <div className="honeypot" aria-hidden="true">
              <input name="trap" tabIndex={-1} autoComplete="off" aria-label="Leave empty" />
            </div>
            {mutation.error && (
              <p className="form-error" role="alert">
                Something went wrong. Please try again or contact us directly.
              </p>
            )}
            <button className="btn" disabled={mutation.isPending}>
              {mutation.isPending ? "Sending…" : "Send your message"}
              <ArrowUpRight size={18} />
            </button>
            <small>Your details are only used to respond to your inquiry.</small>
          </form>
        )}
      </section>
    </>
  );
}
