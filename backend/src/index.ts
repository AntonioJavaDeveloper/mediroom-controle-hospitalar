import 'dotenv/config';

import { poolPg } from '@/banco-de-dados/fonte-de-dados-pg';

import { criarApp } from '@/app';
import { iniciarAplicacao } from '@/bootstrap';

const porta = Number(process.env.PORT ?? 3000);

const app = criarApp(poolPg);

void iniciarAplicacao({
    bancoDeDados: poolPg,
    aplicacao: app,
    porta,
}).catch((erro: unknown) => {
    console.error('Falha ao iniciar a aplicação:', erro);

    process.exitCode = 1;
});
