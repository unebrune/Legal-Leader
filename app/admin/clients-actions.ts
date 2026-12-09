"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { createServiceClient } from "@/lib/supabase/service";
import { DOSSIER_STATUSES, DOC_CATEGORIES, REQUEST_KINDS } from "@/lib/espace";
import { sendPasswordSetupEmail } from "@/lib/password-setup";

export type ClientResult = {
  ok: boolean;
  message: string;
  clientId?: string;
  email?: string;
  fullName?: string;
  inviteSent?: boolean;
  inviteError?: string;
};

/** Mot de passe aléatoire jamais affiché ni transmis : le client choisit le sien via l'email. */
function unguessableSecret() {
  const a = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("") + "Aa1!";
}

const NO_KEY =
  "La clé SUPABASE_SERVICE_ROLE_KEY n'est pas configurée dans Vercel. Ajoutez-la (voir le guide) puis redéployez.";

// ------------------------------------------------------------ Créer un client

export async function createClientAccount(_prev: ClientResult | null, formData: FormData): Promise<ClientResult> {
  const { supabase } = await requireAdmin();
  const service = createServiceClient();
  if (!service) return { ok: false, message: NO_KEY };

  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const company = String(formData.get("company") || "").trim() || null;
  const phone = String(formData.get("phone") || "").trim() || null;
  const dossierTitle = String(formData.get("dossier_title") || "").trim();
  const serviceType = String(formData.get("service_type") || "").trim() || null;

  if (!fullName || !email) return { ok: false, message: "Le nom et l'email sont obligatoires." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "L'adresse email n'est pas valide." };

  const { data: created, error } = await service.auth.admin.createUser({
    email,
    password: unguessableSecret(),
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "client" },
  });

  if (error || !created?.user) {
    const msg = error?.message ?? "";
    if (/already|registered|exists/i.test(msg)) {
      return { ok: false, message: "Un compte existe déjà avec cet email." };
    }
    return { ok: false, message: "Création du compte impossible : " + msg };
  }

  const clientId = created.user.id;
  const { error: insertError } = await supabase
    .from("ec_clients")
    .insert({ id: clientId, full_name: fullName, email, company, phone });

  if (insertError) {
    await service.auth.admin.deleteUser(clientId);
    return { ok: false, message: "Enregistrement du client impossible : " + insertError.message };
  }

  if (dossierTitle) {
    await supabase.from("ec_dossiers").insert({ client_id: clientId, title: dossierTitle, service_type: serviceType });
  }

  const inviteError = await sendPasswordSetupEmail(email);

  revalidatePath("/admin/clients");
  return { ok: true, message: "Compte client créé.", clientId, email, fullName, inviteSent: !inviteError, inviteError: inviteError ?? undefined };
}

// ------------------------------------------------------ Renvoyer l'invitation

export async function resendInvitation(_prev: ClientResult | null, formData: FormData): Promise<ClientResult> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") || "");
  const { data: client } = await supabase.from("ec_clients").select("email, full_name").eq("id", id).single();
  if (!client) return { ok: false, message: "Client introuvable." };

  const err = await sendPasswordSetupEmail(client.email);
  if (err) {
    return {
      ok: false,
      message: /rate|limit|seconds/i.test(err)
        ? "Trop d'emails envoyés d'affilée. Patientez quelques minutes puis réessayez."
        : "Envoi impossible : " + err,
    };
  }
  return { ok: true, message: "Invitation renvoyée.", clientId: id, email: client.email, fullName: client.full_name, inviteSent: true };
}

// ----------------------------------------------------- Modifier / supprimer

export async function updateClient(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  await supabase
    .from("ec_clients")
    .update({
      full_name: String(formData.get("full_name") || "").trim(),
      company: String(formData.get("company") || "").trim() || null,
      phone: String(formData.get("phone") || "").trim() || null,
    })
    .eq("id", id);
  // notes internes : table réservée au cabinet, jamais lisible par le client
  await supabase
    .from("ec_client_notes")
    .upsert({ client_id: id, notes: String(formData.get("notes") || "").trim() || null, updated_at: new Date().toISOString() });
  revalidatePath(`/admin/clients/${id}`);
}

export async function deleteClient(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));

  // fichiers du client
  const { data: docs } = await supabase.from("ec_documents").select("storage_path, ec_dossiers!inner(client_id)").eq("ec_dossiers.client_id", id);
  const paths = (docs ?? []).map((d: { storage_path: string }) => d.storage_path);
  if (paths.length) await supabase.storage.from("client-documents").remove(paths);

  const service = createServiceClient();
  if (service) {
    await service.auth.admin.deleteUser(id); // supprime aussi la fiche client et ses dossiers (cascade)
  } else {
    await supabase.from("ec_clients").delete().eq("id", id);
  }
  revalidatePath("/admin/clients");
  redirect("/admin/clients?supprime=1");
}

// ------------------------------------------------------------------ Dossiers

export async function createDossier(formData: FormData) {
  const { supabase } = await requireAdmin();
  const clientId = String(formData.get("client_id"));
  const title = String(formData.get("title") || "").trim();
  if (!title) return;
  const { data } = await supabase
    .from("ec_dossiers")
    .insert({
      client_id: clientId,
      title,
      service_type: String(formData.get("service_type") || "").trim() || null,
      description: String(formData.get("description") || "").trim() || null,
    })
    .select("id")
    .single();
  revalidatePath(`/admin/clients/${clientId}`);
  if (data) redirect(`/admin/dossiers/${data.id}`);
}

export async function updateDossier(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status") || "");
  const patch: Record<string, string | null> = { updated_at: new Date().toISOString() };
  if (formData.has("status") && DOSSIER_STATUSES.some((s) => s.value === status)) patch.status = status;
  if (formData.has("title")) patch.title = String(formData.get("title") || "").trim() || "Dossier";
  if (formData.has("service_type")) patch.service_type = String(formData.get("service_type") || "").trim() || null;
  if (formData.has("description")) patch.description = String(formData.get("description") || "").trim() || null;
  const upd: Record<string, string | number | null> = { ...patch };
  if (formData.has("progress")) {
    const raw = String(formData.get("progress") || "").trim();
    const n = Number(raw);
    upd.progress = raw === "" || Number.isNaN(n) ? null : Math.max(0, Math.min(100, Math.round(n)));
  }
  await supabase.from("ec_dossiers").update(upd).eq("id", id);
  revalidatePath(`/admin/dossiers/${id}`);
}

export async function deleteDossier(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const clientId = String(formData.get("client_id"));
  const { data: docs } = await supabase.from("ec_documents").select("storage_path").eq("dossier_id", id);
  const paths = (docs ?? []).map((d) => d.storage_path);
  if (paths.length) await supabase.storage.from("client-documents").remove(paths);
  await supabase.from("ec_dossiers").delete().eq("id", id);
  revalidatePath(`/admin/clients/${clientId}`);
  redirect(`/admin/clients/${clientId}`);
}

// ------------------------------------------------------- Messages / documents

export async function sendCabinetMessage(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const dossierId = String(formData.get("dossier_id"));
  const content = String(formData.get("content") || "").trim();
  if (!content) return;
  await supabase.from("ec_messages").insert({ dossier_id: dossierId, user_id: user.id, sender_type: "cabinet", content });
  await supabase.from("ec_dossiers").update({ updated_at: new Date().toISOString() }).eq("id", dossierId);
  revalidatePath(`/admin/dossiers/${dossierId}`);
}

export async function registerCabinetDocument(
  dossierId: string,
  fileName: string,
  storagePath: string,
  meta?: { mime?: string; size?: number; category?: string }
) {
  const { supabase, user } = await requireAdmin();
  const { error } = await supabase.from("ec_documents").insert({
    dossier_id: dossierId,
    user_id: user.id,
    file_name: fileName,
    storage_path: storagePath,
    uploaded_by: "cabinet",
    status: "valide",
    mime_type: meta?.mime ?? null,
    size_bytes: meta?.size ?? null,
    category: DOC_CATEGORIES.some((c) => c.value === meta?.category) ? meta?.category : "autre",
  });
  revalidatePath(`/admin/dossiers/${dossierId}`);
  return error ? error.message : null;
}

export async function deleteDocument(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const dossierId = String(formData.get("dossier_id"));
  // le document et, s'il s'agit de l'original, toutes ses versions
  const { data: docs } = await supabase.from("ec_documents").select("id, storage_path").or(`id.eq.${id},version_of.eq.${id}`).eq("dossier_id", dossierId);
  const paths = (docs ?? []).map((x) => x.storage_path);
  if (paths.length) await supabase.storage.from("client-documents").remove(paths);
  await supabase.from("ec_documents").delete().eq("id", id).eq("dossier_id", dossierId);
  revalidatePath(`/admin/dossiers/${dossierId}`);
}

// ------------------------------------------------- Vérification des documents

const REVIEW_STATUSES = ["recu", "verification", "valide", "refuse"];

export async function reviewDocument(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const dossierId = String(formData.get("dossier_id"));
  const status = String(formData.get("status") || "");
  const comment = String(formData.get("comment") || "").trim();
  if (!REVIEW_STATUSES.includes(status)) return;
  await supabase
    .from("ec_documents")
    .update({ status, review_comment: comment || null, reviewed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("dossier_id", dossierId);

  // refus : on peut demander directement une nouvelle pièce au client
  if (status === "refuse" && formData.get("ask_new") === "on") {
    const { data: doc } = await supabase.from("ec_documents").select("file_name").eq("id", id).single();
    await supabase.from("ec_requests").insert({
      dossier_id: dossierId,
      kind: "document",
      title: `Nouvelle version : ${doc?.file_name ?? "document"}`,
      description: comment || null,
    });
  }
  revalidatePath(`/admin/dossiers/${dossierId}`);
}

/** Lien de téléchargement temporaire (2 minutes) pour le cabinet. */
export async function getDocumentUrl(documentId: string) {
  const { supabase } = await requireAdmin();
  const { data: doc } = await supabase.from("ec_documents").select("storage_path, file_name").eq("id", documentId).single();
  if (!doc) return null;
  const { data } = await supabase.storage.from("client-documents").createSignedUrl(doc.storage_path, 120, { download: doc.file_name });
  return data?.signedUrl ?? null;
}

// ------------------------------------------------------ Demandes au client

export async function createRequest(formData: FormData) {
  const { supabase } = await requireAdmin();
  const dossierId = String(formData.get("dossier_id"));
  const kind = String(formData.get("kind") || "document");
  const title = String(formData.get("title") || "").trim();
  if (!title || !REQUEST_KINDS.some((k) => k.value === kind)) return;
  const due = String(formData.get("due_date") || "").trim();
  await supabase.from("ec_requests").insert({
    dossier_id: dossierId,
    kind,
    title: title.slice(0, 200),
    description: String(formData.get("description") || "").trim() || null,
    urgent: formData.get("urgent") === "on",
    due_date: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null,
  });
  revalidatePath(`/admin/dossiers/${dossierId}`);
}

export async function setRequestStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const dossierId = String(formData.get("dossier_id"));
  const status = String(formData.get("status"));
  if (!["a_faire", "cloture"].includes(status)) return;
  await supabase.from("ec_requests").update({ status }).eq("id", id).eq("dossier_id", dossierId);
  revalidatePath(`/admin/dossiers/${dossierId}`);
}

export async function deleteRequest(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const dossierId = String(formData.get("dossier_id"));
  await supabase.from("ec_requests").delete().eq("id", id).eq("dossier_id", dossierId);
  revalidatePath(`/admin/dossiers/${dossierId}`);
}

// --------------------------------------------- Rendez-vous et échéances

export async function createEvent(formData: FormData) {
  const { supabase } = await requireAdmin();
  const clientId = String(formData.get("client_id"));
  const dossierId = String(formData.get("dossier_id") || "") || null;
  const kind = String(formData.get("kind") || "rdv");
  const title = String(formData.get("title") || "").trim();
  const date = String(formData.get("date") || "");
  const time = String(formData.get("time") || "") || "09:00";
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !["rdv", "echeance"].includes(kind)) return;
  // heure saisie en heure de Paris
  const startsAt = parisToIso(date, time);
  await supabase.from("ec_events").insert({
    client_id: clientId,
    dossier_id: dossierId,
    kind,
    title: title.slice(0, 200),
    starts_at: startsAt,
    location: String(formData.get("location") || "").trim() || null,
    notes: String(formData.get("notes") || "").trim() || null,
  });
  if (dossierId) revalidatePath(`/admin/dossiers/${dossierId}`);
  revalidatePath(`/admin/clients/${clientId}`);
}

export async function deleteEvent(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const back = String(formData.get("back") || "/admin/clients");
  await supabase.from("ec_events").delete().eq("id", id);
  revalidatePath(back);
}

/** Convertit une date + heure de Paris en ISO UTC (gère l'heure d'été). */
function parisToIso(date: string, time: string) {
  const guess = new Date(`${date}T${time}:00Z`);
  const parisStr = guess.toLocaleString("sv-SE", { timeZone: "Europe/Paris" }).replace(" ", "T");
  const offsetMs = new Date(parisStr + "Z").getTime() - guess.getTime();
  return new Date(guess.getTime() - offsetMs).toISOString();
}
