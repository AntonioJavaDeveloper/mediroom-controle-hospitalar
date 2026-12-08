import type * as BootstrapTipos from 'bootstrap';

// Avisa o TypeScript que o Bootstrap carregado pelo <script> do HTML
// cria a variável global `bootstrap` (bootstrap.Offcanvas, bootstrap.Toast...).
declare global {
    const bootstrap: typeof BootstrapTipos;
}
export {};
