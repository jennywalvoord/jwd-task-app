"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { REQUEST_STATUSES } from "@/lib/constants/statuses";
import { REQUEST_PRIORITIES } from "@/lib/constants/priorities";

type Client = { id: string; name: string };
type RequestType = { id: string; name: string };

export function AdminRequestFilters({
  clients,
  requestTypes,
  current,
}: {
  clients: Client[];
  requestTypes: RequestType[];
  current: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/admin/requests?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <label htmlFor="q" className="block text-sm text-muted-foreground">
          Search
        </label>
        <input
          id="q"
          type="search"
          defaultValue={current.q}
          placeholder="Title or description…"
          className="input mt-1 w-48"
          onKeyDown={(e) => e.key === "Enter" && setFilter("q", (e.target as HTMLInputElement).value)}
          onBlur={(e) => setFilter("q", e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="client" className="block text-sm text-muted-foreground">
          Client
        </label>
        <select
          id="client"
          value={current.client ?? ""}
          onChange={(e) => setFilter("client", e.target.value)}
          className="input mt-1 w-40"
        >
          <option value="">All</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="status" className="block text-sm text-muted-foreground">
          Status
        </label>
        <select
          id="status"
          value={current.status ?? ""}
          onChange={(e) => setFilter("status", e.target.value)}
          className="input mt-1 w-40"
        >
          <option value="">All</option>
          <option value="overdue">Overdue</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="type" className="block text-sm text-muted-foreground">
          Type
        </label>
        <select
          id="type"
          value={current.type ?? ""}
          onChange={(e) => setFilter("type", e.target.value)}
          className="input mt-1 w-40"
        >
          <option value="">All</option>
          {requestTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="priority" className="block text-sm text-muted-foreground">
          Priority
        </label>
        <select
          id="priority"
          value={current.priority ?? ""}
          onChange={(e) => setFilter("priority", e.target.value)}
          className="input mt-1 w-32"
        >
          <option value="">All</option>
          {REQUEST_PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="due" className="block text-sm text-muted-foreground">
          Due
        </label>
        <select
          id="due"
          value={current.due ?? ""}
          onChange={(e) => setFilter("due", e.target.value)}
          className="input mt-1 w-36"
        >
          <option value="">Any</option>
          <option value="soon">Due soon (7 days)</option>
        </select>
      </div>
    </div>
  );
}
