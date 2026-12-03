/**
 * Renders JSON-LD. `<` is escaped so data from the database can never close
 * the script tag (XSS), as the Next.js JSON-LD guide recommends.
 */
export function JsonLd({
  data,
}: {
  data: object | null | undefined | (object | null | undefined)[];
}) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean);
  return (
    <>
      {items.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\u003c") }}
        />
      ))}
    </>
  );
}
