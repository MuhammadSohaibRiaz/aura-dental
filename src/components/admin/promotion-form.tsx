"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deletePromotion, savePromotion } from "@/app/admin/(portal)/promotions/actions";
import { btnDanger, btnPrimary, CharCount, inputCls, Notice } from "./ui";

export type PromoFormValues = {
  id?: string;
  name: string;
  message: string;
  href: string;
  linkLabel: string;
  /** datetime-local values (Malaysia time) */
  startsAt: string;
  endsAt: string;
  isActive: boolean;
};

/** datetime-local (entered in Malaysia time, UTC+8) → ISO with offset. */
const toIso = (local: string) => (local ? `${local}:00+08:00` : "");

export function PromotionForm({ initial }: { initial: PromoFormValues }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof PromoFormValues>(k: K, val: PromoFormValues[K]) =>
    setV((x) => ({ ...x, [k]: val }));

  return (
    <form
      className="grid gap-3 rounded-[var(--radius-card)] border border-steel-200 bg-white p-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await savePromotion({
            ...v,
            startsAt: toIso(v.startsAt),
            endsAt: toIso(v.endsAt),
          });
          if (!res.ok) return setMsg({ tone: "bad", text: res.error });
          setMsg({ tone: "good", text: "Saved. The promo bar is updated." });
          if (!v.id) setV({ ...initial });
          router.refresh();
        });
      }}
    >
      <label className="text-sm font-medium">
        Internal name *
        <input
          className={inputCls}
          value={v.name}
          required
          onChange={(e) => set("name", e.target.value)}
        />
      </label>
      <label className="inline-flex items-center gap-2 self-end text-sm">
        <input
          type="checkbox"
          className="size-4 accent-accent-700"
          checked={v.isActive}
          onChange={(e) => set("isActive", e.target.checked)}
        />
        Active
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        <span className="flex justify-between">
          Message on the bar * <CharCount value={v.message} max={160} />
        </span>
        <input
          className={inputCls}
          value={v.message}
          required
          onChange={(e) => set("message", e.target.value)}
        />
      </label>
      <label className="text-sm font-medium">
        Link (page on this site)
        <input
          className={inputCls}
          value={v.href}
          placeholder="/deals"
          onChange={(e) => set("href", e.target.value)}
        />
      </label>
      <label className="text-sm font-medium">
        Link text
        <input
          className={inputCls}
          value={v.linkLabel}
          placeholder="See deals"
          onChange={(e) => set("linkLabel", e.target.value)}
        />
      </label>
      <label className="text-sm font-medium">
        Starts (Malaysia time, optional)
        <input
          type="datetime-local"
          className={inputCls}
          value={v.startsAt}
          onChange={(e) => set("startsAt", e.target.value)}
        />
      </label>
      <label className="text-sm font-medium">
        Ends (optional)
        <input
          type="datetime-local"
          className={inputCls}
          value={v.endsAt}
          onChange={(e) => set("endsAt", e.target.value)}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" className={btnPrimary} disabled={pending}>
          {v.id ? "Save" : "Add promotion"}
        </button>
        {v.id ? (
          <button
            type="button"
            className={btnDanger}
            disabled={pending}
            onClick={() => {
              if (!window.confirm("Delete this promotion permanently?")) return;
              start(async () => {
                const res = await deletePromotion(v.id!);
                if (!res.ok) return setMsg({ tone: "bad", text: res.error });
                router.refresh();
              });
            }}
          >
            Delete
          </button>
        ) : null}
        {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
      </div>
    </form>
  );
}
