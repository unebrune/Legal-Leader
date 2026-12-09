import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Protège /admin et l'espace client : rafraîchit la session Supabase et renvoie
 * vers la page de connexion correspondante si personne n'est connecté.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const isClientArea = path.startsWith("/espace-client");
  const isClientProtected = path.startsWith("/espace-client/tableau-de-bord") || path.startsWith("/espace-client/documents");
  const isLogin = path.startsWith("/admin/connexion");

  if (!url || !key) {
    if (isClientArea) return isClientProtected ? NextResponse.redirect(new URL("/espace-client", request.url)) : response;
    if (isLogin) return response;
    return NextResponse.redirect(new URL("/admin/connexion", request.url));
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      get(name: string) {
        return request.cookies.get(name)?.value;
      },
      set(name: string, value: string, options: any) {
        request.cookies.set({ name, value, ...options });
        response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: any) {
        request.cookies.set({ name, value: "", ...options });
        response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set({ name, value: "", ...options });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isClientArea) {
    if (!user && isClientProtected) return NextResponse.redirect(new URL("/espace-client", request.url));
    return response;
  }

  if (!user && !isLogin) {
    return NextResponse.redirect(new URL("/admin/connexion", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/espace-client/:path*"],
};
