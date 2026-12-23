import { describe, expect, it } from 'vitest';
import { describeSeries } from './seriesPrescription';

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
