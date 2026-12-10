// ============================================================
// autenticacao.ts — login em modo demonstração
//
// Só a autenticação é mockada. Recursos, reservas e responsáveis
// continuam vindo do backend por `api/api.ts`. Quando o login real
// existir, basta trocar o corpo de `autenticar()`.
// ============================================================

import type { Responsavel } from '../tipos.js';

// Usuários de demonstração: a senha não é validada.
const USUARIOS_DEMO: readonly Responsavel[] = [
  {
    id: 'resp-001',
    nome: 'Mariana Costa',
    credenciais: '12345',
    setor: 'Centro Cirúrgico',
  },
  {
    id: 'resp-002',
    nome: 'Rafael Oliveira',
    credenciais: '67890',
    setor: 'UTI',
  },
  {
    id: 'resp-003',
    nome: 'Juliana Santos',
    credenciais: '54321',
    setor: 'Emergência',
  },
];

/**
 * Identifica o responsável pela matrícula/registro.
 * Devolve `Promise` para manter a mesma forma do futuro login real.
 */
export function autenticar(credenciais: string): Promise<Responsavel | null> {
  const procurado = credenciais.trim();
  const usuario = USUARIOS_DEMO.find((item) => item.credenciais === procurado);

  return Promise.resolve(usuario ? { ...usuario } : null);
}
