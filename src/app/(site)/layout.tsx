import Footer from "@/components/Footer";
import Header from "@/components/Header";

// Les contenus viennent de la base (dashboard) : rendu à la demande, toujours à jour.
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-clip bg-white">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
    </div>
  );
}
