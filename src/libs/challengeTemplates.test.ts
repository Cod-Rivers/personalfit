import { describe, expect, it } from 'vitest';
import { challengeTemplates } from './challengeTemplates';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 15, 0);
const ids = (now: Date) => challengeTemplates(now).map((t) => t.id);

describe('modelos de desafio', () => {
    it('30 dias: começa hoje e termina 29 dias depois (30 dias contando os dois)', () => {
        const [t] = challengeTemplates(at(2026, 11, 5));
        expect(t).toMatchObject({ id: 'constancia-30', start: '2026-11-05', end: '2026-12-04' });
        expect(t.description).toContain('12 treinos em 30 dias');
        // As regras repetem o critério do ranking.
        expect(t.description).toContain('foto de check-in');
    });

    it('fim de ano só aparece com pelo menos 2 semanas até o Natal', () => {
        const nov = challengeTemplates(at(2026, 11, 5)).find((t) => t.id === 'fim-de-ano');
        expect(nov).toMatchObject({ start: '2026-11-05', end: '2026-12-25' });
        expect(ids(at(2026, 12, 12))).toContain('fim-de-ano');
        expect(ids(at(2026, 12, 13))).not.toContain('fim-de-ano');
        expect(ids(at(2026, 12, 28))).not.toContain('fim-de-ano');
    });

    it('janeiro: de novembro a 15/01, começando em 02/01 (ou hoje, se já passou)', () => {
        const nov = challengeTemplates(at(2026, 11, 5)).find((t) => t.id === 'janeiro');
        expect(nov).toMatchObject({ name: 'Desafio Janeiro 2027: 16 treinos em 30 dias', start: '2027-01-02', end: '2027-01-31' });

        const jan10 = challengeTemplates(at(2027, 1, 10)).find((t) => t.id === 'janeiro');
        expect(jan10).toMatchObject({ start: '2027-01-10', end: '2027-02-08' });

        expect(ids(at(2027, 1, 16))).not.toContain('janeiro');
        expect(ids(at(2026, 10, 31))).not.toContain('janeiro');
    });

    it('fim sempre depois do início (o servidor recusa janela vazia)', () => {
        for (const now of [at(2026, 11, 5), at(2026, 12, 11), at(2027, 1, 15), at(2026, 6, 1)]) {
            for (const t of challengeTemplates(now)) expect(t.end > t.start).toBe(true);
        }
    });
});
