import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
    blockRestLabel,
    circuitMethodFromText,
    circuitTable,
    type CircuitExercise,
} from '@/libs/circuitPlan';
import CircuitGuide from './CircuitGuide';

const ESCADA: CircuitExercise[] = [
    { name: 'Puxada', series: [1, 2, 1], rest: 90 },
    { name: 'Leg', series: [5, 10, 5], rest: 90 },
];

function show(exercises: CircuitExercise[], currentRound?: number) {
    render(
        <CircuitGuide
            table={circuitTable(exercises)}
            recoverySeconds={0}
            restSeconds={exercises[exercises.length - 1].rest ?? 0}
            currentRound={currentRound}
            advance="tap"
        />,
    );
}

describe('CircuitGuide', () => {
    it('escada: mostra as repetições de todas as rodadas e destaca a atual', () => {
        show(ESCADA, 2);
        const leg = screen.getByRole('row', { name: /Leg/ });
        const cells = within(leg).getAllByRole('cell');
        expect(cells.map((c) => c.textContent)).toEqual(['5', '10', '5']);
        expect(cells.map((c) => c.hasAttribute('data-current'))).toEqual([
            false,
            true,
            false,
        ]);
        expect(screen.getByText('90 s')).toBeInTheDocument();
        expect(screen.getByText('3 rodadas')).toBeInTheDocument();
    });

    it('rodadas iguais: diz isso e dispensa a tabela', () => {
        show([
            { name: 'A', series: [12, 12], rest: 0 },
            { name: 'B', series: [10, 10], rest: 0 },
        ]);
        expect(screen.getByText('Todas as rodadas são iguais.')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
        expect(
            screen.getByText(/Comece a próxima rodada sem descansar/),
        ).toBeInTheDocument();
    });

    it('EMOM: manda descansar o resto do minuto e mostra as repetições', () => {
        const ex = (name: string, comments: string): CircuitExercise => ({
            name,
            series: [60, 60],
            timed: true,
            rest: 0,
            ...circuitMethodFromText(comments, true),
        });
        const block = [
            ex('Burpee', 'EMOM (minuto ímpar): faça 6-8 burpees.'),
            ex('Marcha', 'EMOM (minuto par): faça 20-30 marchas.'),
        ];
        show(block);
        expect(screen.getByText(/descanse até o minuto acabar/)).toBeInTheDocument();
        expect(screen.getByText(/6-8 burpees/)).toBeInTheDocument();
        expect(screen.queryByText(/sem descansar/)).not.toBeInTheDocument();
        expect(blockRestLabel(block, 0)).toMatch(/EMOM/);
    });

    it('AMRAP: vale o tempo, e as rodadas são só referência', () => {
        show([
            {
                name: 'A',
                series: [15, 15],
                ...circuitMethodFromText('AMRAP 12 min: repita o circuito.'),
            },
            { name: 'B', series: [10, 10], rest: 10 },
        ]);
        expect(screen.getByText('12 min')).toBeInTheDocument();
        expect(screen.getByText(/Repita até o tempo acabar/)).toBeInTheDocument();
        expect(screen.queryByText(/no total/)).not.toBeInTheDocument();
    });

    it('"última série AMRAP" é máximo de repetições, não o formato do bloco', () => {
        expect(circuitMethodFromText('Última série AMRAP')).toEqual({});
        expect(circuitMethodFromText(undefined)).toEqual({});
    });

    it('só um exercício sai antes: não diz que as repetições mudam', () => {
        show([
            { name: 'Flexão', series: [6, 6, 6] },
            { name: 'Remada', series: [10, 10], rest: 120 },
        ]);
        expect(
            screen.getByText(/Nas últimas rodadas, não faça: Remada/),
        ).toBeInTheDocument();
        expect(screen.queryByText(/mudam a cada rodada/)).not.toBeInTheDocument();
    });

    it('exercício com menos séries fica de fora das últimas rodadas', () => {
        const t = circuitTable([
            { name: 'A', series: [12, 12, 12] },
            { name: 'B', series: [30, 30], timed: true },
        ]);
        expect(t.varies).toBe(true);
        expect(t.rows[1].cells).toEqual(['30s', '30s', null]);
    });
});
