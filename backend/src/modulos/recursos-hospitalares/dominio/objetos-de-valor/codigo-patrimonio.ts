import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

export class CodigoPatrimonio {
    private constructor(
        public readonly valor: string,
    ) {}

    public static criar(valor: string): CodigoPatrimonio {
        const valorNormalizado = valor.trim();

        if (!valorNormalizado) {
            throw new RecursoHospitalarInvalido(
                'O código de patrimônio não pode ser vazio.'
            );
        }

        return new CodigoPatrimonio(valorNormalizado);
    }

    public equals(outro: CodigoPatrimonio): boolean {
        return this.valor.toLowerCase() === outro.valor.toLowerCase();
    }
}