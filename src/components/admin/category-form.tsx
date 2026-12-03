"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteCategory,
  saveCategory,
  type CategoryPayload,
} from "@/app/admin/(portal)/categories/actions";
import { slugify } from "@/lib/admin/schemas";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  btnSmall,
  Card,
  CharCount,
  inputCls,
  Notice,
  textareaCls,
} from "./ui";

export type CategoryFormValues = {
  id?: string;
  name: string;
  slug: string;
  parentId: string;
  intro: string;
  buyingGuide: string;
  faqs: { question: string; answer: string }[];
  metaTitle: string;
  metaDescription: string;
  sortOrder: string;
  isPublished: boolean;
};

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export function CategoryForm({
  initial,
  parents,
}: {
  initial: CategoryFormValues;
  parents: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [touched, setTouched] = useState(Boolean(initial.id));
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof CategoryFormValues>(k: K, val: CategoryFormValues[K]) =>
    setV((x) => ({ ...x, [k]: val }));

  const submit = () =>
    start(async () => {
      setMsg(null);
      const payload: CategoryPayload = {
        ...v,
        parentId: v.parentId || null,
        faqs: v.faqs.filter((f) => f.question.trim() || f.answer.trim()),
      };
      const res = await saveCategory(payload);
      if (!res.ok) return setMsg({ tone: "bad", text: res.error });
      setMsg({ tone: "good", text: "Saved. The site is updated." });
      router.replace(`/admin/categories?edit=${res.data.id}`);
      router.refresh();
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-4"
    >
      <Card title={v.id ? `Edit: ${initial.name}` : "New category"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Name *
            <input
              className={inputCls}
              value={v.name}
              required
              onChange={(e) => {
                const name = e.target.value;
                setV((x) => ({ ...x, name, slug: touched ? x.slug : slugify(name) }));
              }}
            />
          </label>
          <label className="text-sm font-medium">
            URL slug *
            <input
              className={inputCls}
              value={v.slug}
              required
              onChange={(e) => {
                setTouched(true);
                set("slug", e.target.value.toLowerCase());
              }}
            />
            {initial.id && v.slug !== initial.slug ? (
              <span className="mt-1 block text-xs font-normal text-amber-700">
                Old URLs will redirect (301) to the new ones.
              </span>
            ) : null}
          </label>
          <label className="text-sm font-medium">
            Parent (makes it a subcategory)
            <select
              className={inputCls}
              value={v.parentId}
              onChange={(e) => set("parentId", e.target.value)}
            >
              <option value="">None (top-level)</option>
              {parents
                .filter((p) => p.id !== v.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Sort order
            <input
              className={inputCls}
              inputMode="numeric"
              value={v.sortOrder}
              onChange={(e) => set("sortOrder", e.target.value)}
            />
          </label>
        </div>
        <label className="mt-4 inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-accent-700"
            checked={v.isPublished}
            onChange={(e) => set("isPublished", e.target.checked)}
          />
          Published
        </label>
      </Card>

      <Card
        title="Page text"
        description="Intro above the products (aim 150–250 words) and a short buying guide below. Separate paragraphs with a blank line."
      >
        <label className="block text-sm font-medium">
          <span className="flex justify-between">
            Intro <span className="text-xs font-normal text-steel-500">{words(v.intro)} words</span>
          </span>
          <textarea
            className={textareaCls}
            rows={6}
            value={v.intro}
            onChange={(e) => set("intro", e.target.value)}
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Buying guide
          <textarea
            className={textareaCls}
            rows={6}
            value={v.buyingGuide}
            onChange={(e) => set("buyingGuide", e.target.value)}
          />
        </label>
      </Card>

      <Card title="FAQs" description="3–6 genuine questions, shown below the products.">
        {v.faqs.map((f, i) => (
          <div key={i} className="mb-3 grid gap-2 rounded-lg border border-steel-200 p-3">
            <input
              className={inputCls}
              placeholder="Question"
              value={f.question}
              onChange={(e) =>
                set(
                  "faqs",
                  v.faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)),
                )
              }
            />
            <textarea
              className={textareaCls}
              rows={2}
              placeholder="Answer"
              value={f.answer}
              onChange={(e) =>
                set(
                  "faqs",
                  v.faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)),
                )
              }
            />
            <button
              type="button"
              className={`${btnSmall} justify-self-start text-deal`}
              onClick={() =>
                set(
                  "faqs",
                  v.faqs.filter((_, j) => j !== i),
                )
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className={btnSecondary}
          onClick={() => set("faqs", [...v.faqs, { question: "", answer: "" }])}
        >
          Add FAQ
        </button>
      </Card>

      <Card title="Search engine listing" description="Leave empty for automatic text.">
        <label className="block text-sm font-medium">
          <span className="flex justify-between">
            Meta title <CharCount value={v.metaTitle} max={60} />
          </span>
          <input
            className={inputCls}
            value={v.metaTitle}
            onChange={(e) => set("metaTitle", e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm font-medium">
          <span className="flex justify-between">
            Meta description <CharCount value={v.metaDescription} min={140} max={160} />
          </span>
          <textarea
            className={textareaCls}
            rows={2}
            value={v.metaDescription}
            onChange={(e) => set("metaDescription", e.target.value)}
          />
        </label>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btnPrimary} disabled={pending}>
          {pending ? "Saving…" : v.id ? "Save category" : "Create category"}
        </button>
        {v.id ? (
          <button
            type="button"
            className={btnDanger}
            disabled={pending}
            onClick={() => {
              if (!window.confirm("Delete this category permanently?")) return;
              start(async () => {
                const res = await deleteCategory(v.id!);
                if (!res.ok) return setMsg({ tone: "bad", text: res.error });
                router.replace("/admin/categories");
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
