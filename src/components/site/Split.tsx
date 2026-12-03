import type { ElementType } from "react";

/** Titre découpé en mots pour l'animation d'entrée (rendu côté serveur, sans manipulation du DOM). */
export default function Split({ as: Tag = "h2", text, className }: { as?: ElementType; text: string; className?: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <Tag data-split="" aria-label={words.join(" ")} className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="w" aria-hidden="true">
            <span style={{ ["--i" as string]: i }}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
