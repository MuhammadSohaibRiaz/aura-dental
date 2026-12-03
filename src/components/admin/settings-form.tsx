"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/app/admin/(portal)/settings/actions";
import { btnPrimary, Card, inputCls, Notice } from "./ui";

export function SettingsForm({
  initial,
  configNumber,
}: {
  initial: { whatsappNumber: string; defaultPromoEnabled: boolean };
  configNumber: string;
}) {
  const [v, setV] = useState(initial);
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveSettings(v);
          setMsg(
            res.ok
              ? { tone: "good", text: "Saved. The site is updated." }
              : { tone: "bad", text: res.error },
          );
        });
      }}
      className="space-y-4"
    >
      <Card
        title="WhatsApp number"
        description={`Where every “Order on WhatsApp” button sends customers. Leave empty to use the number in site.ts (+${configNumber}).`}
      >
        <label className="block max-w-sm text-sm font-medium">
          Override number (with country code)
          <input
            className={inputCls}
            inputMode="tel"
            placeholder={configNumber}
            value={v.whatsappNumber}
            onChange={(e) => setV({ ...v, whatsappNumber: e.target.value })}
          />
        </label>
      </Card>
      <Card title="Default promo bar" description="Shown when no promotion is active.">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-accent-700"
            checked={v.defaultPromoEnabled}
            onChange={(e) => setV({ ...v, defaultPromoEnabled: e.target.checked })}
          />
          Show the default promo bar
        </label>
      </Card>
      <div className="flex items-center gap-3">
        <button type="submit" className={btnPrimary} disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </button>
        {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
      </div>
    </form>
  );
}
