import { useState, useRef, useEffect, useTransition } from "react";
import { MoreVertical, ExternalLink, Edit3, Trash2 } from "lucide-react";
import { Link } from "@void/react";
import { DeleteModal } from "./delete-modal";

interface PostActionsProps {
  postId: number;
  postSlug: string;
  postTitle: string;
  onDeleted: () => void;
}

export function PostActions({ postId, postSlug, postTitle, onDeleted }: PostActionsProps) {
  const [open, setOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleDelete = async () => {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
        if (res.ok) {
          setShowModal(false);
          onDeleted();
        }
      } catch {
        // silent
      }
    });
  };

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          className="news-btn news-btn-ghost"
          title="Actions"
          onClick={() => setOpen((v) => !v)}
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        {open && (
          <div
            className="absolute right-0 top-full mt-1 w-44 z-20"
            style={{
              background: "var(--color-parchment-elevated)",
              border: "1px solid var(--color-rule-gold)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          >
            <div className="py-1">
              {/* View */}
              <Link href={`/blog/${postSlug}`} className="no-underline">
                <div
                  className="flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors"
                  style={{ color: "var(--color-ink-muted)" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.background = "var(--color-parchment-light)";
                    (e.currentTarget as HTMLDivElement).style.color = "var(--color-gold)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.background = "transparent";
                    (e.currentTarget as HTMLDivElement).style.color = "var(--color-ink-muted)";
                  }}
                  onClick={() => setOpen(false)}
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-accent text-sm italic">View Entry</span>
                </div>
              </Link>

              {/* Edit */}
              <Link href={`/admin/edit/${postId}`} className="no-underline">
                <div
                  className="flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors"
                  style={{ color: "var(--color-ink-muted)" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.background = "var(--color-parchment-light)";
                    (e.currentTarget as HTMLDivElement).style.color = "var(--color-gold)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.background = "transparent";
                    (e.currentTarget as HTMLDivElement).style.color = "var(--color-ink-muted)";
                  }}
                  onClick={() => setOpen(false)}
                >
                  <Edit3 className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-accent text-sm italic">Edit Entry</span>
                </div>
              </Link>

              {/* Divider */}
              <div className="mx-2 my-1" style={{ borderTop: "1px solid var(--color-rule)" }} />

              {/* Delete */}
              <button
                type="button"
                className="flex items-center gap-2.5 px-3 py-2 w-full cursor-pointer transition-colors"
                style={{ color: "var(--color-crimson-light)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(139,26,26,0.15)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                }}
                onClick={() => {
                  setOpen(false);
                  setShowModal(true);
                }}
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span className="font-accent text-sm italic">Purge Entry</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <DeleteModal
          postId={postId}
          postTitle={postTitle}
          onConfirm={handleDelete}
          onCancel={() => setShowModal(false)}
        />
      )}
    </>
  );
}
