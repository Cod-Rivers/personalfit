import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminAcquisitionReport, { activationRate, refLabel, weekLabel } from './index';
import { getAcquisitionReport, type AcquisitionReport } from '@/libs/adminService';

vi.mock('@/libs/adminService', () => ({ getAcquisitionReport: vi.fn() }));

const zero = { personal_signups: 0, student_signups: 0, personals_activated: 0, personals_pending: 0 };

const report: AcquisitionReport = {
    from: '2026-10-19',
    to: '2026-11-01',
    activation_window_days: 14,
    summary: { personal_signups: 5, student_signups: 3, personals_activated: 2, personals_pending: 1 },
    workouts_completed: 42,
    weeks: [
        { week: '2026-10-19', personal_signups: 4, student_signups: 1, personals_activated: 2, personals_pending: 0, workouts_completed: 30 },
        { week: '2026-10-26', personal_signups: 1, student_signups: 2, personals_activated: 0, personals_pending: 1, workouts_completed: 12 },
    ],
    refs: [
        { ref: 'meta_c1', personal_signups: 3, student_signups: 0, personals_activated: 1, personals_pending: 0 },
        { ref: '', personal_signups: 2, student_signups: 3, personals_activated: 1, personals_pending: 1 },
    ],
    cells: [
        { week: '2026-10-19', ref: 'meta_c1', personal_signups: 3, student_signups: 0, personals_activated: 1, personals_pending: 0 },
        { week: '2026-10-19', ref: '', personal_signups: 1, student_signups: 1, personals_activated: 1, personals_pending: 0 },
        { week: '2026-10-26', ref: '', personal_signups: 1, student_signups: 2, personals_activated: 0, personals_pending: 1 },
    ],
};

describe('AdminAcquisitionReport', () => {
    beforeEach(() => {
        vi.mocked(getAcquisitionReport).mockReset().mockResolvedValue(report);
    });

    it('mostra os totais, a taxa sobre os cadastros fechados e as semanas', async () => {
        render(<AdminAcquisitionReport />);

        expect(await screen.findByText('42')).toBeInTheDocument();
        // 2 ativados de 4 fechados (5 cadastros − 1 em andamento).
        expect(screen.getByText('Taxa: 50% (meta 40%)')).toBeInTheDocument();
        expect(screen.getByRole('rowheader', { name: '19/10 a 25/10' })).toBeInTheDocument();
        expect(screen.getByRole('rowheader', { name: 'Sem ref' })).toBeInTheDocument();
        expect(getAcquisitionReport).toHaveBeenCalledTimes(1);
    });

    it('com uma origem escolhida, as semanas vêm das células e somem os treinos', async () => {
        render(<AdminAcquisitionReport />);
        await screen.findByText('42');

        await userEvent.selectOptions(screen.getByLabelText('Origem'), 'meta_c1');

        const weekRow = screen.getByRole('rowheader', { name: '26/10 a 01/11' }).closest('tr')!;
        // Semana sem célula da origem: tudo zero.
        expect(within(weekRow).getAllByText('0')).toHaveLength(4);
        expect(screen.queryByText('Treinos concluídos')).not.toBeInTheDocument();
        expect(screen.getByText('Taxa: 33% (meta 40%)')).toBeInTheDocument();
    });

    it('avisa quando o relatório não carrega', async () => {
        vi.mocked(getAcquisitionReport).mockRejectedValueOnce(new Error('500'));
        render(<AdminAcquisitionReport />);
        expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar');
    });
});

describe('helpers do relatório de cadastros', () => {
    it('semana de segunda a domingo, inclusive na virada do mês', () => {
        expect(weekLabel('2026-10-26')).toBe('26/10 a 01/11');
    });

    it('taxa sem cadastro fechado vira traço', () => {
        expect(activationRate({ ...zero, personal_signups: 2, personals_pending: 2 })).toBe('—');
        expect(activationRate({ ...zero, personal_signups: 3, personals_activated: 1 })).toBe('33%');
    });

    it('ref vazio aparece como "Sem ref"', () => {
        expect(refLabel('')).toBe('Sem ref');
        expect(refLabel('meta_c1')).toBe('meta_c1');
    });
});
