import { usePageHead } from "@/lib/usePageHead";
import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  LockKeyhole,
  ArrowUpRight,
  LogOut,
  Plus,
  LayoutDashboard,
  FolderKanban,
  Mail,
  Settings,
  Layers,
  Trash2,
  Pencil,
  Check,
} from "lucide-react";
import * as api from "@/lib/api";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
export default function Admin() {
  usePageHead("Administration", "Private content management for Goprin Technologies.", {
    noindex: true,
  });
  const queryClient = useQueryClient();
  const session = useQuery({ queryKey: ["admin-session"], queryFn: api.me, retry: false });

  if (session.isLoading) return <div className="admin-loading">Checking sign-in…</div>;
  if (session.isError)
    return (
      <div className="admin-loading">
        Access could not be checked. <button onClick={() => session.refetch()}>Try again</button>
      </div>
    );
  if (session.data?.user)
    return (
      <Dashboard
        onSignOut={async () => {
          try {
            await api.logout();
          } finally {
            queryClient.removeQueries({ queryKey: ["admin-content"] });
            queryClient.setQueryData(["admin-session"], { user: null });
          }
        }}
      />
    );
  return <LoginCard onSignedIn={(user) => queryClient.setQueryData(["admin-session"], { user })} />;
}

function LoginCard({ onSignedIn }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className="admin-login">
      <div className="login-card">
        <span className="service-icon">
          <LockKeyhole size={28} />
        </span>
        <span className="eyebrow">GOPRIN TECHNOLOGIES</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage your company website.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setBusy(true);
            const form = new FormData(e.currentTarget);
            try {
              const { user } = await api.login(
                String(form.get("email")),
                String(form.get("password")),
              );
              onSignedIn(user);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Company email
            <input
              name="email"
              type="email"
              required
              defaultValue="goprintechnolgies@gmail.com"
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn" disabled={busy}>
            {busy ? "Please wait…" : "Sign in"}
            <ArrowUpRight size={17} />
          </button>
        </form>
        <small>Visitors do not need an account to explore the website.</small>
      </div>
    </section>
  );
}
function Dashboard({ onSignOut }) {
  const [tab, setTab] = useState("Overview");
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [serviceEdit, setServiceEdit] = useState(null);
  const [newService, setNewService] = useState(false);
  const [feedback, setFeedback] = useState("");
  const queryClient = useQueryClient();
  const { data, error, isLoading } = useQuery({
    queryKey: ["admin-content"],
    queryFn: api.admin.content,
  });
  const save = useMutation({
    mutationFn: (action) => action(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-content"] });
      queryClient.invalidateQueries({ queryKey: ["public-site"] });
      setAdding(false);
      setEditing(null);
      setNewService(false);
      setServiceEdit(null);
      setFeedback("Changes saved.");
    },
    onError: () => setFeedback("Your changes could not be saved. Please try again."),
  });
  if (isLoading) return <div className="admin-loading">Loading your dashboard…</div>;
  if (error || !data)
    return (
      <div className="admin-loading">
        Could not load the dashboard.{" "}
        <button onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-content"] })}>
          Try again
        </button>
      </div>
    );
  return (
    <div className="container admin-shell">
      <aside className="admin-sidebar">
        <span className="eyebrow">YOUR WORKSPACE</span>
        <h3>Goprin Admin</h3>
        {[
          [LayoutDashboard, "Overview"],
          [FolderKanban, "Projects"],
          [Layers, "Services"],
          [Mail, "Inquiries"],
          [Settings, "Company settings"],
        ].map(([Icon, name]) => {
          const I = Icon;
          return (
            <button
              className={tab === name ? "selected" : ""}
              key={name}
              onClick={() => {
                setTab(name);
                setFeedback("");
              }}
            >
              <I size={18} />
              {name}
            </button>
          );
        })}
        <button onClick={onSignOut}>
          <LogOut size={17} />
          Sign out
        </button>
      </aside>
      <main className="admin-main">
        <span className="eyebrow">CONTENT MANAGEMENT</span>
        <div className="admin-title">
          <h1>{tab}</h1>
          {tab === "Projects" && (
            <button
              className="btn"
              onClick={() => {
                setAdding(true);
                setEditing(null);
              }}
            >
              <Plus size={16} />
              Add project
            </button>
          )}
          {tab === "Services" && (
            <button
              className="btn"
              onClick={() => {
                setNewService(true);
                setServiceEdit(null);
              }}
            >
              <Plus size={16} />
              Add service
            </button>
          )}
        </div>
        {feedback && (
          <p className="form-notice" role="status">
            {feedback}
          </p>
        )}
        {tab === "Overview" && (
          <>
            <div className="stat-grid">
              <div>
                <span>Published projects</span>
                <strong>{data.projects.filter((p) => p.published).length}</strong>
              </div>
              <div>
                <span>Visible services</span>
                <strong>{data.services.filter((s) => s.visible).length}</strong>
              </div>
              <div>
                <span>Pending inquiries</span>
                <strong>{data.inquiries.filter((i) => i.status === "pending").length}</strong>
              </div>
            </div>
            <h3>Recent inquiries</h3>
            {data.inquiries.length ? (
              data.inquiries.slice(0, 5).map((i) => (
                <article className="inquiry" key={i.id}>
                  <span className="eyebrow">{i.status}</span>
                  <h3>{i.subject}</h3>
                  <p>
                    {i.full_name} · {i.email}
                  </p>
                  <p>{i.message}</p>
                </article>
              ))
            ) : (
              <p className="empty-admin">
                No inquiries yet. New messages from your contact page will appear here.
              </p>
            )}
          </>
        )}
        {tab === "Projects" && (
          <>
            {(adding || editing) && (
              <form
                className="admin-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const values = {
                    name: String(f.get("name")),
                    description: String(f.get("description")),
                    category: String(f.get("category")),
                    features: String(f.get("features")),
                    technologies: String(f.get("technologies")),
                    demo_url: String(f.get("demo_url")),
                    website_url: String(f.get("website_url")),
                    completion_date: String(f.get("completion_date")) || null,
                    image_urls: String(f.get("images"))
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    published: f.get("published") === "on",
                    featured: f.get("featured") === "on",
                  };
                  save.mutate(() =>
                    editing
                      ? api.admin.updateProject(editing.id, values)
                      : api.admin.createProject(values),
                  );
                }}
              >
                <h3>{editing ? "Edit project" : "New project"}</h3>
                <label>
                  Project name
                  <input name="name" required defaultValue={editing?.name ?? ""} />
                </label>
                <label>
                  Category
                  <input
                    name="category"
                    required
                    defaultValue={editing?.category ?? "Web Development"}
                  />
                </label>
                <label>
                  Description
                  <textarea name="description" required defaultValue={editing?.description ?? ""} />
                </label>
                <label>
                  Image URLs (one per line)
                  <textarea
                    name="images"
                    defaultValue={editing?.image_urls.join("\n") ?? ""}
                    placeholder="https://…"
                  />
                </label>
                <small>
                  Image uploads are unavailable under your current workspace privacy settings. Use
                  hosted image URLs for now.
                </small>
                <div className="form-row">
                  <label>
                    Demo URL
                    <input type="url" name="demo_url" defaultValue={editing?.demo_url ?? ""} />
                  </label>
                  <label>
                    Website URL
                    <input
                      type="url"
                      name="website_url"
                      defaultValue={editing?.website_url ?? ""}
                    />
                  </label>
                </div>
                <label>
                  Features
                  <textarea name="features" defaultValue={editing?.features ?? ""} />
                </label>
                <label>
                  Technologies
                  <input name="technologies" defaultValue={editing?.technologies ?? ""} />
                </label>
                <label>
                  Completion date
                  <input
                    type="date"
                    name="completion_date"
                    defaultValue={editing?.completion_date ?? ""}
                  />
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    name="published"
                    defaultChecked={editing?.published ?? false}
                  />
                  Publish project
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    name="featured"
                    defaultChecked={editing?.featured ?? false}
                  />
                  Feature on homepage
                </label>
                <div className="hero-actions">
                  <button className="btn" disabled={save.isPending}>
                    Save project <Check size={17} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setAdding(false);
                      setEditing(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {data.projects.map((p) => (
              <div className="admin-list-row" key={p.id}>
                <div>
                  <strong>{p.name}</strong>
                  <span>
                    {p.category} · {p.published ? "Published" : "Draft"}
                  </span>
                </div>
                <div>
                  <button
                    aria-label={`Edit ${p.name}`}
                    onClick={() => {
                      setEditing(p);
                      setAdding(false);
                    }}
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    aria-label={`${p.published ? "Unpublish" : "Publish"} ${p.name}`}
                    disabled={save.isPending}
                    onClick={() => save.mutate(() => api.admin.setPublished(p.id, !p.published))}
                  >
                    {p.published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    aria-label={`Delete ${p.name}`}
                    disabled={save.isPending}
                    onClick={() => {
                      if (window.confirm(`Delete ${p.name}? This cannot be undone.`))
                        save.mutate(() => api.admin.deleteProject(p.id));
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {!data.projects.length && !adding && (
              <p className="empty-admin">
                Add your first project to start building your portfolio.
              </p>
            )}
          </>
        )}
        {tab === "Services" && (
          <>
            {(newService || serviceEdit) && (
              <form
                className="admin-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const values = {
                    name: String(f.get("name")),
                    description: String(f.get("description")),
                    details: String(f.get("details")),
                    visible: f.get("visible") === "on",
                  };
                  save.mutate(() =>
                    serviceEdit
                      ? api.admin.updateService(serviceEdit.id, values)
                      : api.admin.createService(values),
                  );
                }}
              >
                <label>
                  Service name
                  <input name="name" required defaultValue={serviceEdit?.name ?? ""} />
                </label>
                <label>
                  Short description
                  <textarea
                    name="description"
                    required
                    defaultValue={serviceEdit?.description ?? ""}
                  />
                </label>
                <label>
                  Service details
                  <textarea name="details" defaultValue={serviceEdit?.details ?? ""} />
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    name="visible"
                    defaultChecked={serviceEdit?.visible ?? true}
                  />
                  Visible on website
                </label>
                <button className="btn" disabled={save.isPending}>
                  Save service
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setNewService(false);
                    setServiceEdit(null);
                  }}
                >
                  Cancel
                </button>
              </form>
            )}
            {data.services.map((s) => (
              <div key={s.id} className="admin-list-row">
                <div>
                  <strong>{s.name}</strong>
                  <span>{s.visible ? "Visible" : "Hidden"}</span>
                </div>
                <button
                  onClick={() => {
                    setServiceEdit(s);
                    setNewService(false);
                  }}
                >
                  <Pencil size={17} />
                  Edit
                </button>
              </div>
            ))}
          </>
        )}
        {tab === "Inquiries" && (
          <>
            {data.inquiries.map((i) => (
              <article className="inquiry" key={i.id}>
                <div className="admin-title">
                  <h3>{i.subject}</h3>
                  <Select
                    value={i.status}
                    onValueChange={(status) =>
                      save.mutate(() => api.admin.setInquiryStatus(i.id, status))
                    }
                  >
                    <SelectTrigger className="status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["pending", "contacted", "completed"].map((s) => (
                        <SelectItem value={s} key={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <p>
                  <strong>{i.full_name}</strong> · <a href={`mailto:${i.email}`}>{i.email}</a>
                  {i.phone && (
                    <>
                      {" "}
                      · <a href={`tel:${i.phone}`}>{i.phone}</a>
                    </>
                  )}
                </p>
                <span className="eyebrow">
                  {i.service} · {new Date(i.created_at).toLocaleDateString()}
                </span>
                <p className="preserve-lines">{i.message}</p>
              </article>
            ))}
            {!data.inquiries.length && <p className="empty-admin">No inquiries yet.</p>}
          </>
        )}
        {tab === "Company settings" && (
          <form
            className="admin-editor"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              save.mutate(() =>
                api.admin.updateCompany({
                  headline: String(f.get("headline")),
                  description: String(f.get("description")),
                  about: String(f.get("about")),
                  phone: String(f.get("phone")),
                  email: String(f.get("email")),
                }),
              );
            }}
          >
            <label>
              Homepage headline
              <input name="headline" required defaultValue={data.company.headline} />
            </label>
            <label>
              Homepage introduction
              <textarea name="description" required defaultValue={data.company.description} />
            </label>
            <label>
              About the company
              <textarea name="about" required defaultValue={data.company.about} />
            </label>
            <label>
              Phone
              <input name="phone" required defaultValue={data.company.phone} />
            </label>
            <label>
              Contact email
              <input name="email" type="email" required defaultValue={data.company.email} />
            </label>
            <button className="btn" disabled={save.isPending}>
              Save company information
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
