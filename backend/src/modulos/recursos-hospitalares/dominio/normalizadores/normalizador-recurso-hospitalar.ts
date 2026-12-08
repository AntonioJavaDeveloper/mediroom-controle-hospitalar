export class NormalizadorRecursoHospitalar {
    static normalizarNomeRecurso(nome: string): string {
        return nome.trim().replace(/\s+/g, ' ');
    }

    static normalizarCodigoPatrimonio(patrimonio: string): string {
        return patrimonio.trim();
    }
}
