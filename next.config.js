/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Anciennes adresses des articles → nouvelles adresses (liens déjà partagés)
  async redirects() {
    return [
      { source: "/blog/choisir-statut-juridique-sas-sarl", destination: "/blog/facturation-electronique-2026", permanent: true },
      { source: "/blog/transfert-siege-social-etapes", destination: "/blog/cession-entreprise-information-salaries-2026", permanent: true },
      { source: "/blog/proteger-marque-depot-inpi", destination: "/blog/loi-simplification-vie-economique-2026", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
};

module.exports = nextConfig;
