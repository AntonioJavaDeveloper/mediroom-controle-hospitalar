/** Busca um elemento e dá erro claro se ele não existir. */
export function pegar<T extends HTMLElement = HTMLElement>(seletor: string, raiz: ParentNode = document): T {
  const el = raiz.querySelector<T>(seletor);
  if (!el) throw new Error(`Elemento não encontrado: ${seletor}`);
  return el;
}

