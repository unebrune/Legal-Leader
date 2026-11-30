import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import AdminNav from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin();
  const { count } = await supabase
    .from("quote_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");

  return (
    <div className="min-h-screen bg-ink-950 md:flex">
      <AdminNav email={user.email ?? ""} newRequests={count ?? 0} />
      <div className="min-w-0 flex-1 overflow-x-hidden px-5 py-8 md:px-10 md:py-10">{children}</div>
    </div>
  );
}
