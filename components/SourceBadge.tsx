import type { Source } from "@/lib/types";

const SOURCE_LABELS: Record<Source, string> = {
  "2dehands": "2dehands",
  marktplaats: "Marktplaats",
};

const SOURCE_STYLES: Record<Source, string> = {
  "2dehands": "bg-amber-100 text-amber-900 border-amber-200",
  marktplaats: "bg-orange-100 text-orange-900 border-orange-200",
};

export function SourceBadge({ source }: { source: Source }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${SOURCE_STYLES[source]}`}
    >
      {SOURCE_LABELS[source]}
    </span>
  );
}
