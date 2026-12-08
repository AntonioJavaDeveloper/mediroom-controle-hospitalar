import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import type { ResponsavelSaida } from '@/modulos/responsaveis/apresentacao/dtos/saida/responsavel-saida';

export class ResponsavelMapeador {
    static paraSaida(responsavel: Responsavel): ResponsavelSaida {
        const uuid = responsavel.obterUuid();

        if (uuid === null) {
            throw new Error('Não é possível representar um responsável sem UUID.');
        }

        return {
            uuid,
            nome: responsavel.obterNome(),
            credenciais: responsavel.obterCredenciais(),
            setor: responsavel.obterSetor(),
        };
    }
}
