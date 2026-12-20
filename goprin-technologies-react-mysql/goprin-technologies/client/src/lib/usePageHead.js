import { useEffect } from "react";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

// Replaces TanStack Router's per-route `head()`: sets the document title and SEO meta tags.
export function usePageHead(title, description, { noindex = false } = {}) {
  useEffect(() => {
    const full = `${title} | Goprin Technologies`;
    document.title = full;
    setMeta("name", "description", description);
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", description);
    setMeta("name", "robots", noindex ? "noindex,nofollow" : "index,follow");
  }, [title, description, noindex]);
}
