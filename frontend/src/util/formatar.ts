const fmtHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const hora = (iso: string) => fmtHora.format(new Date(iso));   // "07:30"
export const data = (iso: string) => fmtData.format(new Date(iso));   // "02/12/2026"

/** "3h 12min" ou "45min". Sem fim = até agora. */
export function duracao(inicioIso: string, fimIso: string | null): string {
  const fim = fimIso ? new Date(fimIso) : new Date();
  const minutos = Math.max(0, Math.round((fim.getTime() - new Date(inicioIso).getTime()) / 60000));
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

/** Iniciais do nome, ignorando o título: "Dr. Wellington Rubem" -> "WR". */
export function iniciais(nomeCompleto: string): string {
  const semTitulo = nomeCompleto.replace(/^(Dr\.|Dra\.|Enf\.|Enfª)\s+/u, '').trim();
  const partes = semTitulo.split(/\s+/u).filter(Boolean);

  return `${partes[0]?.charAt(0) ?? ''}${partes[1]?.charAt(0) ?? ''}`.toUpperCase();
}
