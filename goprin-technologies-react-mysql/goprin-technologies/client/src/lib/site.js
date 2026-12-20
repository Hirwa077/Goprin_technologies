import { Code2, BrainCircuit, Workflow, Cloud, Smartphone, Wifi, TrendingUp } from "lucide-react";

export const serviceIcons = { Code2, BrainCircuit, Workflow, Cloud, Smartphone, Wifi, TrendingUp };

export const categories = [
  "All projects",
  "Web Development",
  "Mobile Applications",
  "AI Solutions",
  "Automation Systems",
  "Networking",
  "Security",
];

export function safeUrl(url) {
  try {
    const u = new URL(url);
    return ["https:", "http:"].includes(u.protocol) ? url : "";
  } catch {
    return "";
  }
}

// Link target for the contact form with a service pre-selected (?service=...).
export const contactPath = (service) => `/contact?service=${encodeURIComponent(service)}`;
