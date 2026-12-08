interface AplicacaoHttp {
    listen(porta: number, callback?: () => void): unknown;
}

interface BancoDeDados {
    query(consulta: string): Promise<unknown>;
}

interface OpcoesInicializacao {
    bancoDeDados: BancoDeDados;
    aplicacao: AplicacaoHttp;
    porta: number;
}

async function iniciarAplicacao({
    bancoDeDados,
    aplicacao,
    porta,
}: OpcoesInicializacao): Promise<void> {
    await bancoDeDados.query('SELECT 1');

    aplicacao.listen(porta, () => {
        console.log(`Servidor iniciado em http://localhost:${porta}`);
    });
}

export { iniciarAplicacao };
