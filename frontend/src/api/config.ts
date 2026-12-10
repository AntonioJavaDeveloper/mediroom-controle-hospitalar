declare global {
  interface Window {
    MEDIROOM_CONFIG?: {
      apiUrl?: string;
    };
  }
}

const API_URL_PADRAO = 'http://localhost:3001';

// O frontend é compilado sem bundler; config.js é gerado no build.
export const API_URL =
  typeof window === 'undefined'
    ? API_URL_PADRAO
    : window.MEDIROOM_CONFIG?.apiUrl ?? API_URL_PADRAO;

export const USUARIO_ATUAL = {
  nome: 'Ana Ribeiro',
  registro: 'COREN-SP 123.456',
};                                              // até o login existir