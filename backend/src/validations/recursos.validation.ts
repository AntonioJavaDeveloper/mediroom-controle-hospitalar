
import { AppError } from '../utils/app-error';
import type { CriarRecurso, AtualizarRecurso } from '../interfaces/recursos.interface';

export function validarId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, 'O ID precisa ser um número inteiro maior que zero');
    }
}

export function validarCriacaoRecurso(dados: CriarRecurso): void {


     if (!dados.nome || !dados.patrimonio || dados.disponivel === undefined) {
             throw new AppError(400, 'Os campos nome, patrimonio e disponivel são obrigatórios');
            
        }

    if ((dados.nome !== undefined && dados.nome.trim().length < 1) ||
            (dados.patrimonio !== undefined && dados.patrimonio.trim().length < 1)){
        throw new AppError(400, 'Os campos informados não podem estar vazios');
    }

    if (
        typeof dados.nome !== 'string' ||
        typeof dados.patrimonio !== 'string' ||
        typeof dados.disponivel !== 'boolean'
    ) {
        throw new AppError(400, 'Dados inválidos para cadastro');
    }
}



export function validarAtualizacaoRecurso(dados: AtualizarRecurso): void {
    if (
        dados.nome === undefined &&
        dados.patrimonio === undefined &&
        dados.disponivel === undefined
    ) {
        throw new AppError(400, 'Informe ao menos um campo para atualização');
    }

    if (dados.nome !== undefined) {
        if (typeof dados.nome !== 'string' || !dados.nome.trim()) {
            throw new AppError(400, 'O nome não pode estar vazio e precisa ser uma string');
        }
    }

    if (dados.patrimonio !== undefined) {
        if (typeof dados.patrimonio !== 'string' || !dados.patrimonio.trim()) {
            throw new AppError(400, 'O patrimônio não pode estar vazio e precisa ser uma string');
        }
    }

    if (
        dados.disponivel !== undefined &&
        typeof dados.disponivel !== 'boolean'
    ) {
        throw new AppError(400, 'Disponível precisa ser true ou false');
    }
    
}
