import { describe, expect, it } from 'vitest';
import type { ExerciseResponse } from '@/libs/planningService';
import { exerciseToLocal, localExerciseToRequest } from './mesocycleTransforms';
import {
    circuitPreview,
    circuitSeriesStatus,
    normalizeTrainingsCircuitSeries,
} from './circuitSeriesCheck';

// Regra travada pelo caso real (2026-12): circuito de 6 com 4 exercícios só
// em texto livre e sem séries — a aluna via 2. Mesma regra do backend
// (training.NormalizeCircuitSeries).

function ex(over: Partial<ExerciseResponse>): ExerciseResponse {
    return {
        id: over.name ?? 'x',
        name: 'Exercício',
        series: [],
        variations: '',
        video_url: '',
        video_thumb: '',
        timed: false,
        group_id: 'g',
        ...over,
    };
}

const local = (list: ExerciseResponse[]) => list.map(exerciseToLocal);

// Modo texto livre com texto e contagem em branco: o único jeito de o editor
// ter um exercício sem nenhuma série (os outros modos têm no mínimo 1).
const blank = (name: string) => ({
    ...exerciseToLocal(ex({ name })),
    series_mode: 'free' as const,
    series_free: '',
    series_sets: '',
});

describe('circuitSeriesCheck', () => {
    it('converte o texto com rodadas e duração em séries por tempo', () => {
        const group = local([
            ex({ name: 'Agachamento', series_label: '3 voltas de 1 minuto' }),
            ex({ name: 'Remada', series: [10, 10, 10] }),
        ]);
        const { trainings, changed, issues } = normalizeTrainingsCircuitSeries([
            { _id: 't', reference: 'A', exercises: group },
        ]);
        expect(changed).toBe(true);
        expect(issues).toEqual([]);
        const req = localExerciseToRequest(trainings[0].exercises[0]);
        expect(req.series).toEqual([60, 60, 60]);
        expect(req.timed).toBe(true);
        expect(req.series_label).toBeUndefined();
        expect(req.comments).toContain('3 voltas de 1 minuto');
    });

    it('sem rodadas no texto, usa as do resto do bloco e mantém o texto', () => {
        const group = local([
            ex({ name: 'Polichinelo', series_label: 'até a falha' }),
            ex({ name: 'Remada', series: [10, 10, 10, 10] }),
        ]);
        const [st] = circuitSeriesStatus(group);
        expect(st).toEqual({
            kind: 'convert',
            rounds: 4,
            seconds: undefined,
            label: 'até a falha',
        });
    });

    it('segura o save quando nada diz as rodadas', () => {
        const group = local([
            ex({ name: 'Prancha', series_label: 'máximo' }),
        ]).concat(blank('Ponte'));
        const { issues, changed } = normalizeTrainingsCircuitSeries([
            { _id: 't', reference: 'B', exercises: group },
        ]);
        expect(changed).toBe(false);
        expect(issues.map((i) => i.exercise)).toEqual(['Prancha', 'Ponte']);
    });

    it('não mexe em exercício fora de bloco nem em quem já tem séries', () => {
        const solo = local([ex({ name: 'Solo', group_id: undefined, series_label: 'livre' })]);
        expect(circuitSeriesStatus(solo)).toEqual([{ kind: 'ok' }]);
        const ok = local([
            ex({ name: 'A', series: [10, 10] }),
            ex({ name: 'B', series: [12, 12] }),
        ]);
        const r = normalizeTrainingsCircuitSeries([
            { _id: 't', reference: 'A', exercises: ok },
        ]);
        expect(r.changed).toBe(false);
        expect(r.trainings[0].exercises).toBe(ok);
    });

    it('a prévia mostra o circuito convertido e avisa quem fica de fora', () => {
        const group = local([
            ex({ name: 'Agachamento', series_label: '3 voltas de 1 minuto' }),
            ex({ name: 'Remada', series: [10, 10, 10] }),
            ex({ name: 'Ponte', series: [15, 15] }),
        ]).concat(blank('Prancha'));
        const { text, warnings } = circuitPreview(group);
        expect(text).toBe(
            '3 rodadas · Agachamento 1 min → Remada 10 reps → Ponte 15 reps → Prancha ?',
        );
        expect(warnings).toEqual([
            'Ponte só entra nas 2 primeiras rodadas',
            'Prancha fica fora do circuito: informe as séries (ex.: 3 × 1 min)',
        ]);
    });
});
