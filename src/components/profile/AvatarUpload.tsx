"use client";

import { useRef, useState } from "react";
import type { User } from "@/lib/auth-types";
import { ApiError } from "@/lib/api";
import { uploadAvatar } from "@/lib/profile-api";
import UserAvatar from "@/components/profile/UserAvatar";

type Props = {
  user: User;
  onUpdated: (user: User) => void;
};

const maxBytes = 5 * 1024 * 1024;
const accept = "image/jpeg,image/png,image/webp,image/gif";

export default function AvatarUpload({ user, onUpdated }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > maxBytes) {
      setError("Image must be 5MB or smaller.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setUploading(true);
    try {
      const updated = await uploadAvatar(file);
      setPreview(null);
      onUpdated(updated);
    } catch (err) {
      setPreview(null);
      setError(err instanceof ApiError ? err.message : "Could not upload image.");
    } finally {
      setUploading(false);
      URL.revokeObjectURL(objectUrl);
    }
  }

  const displayUser = preview
    ? { ...user, profile_picture: preview }
    : user;

  return (
    <div className="flex flex-col items-center gap-3 sm:items-start">
      <div className="relative">
        <UserAvatar user={displayUser} size="xl" />
        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/50 text-xs font-medium text-white">
            Uploading…
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="rounded-md border border-white/14 light:border-black/10 px-4 py-2 text-sm font-semibold text-zinc-200 light:text-zinc-700 hover:border-[#da1f27]/35 disabled:opacity-50"
        >
          {user.profile_picture ? "Change photo" : "Add photo"}
        </button>
      </div>

      <p className="text-center text-xs text-zinc-500 sm:text-left">
        JPG, PNG, WebP or GIF · max 5MB
      </p>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
    </div>
  );
}
