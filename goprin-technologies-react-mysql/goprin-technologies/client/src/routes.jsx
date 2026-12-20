import { Outlet, ScrollRestoration, Link, useRouteError } from "react-router-dom";
import { Header, Footer } from "@/components/site/shared";
import { siteQuery } from "@/lib/site-query";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Services from "@/pages/Services";
import Projects from "@/pages/Projects";
import ProjectDetail from "@/pages/ProjectDetail";
import Contact from "@/pages/Contact";

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
      <ScrollRestoration />
    </>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function RouteError() {
  const error = useRouteError();
  console.error(error);
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

// Route table. Loaders prefetch the site data into the React Query cache, so pages render with
// data already present (same pattern as the original TanStack Router loaders).
export function createRoutes(queryClient) {
  const loadSite = () => queryClient.ensureQueryData(siteQuery);
  return [
    {
      path: "/",
      element: <Layout />,
      hydrateFallbackElement: <div className="admin-loading">Loading…</div>,
      children: [
        {
          errorElement: <RouteError />,
          children: [
            { index: true, element: <Home />, loader: loadSite },
            { path: "about", element: <About />, loader: loadSite },
            { path: "services", element: <Services />, loader: loadSite },
            { path: "projects", element: <Projects />, loader: loadSite },
            { path: "projects/:id", element: <ProjectDetail />, loader: loadSite },
            { path: "contact", element: <Contact />, loader: loadSite },
            // The admin dashboard is only downloaded when someone visits /admin.
            {
              path: "admin",
              lazy: async () => ({ Component: (await import("@/pages/Admin")).default }),
            },
            { path: "*", element: <NotFound /> },
          ],
        },
      ],
    },
  ];
}
