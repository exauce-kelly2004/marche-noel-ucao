import { Fragment } from "react";
import { Flake } from "./icons";

const ITEMS = ["Marché de Noël", "UCAO-UUC", "16 · 17 · 18 décembre 2026", "Christmas Chill", "Site Saint-Jean, Cotonou"];

/** Ruban défilant : la vitesse réagit au défilement de la page (voir Motion). */
export default function Ribbon({ variant, dir }: { variant: "r1" | "r2"; dir: 1 | -1 }) {
  return (
    <div className="ribbon-wrap" aria-hidden="true">
      <div className={`ribbon ${variant}`} data-dir={dir}>
        <div className="ribbon-track">
          {Array.from({ length: 4 }, (_, k) =>
            ITEMS.map((t, i) => (
              <Fragment key={`${k}-${i}`}>
                <span>{t}</span>
                <Flake />
              </Fragment>
            )),
          )}
        </div>
      </div>
    </div>
  );
}
