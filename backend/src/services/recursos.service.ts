/* 	Implementa as regras de negócio, coordenam as validações, as consultas aos models e as entidades (objetos). */

import { RecursosModel } from '../models/recursos.model';
import { AppError } from '../utils/app-error';

import {
    validarId,
    validarCriacaoRecurso,
    validarAtualizacaoRecurso
} from '../validations/recursos.validation';

import type {
    CriarRecurso,
    AtualizarRecurso
} from '../interfaces/recursos.interface';

export const RecursosService = {

    async listar() {
        return await RecursosModel.listar();
    },

    async criar(dados: CriarRecurso) {
        validarCriacaoRecurso(dados);

        const patrimonioExistente =
            await RecursosModel.buscarPorPatrimonio(dados.patrimonio);

        if (patrimonioExistente) {
            throw new AppError(
                409,
                `O patrimônio ${dados.patrimonio} já está cadastrado`
            );
        }

        return await RecursosModel.criar(dados);
    },

    async atualizar(id: number, dados: AtualizarRecurso) {
        validarId(id);
        validarAtualizacaoRecurso(dados);

        const recurso = await RecursosModel.buscarPorId(id);

        if (!recurso) {
            throw new AppError(404, 'O recurso informado não existe');
        }

        if (dados.patrimonio !== undefined) {
            const patrimonioExistente =
                await RecursosModel.buscarPorPatrimonio(dados.patrimonio);

            if (patrimonioExistente && patrimonioExistente.id !== id) {
                throw new AppError(409, 'O patrimônio informado já está cadastrado');
            }
        }

        return await RecursosModel.atualizar(id, dados);
    },

    async excluir(id: number) {
        validarId(id);

        const recurso = await RecursosModel.buscarPorId(id);

        if (!recurso) {
            throw new AppError(404, 'O recurso informado não existe');
        }

        const excluido = await RecursosModel.excluir(id);

        if (!excluido) {
            throw new AppError(400, 'Não foi possível excluir o recurso');
        }
    }
};
