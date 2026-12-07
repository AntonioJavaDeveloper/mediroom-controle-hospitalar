import type { Reservas } from '@/modulos/reservas/dominio/repositorios/reservas';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export interface UnidadeDeTrabalhoReservas {
    readonly reservas: Reservas;
    readonly recursosHospitalares: RecursosHospitalares;
    readonly responsaveis: Responsaveis;
}
