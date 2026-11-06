import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudentChallengeTab from './StudentChallengeTab';
import { createStudentChallenge } from '@/libs/studentChallengeService';
import { challengeTemplates } from '@/libs/challengeTemplates';

vi.mock('@/hooks/usePersonalStudents', () => ({
    usePersonalStudents: () => ({
        students: [
            { id: 'a1', name: 'Ana', link_status: 'active' },
            { id: 'a2', name: 'Beto', link_status: 'active' },
            { id: 'a3', name: 'Caio', link_status: 'inactive' },
        ],
    }),
}));
vi.mock('@/libs/session', () => ({ getUser: () => ({ id: 'p1' }) }));
vi.mock('@/components/system/Modal', () => ({ default: () => null }));
vi.mock('@/components/features/ShareAchievementModal', () => ({ default: () => null }));
vi.mock('@/components/features/StudentChallengeLeaderboard', () => ({ default: () => null }));
vi.mock('@/components/features/StudentChallengeTeamLeaderboard', () => ({ default: () => null }));
vi.mock('@/components/features/StudentChallengeGoalProgress', () => ({ default: () => null }));
vi.mock('./PersonalInviteModal', () => ({ default: () => null }));
vi.mock('./ReviewQueueModal', () => ({ default: () => null }));
vi.mock('./ChallengeExtrasModal', () => ({ default: () => null }));
vi.mock('@/libs/studentChallengeService', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/libs/studentChallengeService')>();
    return {
        ...actual,
        listStudentChallenges: vi.fn().mockResolvedValue([]),
        listPersonalChallengeInvites: vi.fn().mockResolvedValue([]),
        createStudentChallenge: vi.fn().mockResolvedValue({}),
    };
});

describe('Desafio entre alunos: modelo pronto', () => {
    beforeEach(() => vi.mocked(createStudentChallenge).mockClear());

    it('um toque no modelo preenche tudo e convida só os alunos ativos', async () => {
        const user = userEvent.setup();
        render(<StudentChallengeTab />);
        await user.click(await screen.findByRole('button', { name: '+ Novo desafio' }));

        await user.click(screen.getByRole('button', { name: '30 dias, 12 treinos' }));
        await user.click(screen.getByRole('button', { name: 'Criar desafio' }));

        const t = challengeTemplates().find((x) => x.id === 'constancia-30')!;
        expect(createStudentChallenge).toHaveBeenCalledWith({
            name: t.name,
            description: t.description,
            start_date: t.start,
            end_date: t.end,
            student_ids: ['a1', 'a2'],
            mode: undefined,
            collaborative_goal: undefined,
        });
    });

    it('o modelo pode ser ajustado antes de criar', async () => {
        const user = userEvent.setup();
        render(<StudentChallengeTab />);
        await user.click(await screen.findByRole('button', { name: '+ Novo desafio' }));
        await user.click(screen.getByRole('button', { name: '30 dias, 12 treinos' }));

        await user.click(screen.getByRole('checkbox', { name: 'Beto' }));
        const nameInput = screen.getByPlaceholderText(/Desafio de constância/);
        await user.clear(nameInput);
        await user.type(nameInput, 'Meu desafio');
        await user.click(screen.getByRole('button', { name: 'Criar desafio' }));

        expect(createStudentChallenge).toHaveBeenCalledWith(
            expect.objectContaining({ name: 'Meu desafio', student_ids: ['a1'] }),
        );
    });
});
