import { classToTag } from "@/lib/api";

export default function RiskBadge({ classe }: { classe: "BAIXO" | "MODERADO" | "ALTO" | "CRITICO" }) {
  return (
    <span className={`badge ${classToTag(classe)}`}>{classe}</span>
  );
}
