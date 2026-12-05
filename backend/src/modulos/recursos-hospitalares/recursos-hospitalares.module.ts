import { Router } from 'express';

import type { DataSource } from 'typeorm';

// Entidades
import { TipoEntity } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/entidades/tipo.entity';

import { NomeRecursoEntity } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/entidades/nome-recurso.entity';

import { RecursoHospitalarEntity } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/entidades/recurso-hospitalar.entity';

// Repositórios concretos
import { TypeOrmTipos } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/repositorios/typeorm-tipos';

import { TypeOrmNomesRecursos } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/repositorios/typeorm-nomes-recursos';

import { TypeOrmRecursosHospitalares } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/repositorios/typeorm-recursos-hospitalares';

// Casos de uso: Tipo
import { CadastrarTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/cadastrar-tipo';

import { ConsultarTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/consultar-tipo';

import { ListarTipos } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/listar-tipos';

import { AtualizarTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/atualizar-tipo';

import { ExcluirTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/excluir-tipo';

// Casos de uso: NomeRecurso
import { CadastrarNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/cadastrar-nome-recurso';

import { ConsultarNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/consultar-nome-recurso';

import { ListarNomesRecursos } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/listar-nomes-recursos';

import { AtualizarNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/atualizar-nome-recurso';

import { ExcluirNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/excluir-nome-recurso';

import { ContarNomesRecursosPorTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/contar-nomes-recursos-por-tipo';

// Casos de uso: RecursoHospitalar
import { CadastrarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/cadastrar-recurso-hospitalar';

import { ConsultarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/consultar-recurso-hospitalar';

import { ConsultarRecursoHospitalarPorPatrimonio } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/consultar-recurso-hospitalar-por-patrimonio';

import { ListarRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/listar-recursos-hospitalares';

import { AtualizarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/atualizar-recurso-hospitalar';

import { ExcluirRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/excluir-recurso-hospitalar';

import { ContarRecursosHospitalaresPorNome } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/contar-recursos-hospitalares-por-nome';

// Controladores
import { TiposController } from '@/modulos/recursos-hospitalares/apresentacao/controladores/tipos.controller';

import { NomesRecursosController } from '@/modulos/recursos-hospitalares/apresentacao/controladores/nomes-recursos.controller';

import { RecursosHospitalaresController } from '@/modulos/recursos-hospitalares/apresentacao/controladores/recursos-hospitalares.controller';

// Manipuladores
import { TiposHandler } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/tipos.handler';

import { NomesRecursosHandler } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/nomes-recursos.handler';

import { RecursosHospitalaresHandler } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/recursos-hospitalares.handler';

// Rotas
import { criarRotasTipos } from '@/modulos/recursos-hospitalares/apresentacao/rotas/tipos.routes';

import { criarRotasNomesRecursos } from '@/modulos/recursos-hospitalares/apresentacao/rotas/nomes-recursos.routes';

import { criarRotasRecursosHospitalares } from '@/modulos/recursos-hospitalares/apresentacao/rotas/recursos-hospitalares.routes';

export function criarRecursosHospitalaresModule(dataSource: DataSource): Router {
    /*
     * 1. Infraestrutura
     *
     * Obtém os repositórios TypeORM e instancia
     * as implementações dos contratos do domínio.
     */

    const repositorioTipos = dataSource.getRepository(TipoEntity);

    const repositorioNomesRecursos = dataSource.getRepository(NomeRecursoEntity);

    const repositorioRecursosHospitalares = dataSource.getRepository(RecursoHospitalarEntity);

    const tipos = new TypeOrmTipos(repositorioTipos);

    const nomesRecursos = new TypeOrmNomesRecursos(repositorioNomesRecursos);

    const recursosHospitalares = new TypeOrmRecursosHospitalares(repositorioRecursosHospitalares);

    /*
     * 2. Casos de uso
     */

    // Tipo

    const cadastrarTipo = new CadastrarTipo(tipos);

    const consultarTipo = new ConsultarTipo(tipos);

    const listarTipos = new ListarTipos(tipos);

    const atualizarTipo = new AtualizarTipo(tipos);

    const excluirTipo = new ExcluirTipo(tipos, nomesRecursos);

    // NomeRecurso

    const cadastrarNomeRecurso = new CadastrarNomeRecurso(tipos, nomesRecursos);

    const consultarNomeRecurso = new ConsultarNomeRecurso(nomesRecursos);

    const listarNomesRecursos = new ListarNomesRecursos(nomesRecursos);

    const atualizarNomeRecurso = new AtualizarNomeRecurso(tipos, nomesRecursos);

    const excluirNomeRecurso = new ExcluirNomeRecurso(nomesRecursos, recursosHospitalares);

    const contarNomesRecursosPorTipo = new ContarNomesRecursosPorTipo(tipos, nomesRecursos);

    // RecursoHospitalar

    const cadastrarRecursoHospitalar = new CadastrarRecursoHospitalar(
        nomesRecursos,
        recursosHospitalares,
    );

    const consultarRecursoHospitalar = new ConsultarRecursoHospitalar(recursosHospitalares);

    const consultarRecursoHospitalarPorPatrimonio = new ConsultarRecursoHospitalarPorPatrimonio(
        recursosHospitalares,
    );

    const listarRecursosHospitalares = new ListarRecursosHospitalares(recursosHospitalares);

    const atualizarRecursoHospitalar = new AtualizarRecursoHospitalar(
        nomesRecursos,
        recursosHospitalares,
    );

    const excluirRecursoHospitalar = new ExcluirRecursoHospitalar(recursosHospitalares);

    const contarRecursosHospitalaresPorNome = new ContarRecursosHospitalaresPorNome(
        nomesRecursos,
        recursosHospitalares,
    );

    /*
     * 3. Controladores
     */

    const tiposController = new TiposController(
        cadastrarTipo,
        consultarTipo,
        listarTipos,
        atualizarTipo,
        excluirTipo,
    );

    const nomesRecursosController = new NomesRecursosController(
        cadastrarNomeRecurso,
        consultarNomeRecurso,
        listarNomesRecursos,
        atualizarNomeRecurso,
        excluirNomeRecurso,
        contarNomesRecursosPorTipo,
    );

    const recursosHospitalaresController = new RecursosHospitalaresController(
        cadastrarRecursoHospitalar,
        consultarRecursoHospitalar,
        consultarRecursoHospitalarPorPatrimonio,
        listarRecursosHospitalares,
        atualizarRecursoHospitalar,
        excluirRecursoHospitalar,
        contarRecursosHospitalaresPorNome,
    );

    /*
     * 4. Manipuladores HTTP
     */

    const tiposHandler = new TiposHandler(tiposController);

    const nomesRecursosHandler = new NomesRecursosHandler(nomesRecursosController);

    const recursosHospitalaresHandler = new RecursosHospitalaresHandler(
        recursosHospitalaresController,
    );

    /*
     * 5. Rotas
     */

    const router = Router();

    router.use('/tipos', criarRotasTipos(tiposHandler));

    router.use('/nomes-recursos', criarRotasNomesRecursos(nomesRecursosHandler));

    router.use(
        '/recursos-hospitalares',
        criarRotasRecursosHospitalares(recursosHospitalaresHandler),
    );

    return router;
}
