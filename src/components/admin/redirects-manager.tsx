"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addRedirect, removeRedirect } from "@/app/admin/(portal)/redirects/actions";
import { btnPrimary, inputCls, Notice } from "./ui";

export function RedirectsManager({
  rows,
}: {
  rows: { id: string; from_path: string; to_path: string; created_at: string }[];
}) {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-4">
      <form
        className="grid gap-2 rounded-[var(--radius-card)] border border-steel-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const res = await addRedirect({ from, to });
            if (!res.ok) return setMsg({ tone: "bad", text: res.error });
            setFrom("");
            setTo("");
            setMsg({ tone: "good", text: "Redirect added." });
            router.refresh();
          });
        }}
      >
        <label className="text-sm font-medium">
          From (old path)
          <input
            className={inputCls}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="/product/old-name"
            required
          />
        </label>
        <label className="text-sm font-medium">
          To (new path)
          <input
            className={inputCls}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="/product/new-name"
            required
          />
        </label>
        <button type="submit" className={`${btnPrimary} self-end`} disabled={pending}>
          Add
        </button>
        {msg ? (
          <div className="sm:col-span-3">
            <Notice tone={msg.tone}>{msg.text}</Notice>
          </div>
        ) : null}
      </form>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-steel-200 bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-steel-50 text-left text-xs text-steel-600">
            <tr>
              <th className="px-3 py-2 font-medium">From</th>
              <th className="px-3 py-2 font-medium">To</th>
              <th className="px-3 py-2 font-medium">Added</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-2 font-mono text-xs">{r.from_path}</td>
                <td className="px-3 py-2 font-mono text-xs">{r.to_path}</td>
                <td className="px-3 py-2 text-xs text-steel-500">{r.created_at.slice(0, 10)}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    className="text-xs text-steel-600 underline hover:text-deal"
                    disabled={pending}
                    onClick={() => {
                      if (
                        !window.confirm(
                          `Remove the redirect from ${r.from_path}? Visitors to the old address will see “not found”.`,
                        )
                      )
                        return;
                      start(async () => {
                        const res = await removeRedirect(r.id);
                        if (!res.ok) setMsg({ tone: "bad", text: res.error });
                        router.refresh();
                      });
                    }}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-steel-600">
                  No redirects yet. They are added automatically when you rename a product or
                  category.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
