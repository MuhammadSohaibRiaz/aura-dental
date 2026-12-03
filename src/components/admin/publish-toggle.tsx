"use client";

import { useState, useTransition } from "react";
import { setProductPublished } from "@/app/admin/(portal)/products/actions";

export function PublishToggle({ id, published }: { id: string; published: boolean }) {
  const [on, setOn] = useState(published);
  const [pending, start] = useTransition();
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
      <input
        type="checkbox"
        checked={on}
        disabled={pending}
        className="size-4 accent-accent-700"
        onChange={(e) => {
          const next = e.target.checked;
          setOn(next);
          start(async () => {
            const res = await setProductPublished(id, next);
            if (!res.ok) {
              setOn(!next);
              window.alert(res.error);
            }
          });
        }}
      />
      {on ? "Live" : "Draft"}
    </label>
  );
}
