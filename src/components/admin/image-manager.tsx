"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import {
  addImage,
  deleteImage,
  reorderImages,
  updateImageAlt,
  type ImageOwner,
  type SavedImage,
} from "@/app/admin/(portal)/image-actions";
import { getBrowserClient } from "@/lib/supabase/browser";
import { imageSrc, PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";
import { btnSecondary, btnSmall, Card, inputCls, Notice } from "./ui";

const MAX_EDGE = 1600;
const QUALITY = 0.85;

/**
 * Resize to ≤1600 px on the longest edge and re-encode as WebP in the browser.
 * Re-encoding through a canvas drops all EXIF/GPS metadata; createImageBitmap
 * applies the EXIF orientation first so photos are not rotated.
 */
async function toWebp(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.fillStyle = "#ffffff"; // transparent PNGs → white background
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", QUALITY));
  if (!blob || blob.type !== "image/webp")
    throw new Error("This browser cannot create WebP images.");
  return { blob, width, height };
}

export function ImageManager({
  owner,
  ownerId,
  slug,
  defaultAlt,
  initial,
}: {
  owner: ImageOwner;
  ownerId: string;
  slug: string;
  defaultAlt: string;
  initial: SavedImage[];
}) {
  const [images, setImages] = useState(() =>
    [...initial].sort((a, b) => a.sort_order - b.sort_order),
  );
  const [status, setStatus] = useState<{ tone: "good" | "bad" | "info"; text: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();
  const [dragId, setDragId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const folder = owner === "product" ? "products" : "kits";

  const nextNumber = () => {
    const nums = images
      .map((i) => i.storage_path.match(/-(\d+)\.webp$/)?.[1])
      .filter(Boolean)
      .map(Number);
    return (nums.length ? Math.max(...nums) : 0) + 1;
  };

  const upload = async (files: FileList) => {
    const supabase = getBrowserClient();
    let n = nextNumber();
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      setStatus({ tone: "info", text: `Processing ${file.name}…` });
      try {
        const { blob, width, height } = await toWebp(file);
        const path = `${folder}/${slug}/${slug}-${n}.webp`;
        const { error: upErr } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(path, blob, {
            contentType: "image/webp",
            cacheControl: "31536000",
            upsert: false,
          });
        if (upErr) throw new Error(upErr.message);
        const res = await addImage({ owner, ownerId, path, width, height, alt: defaultAlt });
        if (!res.ok) {
          await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([path]);
          throw new Error(res.error);
        }
        setImages((list) => [...list, res.data]);
        n++;
      } catch (e) {
        setStatus({
          tone: "bad",
          text: `${file.name}: ${e instanceof Error ? e.message : "upload failed"}`,
        });
        return;
      }
    }
    setStatus({ tone: "good", text: "Images uploaded. The live page has been refreshed." });
  };

  const saveOrder = (list: SavedImage[]) => {
    setImages(list);
    startTransition(async () => {
      const res = await reorderImages(
        owner,
        list.map((i) => i.id),
      );
      setStatus(res.ok ? { tone: "good", text: "Order saved." } : { tone: "bad", text: res.error });
    });
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const list = [...images];
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item!);
    saveOrder(list);
  };

  return (
    <Card
      title="Photos"
      description="Product on a pure white background, at least 1600 px. Images are converted to WebP (max 1600 px) and stripped of camera data before upload. The first photo is the main image."
    >
      {images.length === 0 ? (
        <Notice tone="info">
          No photos yet: a “Photo coming soon” picture is shown on the site.
        </Notice>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li
              key={img.id}
              draggable
              onDragStart={() => setDragId(img.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                const from = images.findIndex((x) => x.id === dragId);
                if (from >= 0 && from !== i) move(from, i);
                setDragId(null);
              }}
              className={`rounded-lg border bg-white p-2 ${dragId === img.id ? "border-accent-600 opacity-60" : "border-steel-200"}`}
            >
              <div className="relative">
                <Image
                  src={imageSrc(img.storage_path)}
                  alt={img.alt}
                  width={img.width ?? 1600}
                  height={img.height ?? 1600}
                  sizes="200px"
                  className="aspect-square w-full rounded bg-white object-contain"
                />
                {i === 0 ? (
                  <span className="absolute top-1 left-1 rounded bg-accent-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Main
                  </span>
                ) : null}
              </div>
              <label className="mt-2 block text-xs font-medium text-steel-700">
                Alt text
                <input
                  defaultValue={img.alt}
                  className={inputCls}
                  onBlur={(e) => {
                    const alt = e.target.value;
                    if (alt === img.alt) return;
                    startTransition(async () => {
                      const res = await updateImageAlt(owner, img.id, alt);
                      if (res.ok)
                        setImages((l) => l.map((x) => (x.id === img.id ? { ...x, alt } : x)));
                      setStatus(
                        res.ok
                          ? { tone: "good", text: "Alt text saved." }
                          : { tone: "bad", text: res.error },
                      );
                    });
                  }}
                />
              </label>
              <div className="mt-2 flex flex-wrap gap-1">
                <button
                  type="button"
                  className={btnSmall}
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0 || pending}
                  aria-label="Move earlier"
                >
                  ←
                </button>
                <button
                  type="button"
                  className={btnSmall}
                  onClick={() => move(i, i + 1)}
                  disabled={i === images.length - 1 || pending}
                  aria-label="Move later"
                >
                  →
                </button>
                <button
                  type="button"
                  className={`${btnSmall} text-deal`}
                  disabled={pending}
                  onClick={() => {
                    if (!window.confirm("Delete this photo permanently?")) return;
                    startTransition(async () => {
                      const res = await deleteImage(owner, img.id);
                      if (res.ok) setImages((l) => l.filter((x) => x.id !== img.id));
                      setStatus(
                        res.ok
                          ? { tone: "good", text: "Photo deleted." }
                          : { tone: "bad", text: res.error },
                      );
                    });
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          id={`upload-${ownerId}`}
          onChange={(e) => {
            if (e.target.files?.length) void upload(e.target.files);
            e.target.value = "";
          }}
        />
        <label htmlFor={`upload-${ownerId}`} className={`${btnSecondary} cursor-pointer`}>
          Add photos
        </label>
        <span className="text-xs text-steel-600">Drag photos to reorder, or use the arrows.</span>
      </div>
      {status ? (
        <div className="mt-3">
          <Notice tone={status.tone}>{status.text}</Notice>
        </div>
      ) : null}
    </Card>
  );
}
