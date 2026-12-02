import express from 'express';
import pool from './database/data-source.pg';

const app = express();

app.use(express.json());

interface Recursos_Hospitalares {
    id: number;
    nome: string;
    patrimonio: string;
    disponivel: boolean;
}

app.get('/', (_req, res) => {
    res.status(200).json({
        message: 'MediRoom API funcionando!',
        status: 'OK',
    });
});


//Endpoints para tabela recursos_hospitalares

app.get('/api/recursos', async (req, res): Promise<void> => {
    const resposta = await pool.query<Recursos_Hospitalares>('SELECT * FROM recursos_hospitalares');

    res.status(200).json(resposta.rows);
});

app.post('/api/recursos/criar', async (req, res): Promise<void> => {
    try {
        const { nome, patrimonio, disponivel } = req.body as Omit<Recursos_Hospitalares, 'id'>;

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
            [patrimonio]
        );

        const patrimonioEncontrado = buscaPatrimonio.rows[0];

        if (patrimonioEncontrado) {
            res.status(400).json({
                message: `O patrimonio informado do recurso ${nome} já existe, por favor informe outro patrimonio`,
            });
            return;
        }

        const resposta = await pool.query(
            `INSERT INTO recursos_hospitalares (nome, patrimonio, disponivel) VALUES ($1, $2, $3) RETURNING *`,
            [nome, patrimonio, disponivel]
        );
        res.status(201).json(resposta.rows[0]);
    } catch (erro: unknown) {
        if (erro instanceof Error) {
            console.error(erro.message);
        } else {
            console.error('Erro desconhecido', erro);
        }

        res.status(500).json({
            message: 'Erro ao cadastrar recurso hospitalar',
        });
    }
});

//Endpoints para reservas

export { app };
