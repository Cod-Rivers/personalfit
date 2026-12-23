import { describe, expect, it } from 'vitest';
import { describeSeries, sideNote } from './seriesPrescription';

describe('describeSeries', () => {
    it('séries iguais: séries × reps', () => {
        expect(describeSeries({ series: [12, 12, 12] })).toEqual({
            label: 'Séries × reps',
            value: '3 × 12',
        });
    });
    it('uma série só não parece quantidade de séries', () => {
        expect(describeSeries({ series: [10] }).value).toBe('1 × 10');
    });
    it('escada no circuito: os números são as reps de cada rodada', () => {
        expect(describeSeries({ series: [1, 2, 3] }, true)).toEqual({
            label: 'Reps em cada rodada',
            value: '1 - 2 - 3',
        });
    });
    it('por tempo', () => {
        expect(describeSeries({ series: [30, 30], timed: true }, true)).toEqual({
            label: 'Rodadas × tempo',
            value: '2 × 30s',
        });
    });
    it('texto livre continua como o personal escreveu', () => {
        expect(describeSeries({ series: [], series_label: '8 a 10' })).toEqual({
            label: 'Séries',
            value: '8 a 10',
        });
    });
});

describe('sideNote', () => {
    const reps = (comments: string, series = [12, 12, 12]) =>
        sideNote({ series, comments });
    const time = (comments: string, count: number) =>
        sideNote({ series: Array(count).fill(30), timed: true, comments });

    it('por perna, por lado', () => {
        expect(reps('Por perna. Cadência 3-1-1.')).toBe('por perna');
        expect(reps('Faixa 10-12 por lado.')).toBe('por lado');
        expect(reps('12 reps em cada braço')).toBe('por braço');
        expect(reps('Unipodal (uma perna de cada vez).')).toBe('por perna');
    });
    it('número que já é a soma dos dois lados', () => {
        expect(reps('16 no total (8/lado).', [16])).toBe(
            'no total (8 por lado)',
        );
        expect(reps('6 por perna', [12, 12])).toBe('no total (6 por perna)');
    });
    it('cada série é de um lado', () => {
        expect(time('Séries alternam perna direita e esquerda', 2)).toBe(
            'alternando as pernas',
        );
        expect(time('2 x 30 s/lado deitada.', 4)).toBe('alternando os lados');
    });
    it('na dúvida, ou quando fala de outra coisa, não diz nada', () => {
        expect(time('30 s por lado deitada.', 2)).toBeUndefined();
        expect(reps('10 kg por lado na barra')).toBeUndefined();
        expect(reps('10kg de cada lado')).toBeUndefined();
        expect(reps('Gire o tronco para cada lado')).toBeUndefined();
        expect(reps('Alterne o braço que lidera')).toBeUndefined();
        expect(sideNote({ series: [10] })).toBeUndefined();
    });
});
