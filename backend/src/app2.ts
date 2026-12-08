import express from 'express';
import pool from './banco-de-dados/data-source.pg';
import { MovimentacaoReserva, RecursoHospitalar } from './classes';

const app = express();

app.use(express.json());

interface Recursos_Hospitalares {
    id: number;
    nome: string;
    patrimonio: string;
    disponivel: boolean;
}

interface Responsavel {
    id: number;
    nome: string;
    credenciais: string;
    setor: string;
}

interface Reservas {
    id: number;
    recurso_id: number;
    responsavel_id: number;
    procedimento: string;
    data_retirada: Date;
    data_devolucao: Date | null;
}

app.get('/', (_req, res) => {
    res.status(200).json({
        mensagem: 'API MediRoom funcionando!',
    });
});

//Endpoints para tabela recursos_hospitalares

//Endpoint para listar os campos da tabela recursos_hospitalares

app.get('/api/recursos', async (req, res): Promise<void> => {
    const resposta = await pool.query<Recursos_Hospitalares[]>(
        'SELECT * FROM recursos_hospitalares ORDER BY (id) ASC',
    );

    res.status(200).json(resposta.rows);
});

//Endepoint para criar um novo recurso

app.post('/api/recursos/criar', async (req, res): Promise<void> => {
    try {
        const { nome, patrimonio, disponivel } = req.body as Omit<Recursos_Hospitalares, 'id'>;

        if (
            (nome !== undefined && nome.trim().length < 1) ||
            (patrimonio !== undefined && patrimonio.trim().length < 1)
        ) {
            res.status(400).json({ message: 'Os campos informados não podem estar vazios' });
            return;
        }

        if (!nome || !patrimonio || disponivel === undefined) {
            res.status(400).json({
                message: 'Os campos nome, patrimonio e disponivel são obrigatórios',
            });
            return;
        }

        if (disponivel !== true && disponivel !== false) {
            res.status(400).json({
                message: 'Disponível precisa ser uma variavel boleana true ou false',
            });
            return;
        }

        if (
            typeof nome !== 'string' ||
            typeof patrimonio !== 'string' ||
            typeof disponivel !== 'boolean'
        ) {
            res.status(400).json({
                message: 'Dados inválidos para cadastro',
            });
            return;
        }

        const buscaPatrimonio = await pool.query<Recursos_Hospitalares>(
            'SELECT * FROM recursos_hospitalares WHERE patrimonio = $1',
            [patrimonio],
        );

        const patrimonioEncontrado = buscaPatrimonio.rows[0];

        if (patrimonioEncontrado) {
            res.status(400).json({
                message: `O patrimonio informado do recurso ${nome} já existe, por favor informe outro patrimonio`,
            });
            return;
        }

        const resposta = await pool.query<Recursos_Hospitalares>(
            `INSERT INTO recursos_hospitalares (nome, patrimonio, disponivel) VALUES ($1, $2, $3) RETURNING *`,
            [nome, patrimonio, disponivel],
        );
        res.status(201).json(resposta.rows[0]);
        return;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error({ Erro: 'Erro desconhecido', error });
        }

        res.status(500).json({
            Erro: 'Erro ao cadastrar recurso hospitalar',
        });
    }
});

// endpoint para atualizar campos do recurso

app.patch('/api/recursos/atualizar/:id', async (req, res): Promise<void> => {
    try {
        const { nome, patrimonio, disponivel } = req.body as Partial<Recursos_Hospitalares>;

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                message:
                    'O valor do campo id do recurso passado na rota precisa ser um número inteiro maior que zero',
            });
            return;
        }

        if (
            (nome !== undefined && nome.trim().length < 1) ||
            (patrimonio !== undefined && patrimonio.trim().length < 1)
        ) {
            res.status(400).json({ message: 'Os campos informados não podem estar vazios' });
            return;
        }

        const buscaId = await pool.query('SELECT * FROM recursos_hospitalares WHERE id = $1', [id]);

        if (!buscaId.rows[0]) {
            res.status(400).json({ message: 'O recurso de id informado não existe' });
            return;
        }

        if (!nome && !patrimonio && disponivel === undefined) {
            res.status(400).json({
                message: 'É necessário informar ao menos um campo a ser atualizado',
            });
            return;
        }

        if (disponivel && disponivel !== true && disponivel !== false) {
            res.status(400).json({
                message: 'Disponível precisa ser uma variavel boleana true ou false',
            });
            return;
        }

        if (
            (nome && typeof nome !== 'string') ||
            (patrimonio && typeof patrimonio !== 'string') ||
            (disponivel && typeof disponivel !== 'boolean')
        ) {
            res.status(400).json({
                message: 'Dados inválidos para atualizar o cadastro',
            });
            return;
        }

        if (patrimonio) {
            const buscaPatrimonio = await pool.query<Recursos_Hospitalares>(
                'SELECT * FROM recursos_hospitalares WHERE patrimonio = $1',
                [patrimonio],
            );

            const patrimonioEncontrado = buscaPatrimonio.rows[0];

            if (patrimonioEncontrado) {
                res.status(400).json({
                    message: `O patrimonio informado do recurso ${nome} já existe, por favor informe outro patrimonio`,
                });
                return;
            }
        }

        //COALESCE retorna o primeiro elemento não nulo

        const resposta = await pool.query<Partial<Recursos_Hospitalares>>(
            `UPDATE recursos_hospitalares SET 
           nome =  COALESCE ($1, nome), 
            patrimonio = COALESCE ($2, patrimonio),
            disponivel = COALESCE ($3, disponivel)
            WHERE id = $4 RETURNING *`,
            [nome ?? null, patrimonio ?? null, disponivel ?? null, id],
        );

        res.status(200).json(resposta.rows[0]);
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error({ Erro: 'Erro desconhecido', error });
        }

        res.status(500).json({
            Erro: 'Erro ao cadastrar recurso hospitalar',
        });
    }
});

// Endpoint para excluir recursos

app.delete('/api/recursos/excluir/:id', async (req, res): Promise<void> => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                message:
                    'O valor do campo id do recurso passado na rota precisa ser um número inteiro maior que zero',
            });
            return;
        }

        const buscaId = await pool.query('SELECT * FROM recursos_hospitalares WHERE id = $1', [id]);

        if (!buscaId.rows[0]) {
            res.status(400).json({ message: 'O recurso de id informado não existe' });
            return;
        }

        const resposta = await pool.query(
            'DELETE FROM recursos_hospitalares WHERE id=$1 RETURNING *',
            [id],
        );

        if (resposta.rowCount === 0) {
            res.status(400).json({ message: `falha ao excluir o recurso de id ${id}desejado` });
            return;
        }

        res.status(204).json();
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error({ Erro: 'Erro desconhecido', error });
        }

        res.status(500).json({
            Erro: 'Erro ao excluir recurso hospitalar',
        });
    }
});

//Endpoints para responsavel

// Endpoint para listar os campos da tabela responsavel

app.get('/api/responsavel/listar', async (req, res): Promise<void> => {
    const resposta = await pool.query<Responsavel[]>('SELECT * FROM responsavel');

    res.status(200).json(resposta.rows);
});

// Endpoint para cadastrar um novo responsável

app.post('/api/responsavel/criar', async (req, res): Promise<void> => {
    try {
        const { nome, credenciais, setor } = req.body as Omit<Responsavel, 'id'>;

        if (
            (nome !== undefined && nome.toString().trim().length < 1) ||
            (nome !== undefined && credenciais.toString().trim().length < 1) ||
            (setor !== undefined && setor.toString().trim().length < 1)
        ) {
            res.status(400).json({ message: 'Os campos informados não podem estar vazios' });
            return;
        }

        if (!nome || !credenciais || !setor) {
            res.status(400).json({
                message: 'Os campos nome, credenciais e setor são obrigatorios ',
            });
            return;
        }

        if (
            typeof nome !== 'string' ||
            typeof credenciais !== 'string' ||
            typeof setor !== 'string'
        ) {
            res.status(400).json({ message: 'Dados inválidos' });
        }

        const buscaCredenciais = await pool.query<Responsavel>(
            `SELECT * FROM responsavel WHERE credenciais = $1`,
            [credenciais],
        );

        const credencialEncontrada = buscaCredenciais.rows[0];

        if (credencialEncontrada) {
            res.status(400).json({
                message: `A credencial ${credenciais} já está cadastrada no sistema, por favor informe outra credencial a ser cadastrada`,
            });
            return;
        }

        const resposta = await pool.query<Responsavel>(
            `INSERT INTO responsavel (nome, credenciais, setor) VALUES ($1, $2, $3) RETURNING *`,
            [nome, credenciais, setor],
        );

        res.status(201).json(resposta.rows[0]);
        return;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error({ Erro: 'Erro desconhecido', error });
        }

        res.status(500).json({
            Erro: 'Erro ao cadastrar responsavel',
        });
    }
});

//Endpoints da tabela reservas

// Endpoint para listar reservas

app.get('/api/reservas/listar', async (req, res): Promise<void> => {
    const resposta = await pool.query<Reservas[]>(`SELECT * FROM reservas ORDER BY (id) ASC`);

    res.status(200).json(resposta.rows);
});

// Endpoint para criar reservas (check-out) (iremos atualizar a coluna disponivel da tabela Recursos_Hospitalares)

app.post('/api/reservas/checkout', async (req, res): Promise<void> => {
    const { recurso_id, responsavel_id, procedimento } = req.body as Omit<
        Reservas,
        'id' | 'data_retirada' | 'data_devolucao'
    >;

    const cliente = await pool.connect();

    try {
        if (
            (recurso_id !== undefined && recurso_id.toString().trim().length < 1) ||
            (responsavel_id !== undefined && responsavel_id.toString().trim().length < 1) ||
            (procedimento !== undefined && procedimento.toString().trim().length < 1)
        ) {
            res.status(400).json({ message: 'Os campos informados não podem estar vazios' });
            return;
        }

        if (
            (recurso_id && (!Number.isInteger(recurso_id) || Number(recurso_id) < 1)) ||
            (responsavel_id && (!Number.isInteger(responsavel_id) || Number(responsavel_id) < 1))
        ) {
            res.status(400).json({
                message:
                    'Os campos recurso_id e responsavel_id pecisam ser valores numericos inteiros e maiores que zero',
            });
            return;
        }

        if (!recurso_id || !responsavel_id || !procedimento) {
            res.status(400).json({
                message: 'Os campos recurso_id, responsavel_id e procedimento são obrigatorios',
            });

            return;
        }

        if (
            typeof recurso_id !== 'number' ||
            typeof responsavel_id !== 'number' ||
            typeof procedimento !== 'string'
        ) {
            res.status(400).json({ message: 'Dados inválidos' });
            return;
        }


        await cliente.query('BEGIN');

        const buscaResponsavel = await cliente.query<Responsavel>(
            `SELECT * FROM responsavel WHERE id = $1`,
            [Number(responsavel_id)],
        );

        const responsavelEncontrado = buscaResponsavel.rows[0];

        if (!responsavelEncontrado) {
             await cliente.query("ROLLBACK")
            res.status(404).json({ message: `O responsável informado não foi encontrado.` });

            return;
        }

        /*bloquear recurso usando o FOR UPDATE pra que não ocorra uma "corrida" pelo recurso entre multiplos usuarios */

        const buscaRecursoHospitalar = await cliente.query<Recursos_Hospitalares>(
            `SELECT * FROM recursos_hospitalares WHERE id = $1`,
            [Number(recurso_id)],
        );

        const recursoEncontrado = buscaRecursoHospitalar.rows[0];

        if (!recursoEncontrado) {
            await cliente.query('ROLLBACK');

            res.status(404).json({ message: `O recurso informado não foi encontrado.` });

            return;
        }

        const recurso = new RecursoHospitalar(
            recursoEncontrado.id,
            recursoEncontrado.nome,
            recursoEncontrado.patrimonio,
            recursoEncontrado.disponivel,
        );


         const reservaRecurso = await cliente.query<Reservas>("SELECT * FROM reservas WHERE recurso_id=$1 AND data_devolucao IS NULL", [recurso_id])
         

        const responsavelRecurso = await cliente.query<Responsavel>("SELECT * FROM responsavel WHERE id=$1", [reservaRecurso.rows[0]?.responsavel_id])


        if (recurso.verificarDisponibilidade() === false) {
            await cliente.query('ROLLBACK');


            res.status(409).json({
                mensagem: `O recurso infomado se encontra com o responsável abaixo:`,
                responsavel: responsavelRecurso.rows[0]
            });

            return;
        }
        //atualizar a disponibilidade em memoria e no banco de dados.

        recurso.reservar();

        await cliente.query(
            `UPDATE recursos_hospitalares
             SET disponivel = $1
             WHERE id = $2`,
            [recurso.verificarDisponibilidade(), recurso.id],
        );

        //inserir a movimentação

        const criarReserva = await cliente.query<Reservas>(
            `INSERT INTO Reservas (recurso_id, responsavel_id, procedimento, data_retirada) VALUES ($1, $2, $3, NOW()) RETURNING *`,
            [recurso_id, responsavel_id, procedimento],
        );

        if (!criarReserva.rows[0] || criarReserva.rowCount === 0) {
            res.status(400).json({ message: `Não foi possivel criar a reserva` });

            await cliente.query('ROLLBACK');
            return;
        }

        await cliente.query('COMMIT');

        const novaReserva = {
            id: criarReserva.rows[0].id,
            nome: recurso.nome,
            responsavel: responsavelEncontrado.nome,
            credenciais: responsavelEncontrado.credenciais,
            setor: responsavelEncontrado.setor,
            procedimento: criarReserva.rows[0].procedimento,
            dataRetirada: criarReserva.rows[0].data_retirada,
            dataDevolucao: criarReserva.rows[0].data_devolucao,
        };

        res.status(201).json({ message: `Reserva criada com sucesso`, reserva: novaReserva });
    } catch (error: unknown) {
        await cliente.query('ROLLBACK');
        if (error instanceof Error) {
            if (error.message === `O recurso informado não está disponível para retirada`) {
                res.status(409).json({ Erro: error.message });
                return;
            }
        } else {
            console.error({ Erro: 'Erro desconhecido', error });
        }

        res.status(500).json({
            Erro: 'Erro ao criar uma reserva o recurso hospitalar informado',
        });
    } finally {
        cliente.release();
    }
});

// Endpoint para atualizar reservas (devoluções) na tabela reservas (check-in) (iremos atualizar a coluna disponivel da tabela Recursos_Hospitalares)

app.patch('/api/reservas/:id/checkin', async (req, res) => {
    const reservaId = Number(req.params.id);

    const cliente = await pool.connect();

    try {
        if (!Number.isInteger(reservaId) || Number(reservaId) <= 0) {
            res.status(400).json({
                message:
                    'O campo reservaId precisa ser um valor numerico, inteiro e maior que zero',
            });
            return;
        }

        if (!reservaId) {
            res.status(400).json({
                message: 'Informe o campo reservaId',
            });

            return;
        }

        if (typeof reservaId !== 'number') {
            res.status(400).json({ message: 'Dados inválidos' });
            return;
        }

        await cliente.query('BEGIN');

        /*bloquear a reserva usando o FOR UPDATE pra que multiplos usuarios não aterem o registro ao mesmo tempo */

        const reservaBloqueada = await cliente.query<Reservas>(
            `SELECT * FROM reservas
             WHERE id = $1
             FOR UPDATE`,
            [reservaId],
        );

        if (reservaBloqueada.rows.length === 0) {
            await cliente.query('ROLLBACK');

            res.status(404).json({
                message: 'Reserva não encontrada',
            });
            return;
        }

        const dadosReserva = reservaBloqueada.rows[0];

        if (!dadosReserva) {
            res.status(404).json({
                message: 'Reserva não encontrada',
            });
            return;
        }

        if (dadosReserva.data_devolucao !== null) {
            await cliente.query('ROLLBACK');

            res.status(409).json({
                message: 'A reserva informada já foi encerrada',
            });

            return;
        }

        //Bloqueio do recurso

        const buscaRecurso = await cliente.query<Recursos_Hospitalares>(
            `SELECT * FROM recursos_hospitalares
             WHERE id = $1
             FOR UPDATE`,
            [dadosReserva.recurso_id],
        );

        if (buscaRecurso.rowCount === 0) {
            await cliente.query('ROLLBACK');
            res.status(404).json({ message: 'Não foi encontrado o recurso vinculado a reserva' });
            return;
        }

        const dadosRecurso = buscaRecurso.rows[0];

        if (!dadosRecurso) {
            await cliente.query('ROLLBACK');

            res.status(404).json({ message: `O recurso informado não foi encontrado.` });

            return;
        }

        //instanciando as classe RecursoHospitalar, MovimentacãoReserva e chamndo seus seus métodos

        const novoRecurso = new RecursoHospitalar(
            dadosRecurso.id,
            dadosRecurso.nome,
            dadosRecurso.patrimonio,
            dadosRecurso.disponivel,
        );

        if (!dadosReserva) {
            await cliente.query('ROLLBACK');

            res.status(404).json({ message: `O recurso informado não foi encontrado.` });

            return;
        }

        const novaMovimentacao = new MovimentacaoReserva(
            dadosReserva.id,
            dadosReserva.recurso_id,
            dadosReserva.responsavel_id,
            dadosReserva.procedimento,
            dadosReserva.data_retirada,
            dadosReserva.data_devolucao,
        );

        novaMovimentacao.devolverRecurso();
        novoRecurso.liberarReserva();

        //atualização do campo data_devolucao na tabela reservas e no campo disponibilidade para o recurso vinculado na tabela recursos_hospitalares

        await cliente.query(`UPDATE reservas SET data_devolucao=$1 WHERE id=$2`, [
            novaMovimentacao.verificarDataDevolucao(),
            novaMovimentacao.id,
        ]);

        await cliente.query(`UPDATE recursos_hospitalares SET disponivel=$1 WHERE id=$2`, [
            novoRecurso.verificarDisponibilidade(),
            novoRecurso.id,
        ]);

        const buscaResponsavel = await cliente.query<Responsavel>(
            'SELECT * FROM responsavel WHERE id=$1',
            [dadosReserva.responsavel_id],
        );

        if (!buscaResponsavel.rows[0]) {
            await cliente.query('ROLLBACK');
            res.status(404).json({
                message: 'Não foi encontrado o responsável da reserva informada',
            });
            return;
        }

        await cliente.query('COMMIT');

        res.status(200).json({
            message: 'Devolução realizada com sucesso',
            reserva: {
                id: novaMovimentacao.id,
                responsavelId: buscaResponsavel.rows[0].id,
                responsavel: buscaResponsavel.rows[0].nome,
                credenciais: buscaResponsavel.rows[0].credenciais,
                setor: buscaResponsavel.rows[0].setor,
                dataDevolucao: novaMovimentacao.verificarDataDevolucao(),
            },
        });
    } catch (error: unknown) {
        await cliente.query('ROLLBACK');
        if (error instanceof Error) {
            if (error.message === `O recurso informado já foi devolvido anteriormente`) {
                res.status(409).json({ Erro: error.message });
                return;
            } else if (error.message === `O recurso informado já está disponível para retirada`) {
                res.status(409).json({ Erro: error.message });
                return;
            }
        } else {
            console.error({ Erro: 'Erro desconhecido', error });
        }

        res.status(500).json({
            Erro: 'Erro ao devolver o recurso hospitalar informado',
        });
    } finally {
        cliente.release();
    }
});

export { app };
