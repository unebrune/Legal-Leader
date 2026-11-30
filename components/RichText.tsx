import { toParagraphs } from "@/lib/text";

/**
 * Affiche un texte saisi dans l'admin :
 *  - une ligne vide = nouveau paragraphe
 *  - une ligne qui commence par « ## » (ou entourée de « ** ») = sous-titre
 *  - des lignes qui commencent par « - » = liste à puces
 */
export default function RichText({
  text,
  headingClassName = "pt-4 font-heading text-xl font-medium text-beige-50",
}: {
  text: string | string[];
  headingClassName?: string;
}) {
  const blocks = Array.isArray(text) ? text.map((t) => t.trim()).filter(Boolean) : toParagraphs(text);

  return (
    <>
      {blocks.map((block, i) => {
        const heading = block.match(/^##\s*([\s\S]+)$/) ?? block.match(/^\*\*\s*([\s\S]+?)\s*\*\*$/);
        if (heading) {
          return (
            <h2 key={i} className={headingClassName}>
              {heading[1]}
            </h2>
          );
        }

        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length > 0 && lines.every((l) => /^[-•]\s*/.test(l))) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-5 marker:text-gold-500">
              {lines.map((l, j) => (
                <li key={j}>{l.replace(/^[-•]\s*/, "")}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={i}>
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {l}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}
