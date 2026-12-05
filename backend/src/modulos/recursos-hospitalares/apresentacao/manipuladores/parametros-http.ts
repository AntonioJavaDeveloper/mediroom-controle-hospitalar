export function obterIdParametro(valor: unknown): number {
    if (typeof valor !== 'string' || valor.trim() === '') {
        throw new Error('O identificador informado é inválido.');
    }

    const id = Number(valor);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error('O identificador informado é inválido.');
    }

    return id;
}

export function obterParametroTexto(valor: unknown): string {
    if (typeof valor !== 'string') {
        throw new Error('O parâmetro informado é inválido.');
    }

    return valor;
}