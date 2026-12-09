/**
 * Séries dos exercícios de um bloco (bi-set, tri-set, série gigante...) no
 * editor. A tela do aluno monta o circuito pelas séries — rodada N = série N
 * de cada exercício —, então um exercício do bloco só com texto livre
 * ("3 voltas de 1 minuto") e sem contagem ficava fora de todas as rodadas
 * (relato do personal, 2026-12: a aluna via 2 de 6 exercícios).
 *
 * Mesma regra do backend (training.NormalizeCircuitSeries em
 * circuit-series.go), aplicada antes de salvar para o editor mostrar o que
 * vai ser gravado:
 *   - o texto diz as rodadas, ou os outros exercícios do bloco dizem →
 *     converte; com duração no texto, vira série por tempo e o texto vai para
 *     as observações;
 *   - não dá para deduzir → o save espera o personal informar.
 */
import { parseSeriesLabel } from '@/libs/circuitPlan';
import { MAX_SETS } from '@/libs/seriesPrescription';
import {
    localExerciseToLog,
    partitionExerciseGroups,
    type LocalExercise,
    type LocalTraining,
} from './mesocycleTransforms';

export type CircuitSeriesStatus =
    | { kind: 'ok' }
    | { kind: 'convert'; rounds: number; seconds?: number; label: string }
    | { kind: 'missing'; label: string };

export interface CircuitSeriesIssue {
    training: string;
    exercise: string;
    label: string;
}

function roundsOf(ex: LocalExercise): number {
    return localExerciseToLog(ex).series.length;
}

/** Situação de cada exercício de UM bloco (mesmo group_id, consecutivos). */
export function circuitSeriesStatus(group: LocalExercise[]): CircuitSeriesStatus[] {
    if (group.length < 2 || !group[0].group_id) {
        return group.map(() => ({ kind: 'ok' }));
    }
    const others = group.reduce((max, e) => Math.max(max, roundsOf(e)), 0);
    return group.map((ex) => {
        if (roundsOf(ex) > 0) return { kind: 'ok' };
        const label = ex.series_mode === 'free' ? ex.series_free.trim() : '';
        const parsed = parseSeriesLabel(label);
        const rounds = Math.min(parsed.rounds ?? others, MAX_SETS);
        if (!label || !rounds) return { kind: 'missing', label };
        return {
            kind: 'convert',
            rounds,
            seconds: parsed.seconds ?? undefined,
            label,
        };
    });
}

/** O exercício com as séries deduzidas do texto. */
export function applyCircuitConversion(
    ex: LocalExercise,
    status: CircuitSeriesStatus,
): LocalExercise {
    if (status.kind !== 'convert') return ex;
    if (!status.seconds) {
        // Sem duração: ganha a contagem e o texto continua mandando na
        // exibição (convenção do modo texto livre).
        return { ...ex, series_sets: String(status.rounds) };
    }
    const note = `Prescrição: ${status.label}`;
    const obs = ex.observations.trim();
    return {
        ...ex,
        series_mode: 'time',
        series_sets: String(status.rounds),
        series_value: String(status.seconds),
        series_free: '',
        timed: true,
        observations: !obs
            ? note
            : obs.includes(status.label)
              ? ex.observations
              : `${note}\n${ex.observations}`,
    };
}

/** Converte o que dá em todos os treinos e devolve o que falta o personal
 * informar. `changed` = algum exercício foi convertido. */
export function normalizeTrainingsCircuitSeries(trainings: LocalTraining[]): {
    trainings: LocalTraining[];
    changed: boolean;
    issues: CircuitSeriesIssue[];
} {
    let changed = false;
    const issues: CircuitSeriesIssue[] = [];
    const next = trainings.map((t) => {
        const statusById = new Map<string, CircuitSeriesStatus>();
        for (const group of partitionExerciseGroups(t.exercises)) {
            circuitSeriesStatus(group).forEach((st, i) => {
                statusById.set(group[i]._id, st);
                if (st.kind === 'missing') {
                    issues.push({
                        training: t.reference,
                        exercise: group[i].name || 'Exercício sem nome',
                        label: st.label,
                    });
                }
            });
        }
        if (![...statusById.values()].some((st) => st.kind === 'convert')) {
            return t;
        }
        changed = true;
        return {
            ...t,
            exercises: t.exercises.map((e) =>
                applyCircuitConversion(e, statusById.get(e._id) ?? { kind: 'ok' }),
            ),
        };
    });
    return { trainings: next, changed, issues };
}

/** Mensagem do aviso de save parado, no tom do backend. */
export function circuitIssueMessage(issue: CircuitSeriesIssue): string {
    return issue.label
        ? `Treino ${issue.training}: "${issue.exercise}" está num circuito e o texto "${issue.label}" não diz quantas rodadas — informe as séries (ex.: 3 × 1 min)`
        : `Treino ${issue.training}: "${issue.exercise}" está num circuito sem séries — informe as repetições ou o tempo de cada rodada`;
}

function fmtSeconds(n: number): string {
    if (n < 60) return `${n} s`;
    const m = Math.floor(n / 60);
    const s = n % 60;
    return s ? `${m}:${String(s).padStart(2, '0')}` : `${m} min`;
}

/** Prévia do circuito como o aluno vai ver: "3 rodadas · Agachamento 1 min
 * → Remada 10 reps". Exercício com menos séries que o bloco aparece com o
 * aviso de que sai das últimas rodadas; sem séries, que fica de fora. */
export function circuitPreview(group: LocalExercise[]): {
    text: string;
    warnings: string[];
} {
    // Mostra o que vai ser gravado: o texto que dá para ler já convertido.
    const statuses = circuitSeriesStatus(group);
    const logs = group.map((e, i) =>
        localExerciseToLog(applyCircuitConversion(e, statuses[i])),
    );
    const rounds = logs.reduce((max, l) => Math.max(max, l.series.length), 0);
    const warnings: string[] = [];
    const parts = logs.map((l, i) => {
        const name = group[i].name || 'Exercício sem nome';
        const n = l.series.length;
        if (n === 0) {
            warnings.push(
                `${name} fica fora do circuito: informe as séries (ex.: 3 × 1 min)`,
            );
            return `${name} ?`;
        }
        if (n < rounds) {
            warnings.push(`${name} só entra nas ${n} primeiras rodadas`);
        }
        if (l.series_label) return `${name} ${l.series_label}`;
        const v = l.series[0];
        if (!v) return name;
        return l.timed ? `${name} ${fmtSeconds(v)}` : `${name} ${v} reps`;
    });
    const head = rounds === 1 ? '1 rodada' : `${rounds} rodadas`;
    return { text: `${head} · ${parts.join(' → ')}`, warnings };
}
