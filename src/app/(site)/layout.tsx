import Motion from "@/components/site/Motion";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import Snow from "@/components/site/Snow";
import "./site.css";

// Les contenus viennent de la base (dashboard) : rendu à la demande, toujours à jour.
export const dynamic = "force-dynamic";

/** Thème principal : blanc. Le rouge mémorisé (bouton) est appliqué avant l'affichage, sans éclair. */
const THEME_INIT = `(function(){var d=document.documentElement;d.classList.add("js");try{var q=new URLSearchParams(location.search).get("theme");var t=q==="blanc"||q==="rouge"?q:localStorage.getItem("mdn-theme")==="rouge"?"rouge":"blanc";d.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="rouge"?"#C8102E":"#FFFFFF";}catch(e){}})();`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      <a href="#contenu" className="skip">Aller au contenu</a>
      <div className="site-bg" aria-hidden="true" />
      <div className="progress" aria-hidden="true" />
      <Snow />
      <SiteHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
      <Motion />
    </>
  );
}
