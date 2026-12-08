import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';
import { NormalizadorRecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/normalizadores/normalizador-recurso-hospitalar';

export class CodigoPatrimonio {
    private constructor(private readonly valor: string) {}

    static criar(valor: string): CodigoPatrimonio {
        const patrimonio = NormalizadorRecursoHospitalar.normalizarCodigoPatrimonio(valor);

        if (!patrimonio) {
            throw new RecursoHospitalarInvalido('O código do patrimônio é obrigatório.');
        }

        if (Array.from(patrimonio).length > 20) {
            throw new RecursoHospitalarInvalido(
                'O código do patrimônio deve possuir no máximo 20 caracteres.',
            );
        }

        return new CodigoPatrimonio(patrimonio);
    }

    obterValor(): string {
        return this.valor;
    }

    equals(outro: CodigoPatrimonio): boolean {
        return this.valor === outro.valor;
    }
}
