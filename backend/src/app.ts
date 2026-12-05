import express from 'express';
import pool from './banco-de-dados/data-source.pg';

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

app.get('/', (_req, res) => {
    res.status(200).json({
        mensagem: 'API MediRoom funcionando!',
    });
});

//Endpoints para tabela recursos_hospitalares

//Endpoint para listar os campos a tabela recursos_hospitalares

app.get('/api/recursos', async (req, res): Promise<void> => {
    const resposta = await pool.query<Recursos_Hospitalares>(
        'SELECT * FROM recursos_hospitalares ORDER BY id ASC',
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
            (patrimonio !== undefined && patrimonio.trim())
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

        res.status(203).json(resposta.rows[0]);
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

// Endpoint para listar os campos da tabela responavel

app.get('/api/responsavel/listar', async (req, res): Promise<void> => {
    const resposta = await pool.query<Responsavel[]>('SELECT * FROM responsavel');

    res.status(200).json(resposta.rows);
});

// Enedpoint para cadastrar um novo responsável

app.post('/api/responsavel/criar', async (req, res): Promise<void> => {
    try {
        const { nome, credenciais, setor } = req.body as Omit<Responsavel, 'id'>;

        if (
            (nome !== undefined && nome.trim().length < 1) ||
            (nome !== undefined && credenciais.trim().length < 1) ||
            (setor !== undefined && setor.trim().length < 1)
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

export { app };
