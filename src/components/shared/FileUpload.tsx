"use client";

import { useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import type { Attachment } from "@/lib/api/schemas/entities";
import type { AttachmentOwnerType } from "@/lib/api/schemas/common";

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png"];
const MAX_SIZE_BYTES = 25 * 1024 * 1024;
const MAX_FILES = 10;

interface FileUploadProps {
  ownerType: AttachmentOwnerType;
  ownerId: string;
  value: Attachment[];
  onChange: (attachments: Attachment[]) => void;
}

export function FileUpload({ ownerType, ownerId, value, onChange }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    if (value.length + files.length > MAX_FILES) {
      setError(`Maximum ${MAX_FILES} files allowed.`);
      return;
    }

    const next: Attachment[] = [...value];
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const lower = file.name.toLowerCase();
        const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
        if (!validExt) {
          setError(`Unsupported file type: ${file.name}. Allowed: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG.`);
          continue;
        }
        if (file.size > MAX_SIZE_BYTES) {
          setError(`${file.name} exceeds the 25MB per-file limit.`);
          continue;
        }

        const form = new FormData();
        form.append("file", file);
        form.append("owner_type", ownerType);
        form.append("owner_id", ownerId);

        const res = await fetch("/api/v1/attachments", {
          method: "POST",
          credentials: "include",
          body: form,
        });
        if (!res.ok) {
          setError(`Failed to upload ${file.name}.`);
          continue;
        }
        const uploaded = (await res.json()) as Attachment;
        next.push(uploaded);
      }
      onChange(next);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async (id: string) => {
    await fetch(`/api/v1/attachments/${id}`, { method: "DELETE", credentials: "include" });
    onChange(value.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-3">
      <label
        className={`flex flex-col items-center justify-center rounded-md border border-dashed border-border bg-zinc-50/50 p-5 text-center transition-colors ${
          value.length >= MAX_FILES ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-zinc-50"
        }`}
      >
        <Upload className="h-5 w-5 text-muted-foreground mb-1.5" />
        <span className="text-sm font-medium text-foreground">
          {uploading ? "Uploading..." : "Click to attach documents"}
        </span>
        <span className="text-xs text-muted-foreground mt-0.5">
          PDF, Word, Excel, JPG, PNG · Max 25MB/file · Up to {MAX_FILES} files ({value.length}/{MAX_FILES})
        </span>
        <input
          type="file"
          multiple
          disabled={value.length >= MAX_FILES || uploading}
          accept={ALLOWED_EXTENSIONS.join(",")}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : null}

      {value.length > 0 ? (
        <ul className="divide-y divide-border rounded-md border border-border bg-card">
          {value.map((att) => (
            <li key={att.id} className="flex items-center justify-between px-3 py-2 text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-4 w-4 text-primary shrink-0" />
                <span className="truncate font-medium">{att.filename}</span>
                <span className="text-xs font-mono tabular-nums text-muted-foreground shrink-0">
                  {(att.size_bytes / 1024).toFixed(0)} KB
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(att.id)}
                className="text-muted-foreground hover:text-destructive p-1"
                aria-label={`Remove ${att.filename}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
