import { requireClientUser } from "@/lib/auth/guards";
import { ClientNav } from "@/components/shared/client-nav";

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireClientUser();
  return (
    <div className="min-h-screen bg-muted/30">
      <ClientNav />
      <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
}
