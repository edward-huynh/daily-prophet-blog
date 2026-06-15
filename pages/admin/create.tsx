import { useState, useRef, useEffect } from "react";
import { Link, useRouter } from "@void/react";
import { ArrowLeft } from "lucide-react";
import { ImageUpload } from "@/components/image-upload";
import type { Category, ApiError } from "@types";

const LAYOUTS = [
  { value: "default", label: "Standard (2-column)" },
  { value: "full-width", label: "Full Parchment" },
  { value: "sidebar-right", label: "Marginalia Right" },
  { value: "sidebar-left", label: "Marginalia Left" },
];

export default function CreatePostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [layout, setLayout] = useState("default");
  const [bannerUrl, setBannerUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [published, setPublished] = useState(false);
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

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTitle(value);
    if (!slug) {
      setSlug(
        value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPending(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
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
          Inscribe a New Entry
        </h1>
        <p className="dateline">Fill in the details below</p>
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
            onChange={handleTitleChange}
            required
            placeholder="Story headline"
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
            placeholder="story-slug"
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
            placeholder="Write your story here..."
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
          <span className="dateline">Publish immediately</span>
        </label>

        <div className="flex items-center gap-3 border-t border-rule pt-5">
          <button type="submit" className="news-btn" disabled={pending}>
            {pending ? "Enchanting..." : "Save Entry"}
          </button>
          <Link href="/admin" className="news-link">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
