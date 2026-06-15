import { useState, useRef } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import type { UploadResponse, ApiError } from "@types";

interface ImageUploadProps {
  onUpload: (url: string) => void;
}

export function ImageUpload({ onUpload }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Max 5MB.");
      return;
    }

    setPreview(URL.createObjectURL(file));
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = (await res.json()) as ApiError;
        alert(data.error || "Upload failed");
        return;
      }

      const data = (await res.json()) as UploadResponse;
      onUpload(data.url);
    } catch {
      alert("Unable to upload file");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleClear = () => {
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="news-btn news-btn-outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          <Upload className="w-3.5 h-3.5 mr-1.5" />
          {uploading ? "Uploading..." : "Upload Image"}
        </button>
        {preview && (
          <button type="button" className="news-btn news-btn-ghost" onClick={handleClear}>
            <X className="w-3.5 h-3.5 mr-1" />
            Clear
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />
      {preview && (
        <div className="relative inline-block border border-rule p-1">
          <img
            src={preview}
            alt="Preview"
            className="max-h-48 w-auto object-contain"
          />
        </div>
      )}
      {!preview && (
        <div className="flex items-center gap-2 dateline">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Supports JPG, PNG, GIF, WebP, SVG — max 5MB</span>
        </div>
      )}
    </div>
  );
}
