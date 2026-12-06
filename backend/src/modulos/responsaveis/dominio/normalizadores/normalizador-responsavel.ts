export class NormalizadorResponsavel {
    static normalizarNome(nome: string): string {
        return nome.trim().replace(/\s+/g, ' ');
    }

    static normalizarCredenciais(credenciais: string): string {
        return credenciais.trim();
    }

    static normalizarSetor(setor: string): string {
        return setor.trim().replace(/\s+/g, ' ');
    }
}
