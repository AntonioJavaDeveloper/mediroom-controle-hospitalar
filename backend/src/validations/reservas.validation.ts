import type { CriarReserva } from '../interfaces/reservas.interface';
import { AppError } from '../utils/app-error';
import { validarId } from './recursos.validation';

export function validarCriacaoReserva(dados: CriarReserva): void {
    const { recurso_id, responsavel_id, procedimento } = dados;

    if (
        (recurso_id !== undefined && (!Number.isInteger(recurso_id) || Number(recurso_id) < 1)) ||
        (responsavel_id !== undefined && (!Number.isInteger(responsavel_id) || Number(responsavel_id) < 1))
    ) {
        throw new AppError(
            400,
            'Os campos recurso_id e responsavel_id pecisam ser valores numericos inteiros e maiores que zero',
        );
    }

    if (
        (recurso_id !== undefined && recurso_id.toString().trim().length < 1) ||
        (responsavel_id !== undefined && responsavel_id.toString().trim().length < 1) ||
        (procedimento !== undefined && procedimento.toString().trim().length < 1)
    ) {
        throw new AppError(400, 'O procedimento não pode estar vazio');
    }

    if (!recurso_id || !responsavel_id || !procedimento) {
        throw new AppError(
            400,
            'Os campos recurso_id, responsavel_id e procedimento são obrigatorios',
        );
    }

    if (
        typeof recurso_id !== 'number' ||
        typeof responsavel_id !== 'number' ||
        typeof procedimento !== 'string'
    ) {
        throw new AppError(400, 'Dados inválidos para criação da reserva');
    }

    validarId(recurso_id);
    validarId(responsavel_id);
}
