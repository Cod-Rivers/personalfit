import type { MacrocycleResponse } from '@/libs/planningService';

type PlanningLike = Pick<
    MacrocycleResponse,
    'status' | 'category' | 'start_date' | 'archived'
>;

function startMs(p: PlanningLike): number {
    const ms = p.start_date ? Date.parse(p.start_date) : NaN;
    return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Plano que o personal acompanha, entre os planos do aluno: o ativo que ele
 * mesmo montou (sem categoria), o de início mais recente. Parte de
 * training.PrescribedActiveMacrocycle do backend.
 *
 * Por que não "o primeiro ativo": desde 2026-10-02 a compra na loja não
 * encerra o plano do personal, então o aluno pode ter também um plano
 * comprado ativo — e ele vem antes na lista, por ser o mais recente.
 *
 * Em seguida vem o "rascunho" do personal: até 2026-10-05 todo plano dele
 * nascia assim, e o aluno sempre o viu. Sem isto, uma compra ou cortesia da
 * loja tirava da tela o treino antigo que o personal ainda acompanha.
 *
 * Sem plano do personal, vale qualquer ativo; sem ativo, o primeiro.
 * Rotina arquivada nunca entra: ela sumiu do app do aluno, e acompanhar a
 * sessão nela gravaria treino num plano que o aluno não vê.
 */
export function pickPrescribedPlanning<T extends PlanningLike>(
    all: T[],
): T | undefined {
    const plannings = all.filter((p) => !p.archived);
    const prescribed = (status: string) =>
        plannings
            .filter((p) => p.status === status && !p.category)
            .sort((a, b) => startMs(b) - startMs(a))[0];
    return (
        prescribed('active') ??
        prescribed('draft') ??
        plannings.find((p) => p.status === 'active') ??
        plannings[0]
    );
}
