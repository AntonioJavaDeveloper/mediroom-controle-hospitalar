import cors from 'cors';
import express from 'express';
import type { Pool } from 'pg';

import { TransacaoPostgres } from '@/compartilhado/infraestrutura/banco-de-dados/transacao-pg';
import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';
import { manipuladorDeErros } from '@/compartilhado/apresentacao/erros/manipulador-de-erros';

import { AtualizarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/atualizar-recurso-hospitalar';
import { CadastrarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/cadastrar-recurso-hospitalar';
import { ConsultarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/consultar-recurso-hospitalar';
import { ConsultarRecursoHospitalarPorPatrimonio } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/consultar-recurso-hospitalar-por-patrimonio';
import { ExcluirRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/excluir-recurso-hospitalar';
import { ListarRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/listar-recursos-hospitalares';
import { MarcarRecursoComoDisponivel } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/marcar-recurso-como-disponivel';
import { MarcarRecursoComoIndisponivel } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/marcar-recurso-como-indisponivel';

import { RecursosHospitalaresPostgres } from '@/modulos/recursos-hospitalares/infraestrutura/repositorios/recursos-hospitalares-postgres';
import { TransacoesRecursosHospitalaresPostgres } from '@/modulos/recursos-hospitalares/infraestrutura/transacoes/transacoes-recursos-hospitalares-postgres';
import { RecursosHospitalaresControlador } from '@/modulos/recursos-hospitalares/apresentacao/controladores/recursos-hospitalares-controlador';
import { RecursosHospitalaresManipulador } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/recursos-hospitalares-manipulador';
import { RecursosHospitalaresRotas } from '@/modulos/recursos-hospitalares/apresentacao/rotas/recursos-hospitalares-rotas';

import { AtualizarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/atualizar-responsavel';
import { CadastrarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/cadastrar-responsavel';
import { ConsultarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/consultar-responsavel';
import { ConsultarResponsavelPorCredenciais } from '@/modulos/responsaveis/aplicacao/casos-de-uso/consultar-responsavel-por-credenciais';
import { ExcluirResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/excluir-responsavel';
import { ListarResponsaveis } from '@/modulos/responsaveis/aplicacao/casos-de-uso/listar-responsaveis';

import { ResponsaveisPostgres } from '@/modulos/responsaveis/infraestrutura/repositorios/responsaveis-postgres';
import { TransacoesResponsaveisPostgres } from '@/modulos/responsaveis/infraestrutura/transacoes/transacoes-responsaveis-postgres';
import { ResponsaveisControlador } from '@/modulos/responsaveis/apresentacao/controladores/responsaveis-controlador';
import { ResponsaveisManipulador } from '@/modulos/responsaveis/apresentacao/manipuladores/responsaveis-manipulador';
import { ResponsaveisRotas } from '@/modulos/responsaveis/apresentacao/rotas/responsaveis-rotas';

import { CadastrarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/cadastrar-reserva';
import { ConsultarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/consultar-reserva';
import { DesfazerDevolucaoReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/desfazer-devolucao-reserva';
import { ListarReservas } from '@/modulos/reservas/aplicacao/casos-de-uso/listar-reservas';
import { RegistrarDevolucaoReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/registrar-devolucao-reserva';

import { ReservasConsultaPostgres } from '@/modulos/reservas/infraestrutura/consultas/reservas-consulta-postgres';
import { TransacoesReservasPostgres } from '@/modulos/reservas/infraestrutura/transacoes/transacoes-reservas-postgres';
import { ReservasControlador } from '@/modulos/reservas/apresentacao/controladores/reservas-controlador';
import { ReservasManipulador } from '@/modulos/reservas/apresentacao/manipuladores/reservas-manipulador';
import { ReservasRotas } from '@/modulos/reservas/apresentacao/rotas/reservas-rotas';

export function criarApp(pool: Pool) {
    const app = express();

    // O front é servido por outro host/porta (Ex.: Live Server em 127.0.0.1:5500).
    const origensPermitidas = new Set(
        [
            'http://127.0.0.1:5500',
            'http://localhost:5500',
            ...(process.env.FRONTEND_ORIGIN ?? '').split(','),
        ]
            .map((origem) => origem.trim())
            .filter((origem) => origem !== ''),
    );

    app.use(
        cors({
            origin: (origem, callback) => {
                const permitida = origem === undefined || origensPermitidas.has(origem);

                callback(null, permitida);
            },
        }),
    );

    app.use(express.json());

    const transacaoPostgres = new TransacaoPostgres(pool);

    // Desespero do Módulo: recursos hospitalares
    const recursosRepositorio = new RecursosHospitalaresPostgres(pool);
    const transacoesRecursos = new TransacoesRecursosHospitalaresPostgres(transacaoPostgres);

    const recursosControlador = new RecursosHospitalaresControlador(
        new CadastrarRecursoHospitalar(recursosRepositorio),
        new AtualizarRecursoHospitalar(transacoesRecursos),
        new ConsultarRecursoHospitalar(recursosRepositorio),
        new ConsultarRecursoHospitalarPorPatrimonio(recursosRepositorio),
        new ExcluirRecursoHospitalar(recursosRepositorio),
        new ListarRecursosHospitalares(recursosRepositorio),
        new MarcarRecursoComoDisponivel(transacoesRecursos),
        new MarcarRecursoComoIndisponivel(transacoesRecursos),
    );

    const recursosManipulador = new RecursosHospitalaresManipulador(recursosControlador);

    // Módulo dos: responsáveis
    const responsaveisRepositorio = new ResponsaveisPostgres(pool);
    const transacoesResponsaveis = new TransacoesResponsaveisPostgres(transacaoPostgres);

    const responsaveisControlador = new ResponsaveisControlador(
        new CadastrarResponsavel(responsaveisRepositorio),
        new AtualizarResponsavel(transacoesResponsaveis),
        new ConsultarResponsavel(responsaveisRepositorio),
        new ConsultarResponsavelPorCredenciais(responsaveisRepositorio),
        new ListarResponsaveis(responsaveisRepositorio),
        new ExcluirResponsavel(responsaveisRepositorio),
    );

    const responsaveisManipulador = new ResponsaveisManipulador(responsaveisControlador);

    // Módulo: reservas(não esta 100% a parada do unit work)
    const transacoesReservas = new TransacoesReservasPostgres(transacaoPostgres);
    const reservasConsultas = new ReservasConsultaPostgres(pool);

    const reservasControlador = new ReservasControlador(
        new CadastrarReserva(transacoesReservas),
        new ConsultarReserva(reservasConsultas),
        new ListarReservas(reservasConsultas),
        new RegistrarDevolucaoReserva(transacoesReservas),
        new DesfazerDevolucaoReserva(transacoesReservas),
    );

    const reservasManipulador = new ReservasManipulador(reservasControlador);

    // Registro das rotas 100% - id não esta aparecendo(ou não deveria - consulta por uuid)
    app.get('/', (_requisicao, resposta) => {
        resposta.status(200).json({
            mensagem: 'API MediRoom funcionando!',
        });
    });

    app.use('/recursos-hospitalares', RecursosHospitalaresRotas.criar(recursosManipulador));

    app.use('/responsaveis', ResponsaveisRotas.criar(responsaveisManipulador));

    app.use('/reservas', ReservasRotas.criar(reservasManipulador));

    // Rota não encontrada
    app.use((_requisicao, _resposta, proximo) => {
        proximo(new ErroHttp(404, 'A rota solicitada não foi encontrada.'));
    });

    // Tratamento global de erros
    app.use(manipuladorDeErros);

    return app;
}
