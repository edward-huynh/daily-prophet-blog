import { useState, useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";

interface DeleteButtonProps {
  postId: number;
  onSuccess: () => void;
}

export function DeleteButton({ postId, onSuccess }: DeleteButtonProps) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
        if (res.ok) {
          onSuccess();
        }
      } catch {
        // silent fail
      }
    });
  };

  return (
    <>
      <button
        type="button"
        className="news-btn news-btn-ghost"
        title="Delete"
        onClick={handleDelete}
        disabled={pending}
        style={confirming ? { color: "var(--color-crimson-light)" } : undefined}
      >
        {pending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
      </button>
      {confirming && !pending && (
        <span
          className="ml-1 text-[0.6rem] italic"
          style={{ color: "var(--color-crimson-light)" }}
        >
          Confirm?
        </span>
      )}
    </>
  );
}
