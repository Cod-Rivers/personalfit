import type { MacrocycleResponse } from '@/libs/planningService';
import s from './acompanhar.module.css';

/** De onde veio o plano, quando não foi o personal que montou. */
const ORIGIN_LABEL: Record<string, string> = {
    celebrity: 'da loja',
    imported_pdf: 'importado de PDF',
    self_made: 'montado pelo aluno',
};

function optionLabel(p: MacrocycleResponse): string {
    return [
        p.name,
        p.category && ORIGIN_LABEL[p.category],
        p.status === 'completed' && 'concluído',
        p.archived && 'arquivado',
    ]
        .filter(Boolean)
        .join(' · ');
}

/**
 * Troca o plano em exibição quando o aluno tem mais de um (o do personal e um
 * da loja, por exemplo). Só muda o que o personal vê: nada muda para o aluno.
 * Arquivado fica de fora, a não ser que seja o que está aberto.
 */
export default function PlanSwitcher({
    plannings,
    currentId,
    disabled,
    onSelect,
}: {
    plannings: MacrocycleResponse[];
    currentId: string;
    disabled: boolean;
    onSelect: (id: string) => void;
}) {
    const options = plannings.filter((p) => !p.archived || p.id === currentId);
    if (options.length < 2) return null;
    const known = options.some((p) => p.id === currentId);

    return (
        <label className={s.planSwitcher}>
            <span className={s.planSwitcherLabel}>Treino em exibição</span>
            <select
                className={s.planSwitcherSelect}
                value={known ? currentId : ''}
                disabled={disabled}
                onChange={(e) => onSelect(e.target.value)}
            >
                {!known && (
                    <option value="" disabled>
                        Escolha o treino
                    </option>
                )}
                {options.map((p) => (
                    <option key={p.id} value={p.id}>
                        {optionLabel(p)}
                    </option>
                ))}
            </select>
        </label>
    );
}
