import { ErroDeDominio } from '@/modulos/responsaveis/dominio/erros/erro-de-dominio';

export class ResponsavelNaoEncontrado extends ErroDeDominio {
    constructor(uuid: string) {
        super(`Responsável com UUID "${uuid}" não foi encontrado.`);
    }
}
