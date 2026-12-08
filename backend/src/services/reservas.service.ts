/* 	Implementa as regras de negócio, coordenam as validações, as consultas aos models e as entidades (objetos) */

import pool from '../banco-de-dados/data-source.pg';
import { ReservasModel } from '../models/reservas.models';
import { ResponsavelModel } from '../models/responsavel.model';

import { RecursoHospitalar } from '../objetos/recurso-hospitalar.objeto';
import { MovimentacaoReserva } from '../objetos/movimentacao-reserva.objeto';

import type { CriarReserva } from '../interfaces/reservas.interface';
import { validarId } from '../validations/recursos.validation';
import { validarCriacaoReserva } from '../validations/reservas.validation';
import { AppError } from '../utils/app-error';

export const ReservasService = {

    async listar() {
        return await ReservasModel.listar();
    },

    async checkout(dados: CriarReserva) {
        validarCriacaoReserva(dados);

        const responsavel = await ResponsavelModel.buscarPorId(
            dados.responsavel_id
        );

        if (!responsavel) {
            throw new AppError(404, 'O responsável informado não foi encontrado');
        }

        const cliente = await pool.connect();

        try {
            await cliente.query('BEGIN');

            // Bloqueia o recurso até o fim da transação.
            const recursoEncontrado =
                await ReservasModel.buscarRecursoBloqueado(
                    cliente,
                    dados.recurso_id
                );

            if (!recursoEncontrado) {
                throw new AppError(404, 'O recurso informado não foi encontrado');
            }

            const recurso = new RecursoHospitalar(
                recursoEncontrado.id,
                recursoEncontrado.nome,
                recursoEncontrado.patrimonio,
                recursoEncontrado.disponivel
            );

            if (!recurso.verificarDisponibilidade()) {
                const reservaAtiva =
                    await ReservasModel.buscarAtivasPorRecurso(
                        cliente,
                        dados.recurso_id
                    );

                const responsavelAtual = reservaAtiva
                    ? await ReservasModel.buscarResponsavel(
                        cliente,
                        reservaAtiva.responsavel_id
                    )
                    : undefined;

                throw new AppError(
                    409,
                    'O recurso informado não está disponível para retirada',
                    { responsavel: responsavelAtual }
                );
            }

            recurso.reservar();

            await ReservasModel.atualizarDisponibilidade(
                cliente,
                recurso.id,
                recurso.verificarDisponibilidade()
            );

            const novaReserva = await ReservasModel.criar(cliente, dados);

            if (!novaReserva) {
                throw new AppError(400, 'Não foi possível criar a reserva');
            }

            await cliente.query('COMMIT');

            return {
                message: 'Reserva criada com sucesso',
                reserva: {
                    id: novaReserva.id,
                    nome: recurso.nome,
                    responsavel: responsavel.nome,
                    credenciais: responsavel.credenciais,
                    setor: responsavel.setor,
                    procedimento: novaReserva.procedimento,
                    dataRetirada: novaReserva.data_retirada,
                    dataDevolucao: novaReserva.data_devolucao
                }
            };

        } catch (error) {
            await cliente.query('ROLLBACK');
            throw error;

        } finally {
            cliente.release();
        }
    },

    async checkin(id: number) {
        validarId(id);

        const cliente = await pool.connect();

        try {
            await cliente.query('BEGIN');

            const reserva =
                await ReservasModel.buscarReservaBloqueada(cliente, id);

            if (!reserva) {
                throw new AppError(404, 'Reserva não encontrada');
            }

            if (reserva.data_devolucao !== null) {
                throw new AppError(409, 'A reserva informada já foi encerrada');
            }

            const recursoEncontrado =
                await ReservasModel.buscarRecursoBloqueado(
                    cliente,
                    reserva.recurso_id
                );

            if (!recursoEncontrado) {
                throw new AppError(
                    404,
                    'Não foi encontrado o recurso vinculado à reserva'
                );
            }

            const responsavel =
                await ResponsavelModel.buscarPorId(reserva.responsavel_id);

            if (!responsavel) {
                throw new AppError(
                    404,
                    'Não foi encontrado o responsável da reserva informada'
                );
            }

            const recurso = new RecursoHospitalar(
                recursoEncontrado.id,
                recursoEncontrado.nome,
                recursoEncontrado.patrimonio,
                recursoEncontrado.disponivel
            );

            const movimentacao = new MovimentacaoReserva(
                reserva.id,
                reserva.recurso_id,
                reserva.responsavel_id,
                reserva.procedimento,
                reserva.data_retirada,
                reserva.data_devolucao
            );

            movimentacao.devolverRecurso();
            recurso.liberarReserva();

            const dataDevolucao =
                movimentacao.verificarDataDevolucao();

            await ReservasModel.atualizarDevolucao(
                cliente,
                movimentacao.id,
                dataDevolucao
            );

            await ReservasModel.atualizarDisponibilidade(
                cliente,
                recurso.id,
                recurso.verificarDisponibilidade()
            );

            await cliente.query('COMMIT');

            return {
                message: 'Devolução realizada com sucesso',
                reserva: {
                    id: movimentacao.id,
                    responsavelId: responsavel.id,
                    responsavel: responsavel.nome,
                    credenciais: responsavel.credenciais,
                    setor: responsavel.setor,
                    dataDevolucao
                }
            };

        } catch (error) {
            await cliente.query('ROLLBACK');
            throw error;

        } finally {
            cliente.release();
        }
    }
};
