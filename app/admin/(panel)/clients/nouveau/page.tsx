import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { SERVICE_NAMES } from "@/lib/service-names";
import CreateClientForm from "@/components/admin/CreateClientForm";

export default async function NouveauClientPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/clients" className="inline-flex items-center gap-1.5 text-sm text-[#F3ECE2]/60 hover:text-white">
        <ArrowLeft size={15} /> Tous les clients
      </Link>
      <h1 className="admin-title mt-5">Nouveau client</h1>
      <p className="mt-2 text-sm text-[#F3ECE2]/60">
        Le client reçoit automatiquement un email pour choisir lui-même son mot de passe. Vous ne le connaîtrez jamais.
      </p>
      <div className="mt-6">
        <CreateClientForm services={[...SERVICE_NAMES, "Autre"]} />
      </div>
    </div>
  );
}
