import { useState, useRef, useEffect } from "react";
import { Link, useRouter } from "@void/react";
import { ArrowLeft, Trash2 } from "lucide-react";
import type { Props } from "./[id].server";
import { ImageUpload } from "@/components/image-upload";
import type { Category, ApiError } from "@types";

const LAYOUTS = [
  { value: "default", label: "Standard (2-column)" },
  { value: "full-width", label: "Full Parchment" },
  { value: "sidebar-right", label: "Marginalia Right" },
  { value: "sidebar-left", label: "Marginalia Left" },
];

export default function EditPostPage({ post }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [content, setContent] = useState(post.content);
  const [excerpt, setExcerpt] = useState(post.excerpt || "");
  const [categoryId, setCategoryId] = useState<number | null>(post.categoryId ?? null);
  const [layout, setLayout] = useState(post.layout || "default");
  const [bannerUrl, setBannerUrl] = useState(post.bannerUrl || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(post.thumbnailUrl || "");
  const [published, setPublished] = useState(!!post.published);
  const [categories, setCategories] = useState<Category[]>([]);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json() as Promise<Category[]>)
      .then((cats) => setCategories(cats))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPending(true);

    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, slug, content, excerpt, categoryId, layout,
          bannerUrl: bannerUrl || null,
          thumbnailUrl: thumbnailUrl || null,
          published: published ? 1 : 0,
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as ApiError;
        setError(data.error || "Something went wrong");
        return;
      }

      router.visit("/admin");
    } catch {
      setError("Unable to connect to server");
    } finally {
      setPending(false);
    }
  };

  const insertImage = (url: string) => {
    const imgTag = `![Image](${url})\n`;
    if (contentRef.current) {
      const start = contentRef.current.selectionStart;
      const end = contentRef.current.selectionEnd;
      const updated = content.slice(0, start) + imgTag + content.slice(end);
      setContent(updated);
      setTimeout(() => {
        contentRef.current?.focus();
        contentRef.current?.setSelectionRange(start + imgTag.length, start + imgTag.length);
      }, 0);
    } else {
      setContent((prev) => prev + imgTag);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this story?")) return;

    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });

      if (!res.ok) {
        setError("Unable to delete post");
        return;
      }

      router.visit("/admin");
    } catch {
      setError("Unable to connect to server");
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <nav className="mb-8 pb-4" style={{ borderBottom: "1px solid var(--color-rule)" }}>
        <Link
          href="/admin"
          className="news-link no-underline font-accent text-[0.65rem] uppercase tracking-[0.15em] italic"
        >
          <ArrowLeft className="w-3 h-3 inline mr-1" />
          Back to Scriptorium
        </Link>
      </nav>

      <header className="mb-8 pb-4" style={{ borderBottom: "2px solid var(--color-gold-dim)" }}>
        <h1 className="font-display text-3xl font-bold tracking-tight mb-1" style={{ color: "var(--color-gold)" }}>
          Revise Entry
        </h1>
        <p className="dateline">Edit and refine your chronicle</p>
      </header>

      {error && (
        <div className="border border-accent bg-paper-dark text-accent text-sm px-4 py-3 mb-6 font-body">
          {error}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title" className="news-label">Title</label>
          <input
            id="title"
            type="text"
            className="news-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="slug" className="news-label">Slug</label>
          <input
            id="slug"
            type="text"
            className="news-input"
            value={slug}
            onChange={(e) =>
              setSlug(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "")
              )
            }
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="news-label">Category</label>
            <select
              id="category"
              className="news-input"
              value={categoryId ?? ""}
              onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">— None —</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="layout" className="news-label">Layout</label>
            <select
              id="layout"
              className="news-input"
              value={layout}
              onChange={(e) => setLayout(e.target.value)}
            >
              {LAYOUTS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="excerpt" className="news-label">Excerpt</label>
          <input
            id="excerpt"
            type="text"
            className="news-input"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Brief summary for the front page"
          />
        </div>

        <div className="border-t border-rule pt-5">
          <label className="news-label mb-3 block">Media</label>

          <div className="space-y-4">
            <div>
              <span className="news-label mb-2 block">Banner Image</span>
              <ImageUpload onUpload={(url) => setBannerUrl(url)} />
              {bannerUrl && (
                <div className="mt-2 border border-rule p-1">
                  <img src={bannerUrl} alt="Banner preview" className="w-full h-32 object-cover" />
                  <button
                    type="button"
                    className="news-btn news-btn-ghost text-xs mt-1"
                    onClick={() => setBannerUrl("")}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div>
              <span className="news-label mb-2 block">Thumbnail Image</span>
              <ImageUpload onUpload={(url) => setThumbnailUrl(url)} />
              {thumbnailUrl && (
                <div className="mt-2 border border-rule p-1 inline-block">
                  <img src={thumbnailUrl} alt="Thumbnail preview" className="w-40 h-28 object-cover" />
                  <button
                    type="button"
                    className="news-btn news-btn-ghost text-xs mt-1"
                    onClick={() => setThumbnailUrl("")}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-rule pt-5">
          <label htmlFor="content" className="news-label">Content</label>
          <textarea
            id="content"
            ref={contentRef}
            className="news-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={18}
          />
          <div className="mt-3">
            <ImageUpload onUpload={insertImage} />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="accent-accent"
          />
          <span className="dateline">Published</span>
        </label>

        <div className="flex items-center gap-3 border-t border-rule pt-5">
          <button type="submit" className="news-btn" disabled={pending}>
            {pending ? "Enchanting..." : "Update Entry"}
          </button>
          <button type="button" className="news-btn news-btn-outline text-accent border-accent" onClick={handleDelete}>
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            Delete
          </button>
        </div>
      </form>
    </div>
  );
}
