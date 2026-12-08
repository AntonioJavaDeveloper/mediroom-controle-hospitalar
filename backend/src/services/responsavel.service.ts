/* 	Implementa as regras de negócio, coordenam as validações, as consultas aos models e as entidades (objetos) */

import { ResponsavelModel } from '../models/responsavel.model';
import { validarCriacaoResponsavel } from '../validations/responsavel.validation';
import type { CriarResponsavel } from '../interfaces/responsavel.interface';
import { AppError } from '../utils/app-error';

export const ResponsavelService = {

    async listar() {
        return await ResponsavelModel.listar();
    },

    async criar(dados: CriarResponsavel) {
        validarCriacaoResponsavel(dados);

        const credencialExistente =
            await ResponsavelModel.buscarPorCredenciais(dados.credenciais);

        if (credencialExistente) {
            throw new AppError(
                409,
                'A credencial informada já está cadastrada no sistema'
            );
        }

        return await ResponsavelModel.criar(dados);
    }
};
