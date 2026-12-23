import { describe, it, expect } from 'vitest';
import {
    blockRestLabel,
    buildCircuitPlan,
    circuitGuides,
    DEFAULT_SECONDS_PER_REP,
    parseSeriesLabel,
    recoveryBadgeLabel,
    secondsPerRepFromText,
} from './circuitPlan';

const timed = (name: string, sets: number, secs: number, rest?: number) => ({
    name,
    series: Array(sets).fill(secs),
    timed: true,
    rest,
});

describe('buildCircuitPlan', () => {
    it('superssérie de 5 × 4 séries: rodadas de 5, descanso só entre rodadas', () => {
        const plan = buildCircuitPlan([
            timed('Polichinelo', 4, 60, 60),
            timed('Burpee', 4, 60, 60),
            timed('Agachamento', 4, 60, 60),
            timed('Prancha', 4, 60, 60),
            timed('Skipping', 4, 60, 90),
        ]);
        expect(plan.rounds).toBe(4);
        // 4 rodadas × 5 exercícios + 3 descansos (nenhum depois da última).
        expect(plan.steps).toHaveLength(23);
        const kinds = plan.steps.map((s) => s.kind).join(',');
        expect(kinds).toBe(
            [
                ...Array(5).fill('work'),
                'rest',
                ...Array(5).fill('work'),
                'rest',
                ...Array(5).fill('work'),
                'rest',
                ...Array(5).fill('work'),
            ].join(','),
        );
        // Descanso é o do ÚLTIMO exercício do bloco.
        expect(plan.steps[5]).toEqual({ kind: 'rest', round: 1, seconds: 90 });
        expect(plan.steps[0]).toMatchObject({
            kind: 'work',
            round: 1,
            position: 0,
            roundSize: 5,
            name: 'Polichinelo',
            seconds: 60,
        });
    });

    it('exercício com menos séries sai das últimas rodadas', () => {
        const plan = buildCircuitPlan([
            timed('A', 3, 30),
            timed('B', 2, 45, 60),
        ]);
        const round3 = plan.steps.filter((s) => s.round === 3);
        expect(round3).toEqual([
            {
                kind: 'work',
                round: 3,
                position: 0,
                roundSize: 1,
                name: 'A',
                seconds: 30,
                target: undefined,
            },
        ]);
    });

    it('série por repetições vira passo manual com o alvo', () => {
        const plan = buildCircuitPlan([
            timed('Prancha', 2, 40),
            { name: 'Flexão', series: [12, 10], rest: 60 },
        ]);
        expect(plan.steps[1]).toMatchObject({
            name: 'Flexão',
            seconds: null,
            target: '12 reps',
        });
        expect(plan.steps[4]).toMatchObject({ target: '10 reps' });
    });

    it('sem descanso prescrito, as rodadas emendam', () => {
        const plan = buildCircuitPlan([timed('A', 2, 30), timed('B', 2, 30)]);
        expect(plan.steps.every((s) => s.kind === 'work')).toBe(true);
    });
});

describe('buildCircuitPlan — modo tabata', () => {
    it('recuperação entre os exercícios da rodada, não depois do último', () => {
        const plan = buildCircuitPlan(
            [
                timed('A', 2, 20, 60),
                timed('B', 2, 20, 60),
                timed('C', 2, 20, 60),
            ],
            { recoverySeconds: 10 },
        );
        const round1 = plan.steps.filter((s) => s.round === 1);
        expect(round1.map((s) => s.kind)).toEqual([
            'work',
            'recover',
            'work',
            'recover',
            'work',
            'rest',
        ]);
        expect(round1[1]).toEqual({
            kind: 'recover',
            round: 1,
            seconds: 10,
            next: 'B',
        });
        // Última rodada: sem recuperação após o último nem descanso.
        const round2 = plan.steps.filter((s) => s.round === 2);
        expect(round2.map((s) => s.kind)).toEqual([
            'work',
            'recover',
            'work',
            'recover',
            'work',
        ]);
    });

    it('0 ou ausente não muda o plano', () => {
        const exs = [timed('A', 2, 20, 30), timed('B', 2, 20, 30)];
        expect(buildCircuitPlan(exs, { recoverySeconds: 0 })).toEqual(
            buildCircuitPlan(exs),
        );
    });

    it('exercício que sai das últimas rodadas não deixa recuperação órfã', () => {
        const plan = buildCircuitPlan([timed('A', 2, 20), timed('B', 1, 20)], {
            recoverySeconds: 10,
        });
        const round2 = plan.steps.filter((s) => s.round === 2);
        expect(round2.map((s) => s.kind)).toEqual(['work']);
    });
});

describe('circuitGuides', () => {
    it('abre com algum exercício por tempo num bloco de 2+', () => {
        expect(circuitGuides([timed('A', 3, 30), timed('B', 3, 30)])).toBe(
            true,
        );
        expect(circuitGuides([timed('A', 3, 30)])).toBe(false);
    });

    it('abre em bloco só de repetições com rodadas e descanso', () => {
        // Escada: 5 degraus, descanso de 90 s no último exercício.
        expect(
            circuitGuides([
                { name: 'Puxada', series: [1, 2, 3, 2, 1] },
                { name: 'Leg', series: [5, 10, 15, 10, 5], rest: 90 },
            ]),
        ).toBe(true);
    });

    it('não abre sem descanso ou com uma rodada só', () => {
        expect(
            circuitGuides([
                { name: 'A', series: [10, 10] },
                { name: 'B', series: [10, 10] },
            ]),
        ).toBe(false);
        expect(
            circuitGuides([
                { name: 'A', series: [10] },
                { name: 'B', series: [10], rest: 60 },
            ]),
        ).toBe(false);
    });

    it('monta as rodadas de repetições com descanso entre elas', () => {
        const plan = buildCircuitPlan([
            { name: 'Puxada', series: [1, 2, 1] },
            { name: 'Leg', series: [5, 10, 5], rest: 90 },
        ]);
        expect(plan.rounds).toBe(3);
        expect(plan.steps.filter((st) => st.kind === 'rest')).toHaveLength(2);
        const work = plan.steps.filter((st) => st.kind === 'work');
        expect(work.map((w) => (w.kind === 'work' ? w.target : ''))).toEqual([
            '1 rep',
            '5 reps',
            '2 reps',
            '10 reps',
            '1 rep',
            '5 reps',
        ]);
    });
});

describe('blockRestLabel', () => {
    const ladder = [
        { name: 'Puxada', series: [1, 2, 1] },
        { name: 'Leg', series: [5, 10, 5], rest: 90 },
    ];
    it('mostra a pausa entre exercícios e o descanso entre rodadas', () => {
        expect(blockRestLabel(ladder, 0)).toBe(
            'sem pausa entre os exercícios · 90 s de descanso entre as rodadas',
        );
        expect(blockRestLabel(ladder, 20)).toBe(
            '20 s de recuperação entre os exercícios · 90 s de descanso entre as rodadas',
        );
    });
    it('sem descanso entre rodadas fala só da pausa', () => {
        expect(
            blockRestLabel(
                [
                    { name: 'A', series: [10] },
                    { name: 'B', series: [10] },
                ],
                0,
            ),
        ).toBe('sem pausa entre os exercícios');
    });
});

describe('avanço automático (escolha da aluna)', () => {
    const reps = [
        { name: 'Ponte', series: [15, 15], secondsPerRep: 4 },
        { name: 'Frog Pump', series: [20, 20], rest: 90 },
        { name: 'Pirâmide', series: [3, 3], series_label: '12-10-8' },
    ];

    it('desligado: série por repetições espera o "Feito"', () => {
        const work = buildCircuitPlan(reps).steps.filter((s) => s.kind === 'work');
        expect(work.every((s) => s.kind === 'work' && s.seconds === null)).toBe(true);
    });

    it('ligado: reps × segundos por rep, com o alvo à vista; texto livre continua manual', () => {
        const work = buildCircuitPlan(reps, { autoAdvance: true }).steps.filter(
            (s) => s.kind === 'work' && s.round === 1,
        );
        expect(work[0]).toMatchObject({ name: 'Ponte', seconds: 60, target: '15 reps', estimated: true });
        expect(work[1]).toMatchObject({ name: 'Frog Pump', seconds: 20 * DEFAULT_SECONDS_PER_REP, estimated: true });
        expect(work[2]).toMatchObject({ name: 'Pirâmide', seconds: null, target: '12-10-8' });
        expect(work[2]).not.toHaveProperty('estimated');
    });

    it('ligado não muda o tamanho do roteiro (trocar no meio não recomeça)', () => {
        expect(buildCircuitPlan(reps, { autoAdvance: true }).steps.length).toBe(
            buildCircuitPlan(reps).steps.length,
        );
    });

    it('cadência escrita pelo personal vira segundos por rep', () => {
        expect(secondsPerRepFromText('Por perna. Cadência 3-1-1 (desce 3 s)')).toBe(5);
        expect(secondsPerRepFromText('cadência 2-0-2')).toBe(4);
        expect(secondsPerRepFromText('tempo 4-0-1-1')).toBe(6);
        expect(secondsPerRepFromText('sem cadência')).toBe(DEFAULT_SECONDS_PER_REP);
        expect(secondsPerRepFromText(undefined)).toBe(DEFAULT_SECONDS_PER_REP);
        expect(secondsPerRepFromText('9-9-9')).toBe(10);
    });
});

describe('recoveryBadgeLabel', () => {
    it('só 10 s é Tabata; o resto é recuperação', () => {
        expect(recoveryBadgeLabel(10)).toBe('Tabata · 10 s');
        expect(recoveryBadgeLabel(15)).toBe('Recuperação 15 s');
    });
});

// Relato do personal (2026-12): circuito de 6 com 4 exercícios em texto
// livre ("3 voltas de 1 minuto") e séries vazias; a janela mostrava só 2.
describe('exercício do bloco só em texto livre', () => {
    const block = [
        { name: 'Agachamento com Salto', series: [], series_label: '3 voltas de 1 minuto', rest: 60 },
        { name: 'Supino Reto', series: [], series_label: 'voltas de 1 minuto', rest: 60 },
        { name: 'Prancha', series: [], series_label: 'até a falha', rest: 60 },
        { name: 'Abdominal Remador', series: [10, 10, 10], rest: 60 },
        { name: 'Russian Twist', series: [10, 10, 10], rest: 60 },
    ];

    it('entra em todas as rodadas; com duração no texto, vira série cronometrada', () => {
        const plan = buildCircuitPlan(block);
        expect(plan.rounds).toBe(3);
        const round1 = plan.steps.filter((s) => s.kind === 'work' && s.round === 1);
        expect(round1.map((s) => s.kind === 'work' && s.name)).toEqual(block.map((e) => e.name));
        expect(round1[0]).toMatchObject({ seconds: 60 });
        expect(round1[1]).toMatchObject({ seconds: 60 });
        expect(round1[2]).toMatchObject({ seconds: null, target: 'até a falha' });
        expect(plan.steps.filter((s) => s.kind === 'work' && s.round === 3)).toHaveLength(5);
    });

    it('lê voltas e duração do texto', () => {
        expect(parseSeriesLabel('3 voltas de 1 minuto')).toEqual({ rounds: 3, seconds: 60 });
        expect(parseSeriesLabel('voltas de 40 s')).toEqual({ rounds: null, seconds: 40 });
        expect(parseSeriesLabel('4 rodadas')).toEqual({ rounds: 4, seconds: null });
        expect(parseSeriesLabel('3 séries de 12')).toEqual({ rounds: 3, seconds: null });
        expect(parseSeriesLabel('12-10-8')).toEqual({ rounds: null, seconds: null });
    });
});

describe('avanço automático com repetições por lado', () => {
    const seconds = (side?: string) => {
        const { steps } = buildCircuitPlan(
            [{ name: 'Afundo', series: [12], secondsPerRep: 3, side }],
            { autoAdvance: true },
        );
        return steps[0].seconds;
    };
    it('por perna reserva tempo para os dois lados', () => {
        expect(seconds('por perna')).toBe(72);
        expect(seconds('na mesma perna')).toBe(72);
    });
    it('sem lado, ou com o total já somado, não dobra', () => {
        expect(seconds()).toBe(36);
        expect(seconds('no total (6 por perna)')).toBe(36);
    });
});
