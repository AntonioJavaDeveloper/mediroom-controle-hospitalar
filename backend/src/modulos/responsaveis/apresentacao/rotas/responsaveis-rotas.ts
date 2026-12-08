import { Router } from 'express';

import { ResponsaveisManipulador } from '@/modulos/responsaveis/apresentacao/manipuladores/responsaveis-manipulador';

export class ResponsaveisRotas {
    static criar(manipulador: ResponsaveisManipulador): Router {
        const rotas = Router();

        rotas.post('/', manipulador.cadastrar);

        rotas.get('/', manipulador.listar);

        rotas.get('/credenciais', manipulador.consultarPorCredenciais);

        rotas.get('/:uuid', manipulador.consultar);

        rotas.patch('/:uuid', manipulador.atualizar);

        rotas.delete('/:uuid', manipulador.excluir);

        return rotas;
    }
}
