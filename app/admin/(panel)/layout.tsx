import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import AdminNav from "@/components/admin/AdminNav";
import AdminBackdrop from "@/components/admin/AdminBackdrop";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin();
  const [{ count }, { count: unread }, { count: toReview }] = await Promise.all([
    supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("ec_messages").select("id", { count: "exact", head: true }).eq("sender_type", "client").eq("read_by_admin", false),
    supabase.from("ec_documents").select("id", { count: "exact", head: true }).eq("uploaded_by", "client").eq("status", "recu"),
  ]);

  return (
    <div className="admin-shell min-h-screen md:flex md:gap-2 md:p-4">
      <AdminBackdrop />
      <AdminNav email={user.email ?? ""} newRequests={count ?? 0} unreadMessages={(unread ?? 0) + (toReview ?? 0)} />
      <div className="min-w-0 flex-1 overflow-x-hidden px-4 py-8 md:px-8 md:py-6">{children}</div>
    </div>
  );
}
