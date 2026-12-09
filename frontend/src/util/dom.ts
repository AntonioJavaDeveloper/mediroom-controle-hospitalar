/** Busca um elemento e dá erro claro se ele não existir. */
export function pegar<T extends HTMLElement = HTMLElement>(seletor: string, raiz: ParentNode = document): T {
  const el = raiz.querySelector<T>(seletor);
  if (!el) throw new Error(`Elemento não encontrado: ${seletor}`);
  return el;
}

/**
 * Troca os caracteres que têm significado no HTML pelas versões seguras.
 *
 * Use SEMPRE que um texto vindo da API ou digitado pelo usuário for
 * colocado dentro de innerHTML. Sempre que possível, prefira textContent.
 */
export function escapar(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

