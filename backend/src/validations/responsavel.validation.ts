
import type { CriarResponsavel } from '../interfaces/responsavel.interface';
import { AppError } from '../utils/app-error';

export function validarCriacaoResponsavel(
    dados: CriarResponsavel
): void {

    const { nome, credenciais, setor } = dados;


     if (!nome || !credenciais || !setor) {
             throw new AppError(400, 'Os campos nome, credenciais e setor são obrigatorios');
        }


    if ((nome !== undefined && nome.toString().trim().length < 1) ||
        (nome !== undefined && credenciais.toString().trim().length < 1) ||
        (setor !== undefined && setor.toString().trim().length < 1)) {
        throw new AppError(400, 'Os campos informados não podem estar vazios');
    }

    
     if (
        typeof nome !== 'string' ||
        typeof credenciais !== 'string' ||
        typeof setor !== 'string'
    ) {
        throw new AppError(400, 'Dados inválidos para cadastro');
    }
}
