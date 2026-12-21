"use client";

import Image from "next/image";
import { useActionState, useRef, useTransition } from "react";

import type { UploadState } from "@/app/admin/(protected)/products/actions";

export function ImageManager({
  images,
  upload,
  remove,
  cover,
}: {
  images: { id: string; url: string }[];
  upload: (prev: UploadState, form: FormData) => Promise<UploadState>;
  remove: (id: string) => Promise<void>;
  cover: (id: string) => Promise<void>;
}) {
  const [state, action, pending] = useActionState(upload, {});
  const [busy, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  return (
    <section className="card p-5 md:p-6">
      <h2 className="text-sm font-medium">Images</h2>
      <p className="mt-1 text-sm text-muted">
        The first image is the cover. JPEG, PNG, WebP or AVIF, up to 5 MB each.
      </p>

      {images.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li key={img.id} className="flex flex-col gap-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-ivory-2">
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {i === 0 && (
                  <span className="pill pill-published absolute top-2 left-2 bg-ivory">
                    Cover
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {i > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => start(() => cover(img.id))}
                    className="abtn abtn-ghost !min-h-9 !px-3 !text-xs"
                  >
                    Make cover
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    window.confirm("Delete this image?") &&
                    start(() => remove(img.id))
                  }
                  className="abtn abtn-danger !min-h-9 !px-3 !text-xs"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-charcoal/20 p-6 text-center text-sm text-muted">
          No images yet.
        </p>
      )}

      <form
        ref={form}
        action={action}
        className="mt-5 flex flex-wrap items-center gap-3"
      >
        <label htmlFor="images" className="sr-only">
          Choose images
        </label>
        <input
          id="images"
          name="images"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="text-sm"
        />
        <button type="submit" disabled={pending} className="abtn abtn-primary">
          {pending ? "Uploading…" : "Upload"}
        </button>
        <p role="status" className="text-sm">
          {state.error ? (
            <span className="text-oxblood">{state.error}</span>
          ) : state.ok ? (
            <span className="text-forest">
              Uploaded {state.ok} image{state.ok > 1 ? "s" : ""}.
            </span>
          ) : null}
        </p>
      </form>
    </section>
  );
}
