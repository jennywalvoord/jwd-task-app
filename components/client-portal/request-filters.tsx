"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { REQUEST_STATUSES } from "@/lib/constants/statuses";

export function ClientRequestFilters({
  currentStatus,
  currentSort,
}: {
  currentStatus: string;
  currentSort: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/requests?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <label htmlFor="status" className="text-sm text-muted-foreground">
          Status
        </label>
        <select
          id="status"
          value={currentStatus}
          onChange={(e) => setFilter("status", e.target.value)}
          className="input w-auto"
        >
          <option value="">All</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="text-sm text-muted-foreground">
          Sort
        </label>
        <select
          id="sort"
          value={currentSort}
          onChange={(e) => setFilter("sort", e.target.value)}
          className="input w-auto"
        >
          <option value="newest">Newest first</option>
          <option value="due">Due date</option>
        </select>
      </div>
    </div>
  );
}
