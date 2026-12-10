
import type { Responsavel } from '../tipos.js';

const CHAVE_SESSAO = 'mediroom.usuario';

export type SessaoUsuario = Pick<
  Responsavel,
  'id' | 'nome' | 'credenciais' | 'setor'
>;

/** Salva os dados de identificação do usuário, nunca a senha. */
export function salvarSessao(usuario: Responsavel): void {
  const sessao: SessaoUsuario = {
    id: usuario.id,
    nome: usuario.nome,
    credenciais: usuario.credenciais,
    setor: usuario.setor,
  };

  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
}

/** Recupera a identificação do usuário conectado. */
export function obterSessao(): SessaoUsuario | null {
  const dados = localStorage.getItem(CHAVE_SESSAO);

  if (!dados) {
    return null;
  }

  try {
    const usuario: unknown = JSON.parse(dados);

    if (
      typeof usuario === 'object' &&
      usuario !== null &&
      'id' in usuario &&
      'nome' in usuario &&
      'credenciais' in usuario &&
      'setor' in usuario &&
      typeof usuario.id === 'string' &&
      typeof usuario.nome === 'string' &&
      typeof usuario.credenciais === 'string' &&
      typeof usuario.setor === 'string'
    ) {
      return {
        id: usuario.id,
        nome: usuario.nome,
        credenciais: usuario.credenciais,
        setor: usuario.setor,
      };
    }

    return null;
  } catch {
    return null;
  }
}

/** Encerra a sessão local. */
export function encerrarSessao(): void {
  localStorage.removeItem(CHAVE_SESSAO);
}
