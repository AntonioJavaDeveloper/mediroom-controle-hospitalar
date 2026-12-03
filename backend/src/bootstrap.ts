interface ConexaoBancoDeDados {
    initialize(): Promise<unknown>;
}

interface AplicacaoHttp {
    listen(porta: number, callback?: () => void): unknown;
}

interface OpcoesInicializacao {
    bancoDeDados: ConexaoBancoDeDados;
    aplicacao: AplicacaoHttp;
    porta: number;
}

async function iniciarAplicacao({
    bancoDeDados,
    aplicacao,
    porta,
}: OpcoesInicializacao): Promise<void> {
    await bancoDeDados.initialize();

    aplicacao.listen(porta, () => {
        console.log(`Servidor iniciado em http://localhost:${porta}`);
    });
}

export { iniciarAplicacao };
