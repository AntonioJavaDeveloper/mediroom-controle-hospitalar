import { Router } from 'express';

import { RecursosHospitalaresManipulador } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/recursos-hospitalares-manipulador';

export class RecursosHospitalaresRotas {
    static criar(manipulador: RecursosHospitalaresManipulador): Router {
        const rotas = Router();

        rotas.post('/', manipulador.cadastrar);

        rotas.get('/', manipulador.listar);

        rotas.get('/patrimonio/:patrimonio', manipulador.consultarPorPatrimonio);

        rotas.get('/:uuid', manipulador.consultar);

        rotas.patch('/:uuid/disponibilidade', manipulador.alterarDisponibilidade);

        rotas.patch('/:uuid', manipulador.atualizar);

        rotas.delete('/:uuid', manipulador.excluir);

        return rotas;
    }
}
