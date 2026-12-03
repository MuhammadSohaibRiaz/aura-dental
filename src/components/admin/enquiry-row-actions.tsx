"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteEnquiry, setEnquiryStatus } from "@/app/admin/(portal)/enquiries/actions";

const STATUSES = ["new", "contacted", "quoted", "won", "lost", "spam"];

export function EnquiryRowActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Enquiry status"
        value={value}
        disabled={pending}
        className="h-8 rounded-md border border-steel-300 bg-white px-2 text-xs"
        onChange={(e) => {
          const next = e.target.value;
          const prev = value;
          setValue(next);
          start(async () => {
            const res = await setEnquiryStatus(id, next);
            if (!res.ok) {
              setValue(prev);
              window.alert(res.error);
            }
          });
        }}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={pending}
        className="text-xs text-steel-500 underline hover:text-deal"
        onClick={() => {
          if (!window.confirm("Delete this enquiry permanently? This cannot be undone.")) return;
          start(async () => {
            const res = await deleteEnquiry(id);
            if (!res.ok) window.alert(res.error);
            else router.refresh();
          });
        }}
      >
        Delete
      </button>
    </div>
  );
}
