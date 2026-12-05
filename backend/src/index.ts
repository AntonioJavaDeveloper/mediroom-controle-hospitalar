import 'dotenv/config';

import { iniciarAplicacao } from '@/bootstrap';

import { AppDataSource } from '@/banco-de-dados/fonte-de-dados-typeorm';

import { criarApp } from '@/app';

const porta = Number(process.env.PORT ?? 3000);

const app = criarApp(AppDataSource);

void iniciarAplicacao({
    bancoDeDados: AppDataSource,
    aplicacao: app,
    porta,
}).catch((erro: unknown) => {
    console.error('Falha ao iniciar a aplicação:', erro);

    process.exitCode = 1;
});