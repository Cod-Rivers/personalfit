import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type AxiosResponse } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GrantProgramModal from './GrantProgramModal';
import { getUsers, type UserListItem } from '@/libs/adminService';
import {
    EMPTY_LISTING,
    grantStoreProgram,
    type AdminStoreProgram,
} from '@/libs/storeService';

vi.mock('@/libs/adminService', () => ({ getUsers: vi.fn() }));
vi.mock('@/libs/storeService', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/libs/storeService')>()),
    grantStoreProgram: vi.fn(),
}));

const PROGRAM = {
    id: 'p1',
    status: 'published',
    listing: { ...EMPTY_LISTING, title: 'Glúteos em 8 semanas' },
} as AdminStoreProgram;

const person = (
    id: string,
    name: string,
    extra: Partial<UserListItem> = {},
): UserListItem => ({
    id,
    name,
    email: `${id}@teste.com`,
    role: 'student',
    active: false,
    suspended: false,
    plan_type: '',
    created_at: '',
    ...extra,
});

const RESULT = { student_id: 'x', macrocycle_id: 'm1', name: 'Glúteos' };

function setup() {
    render(<GrantProgramModal program={PROGRAM} onClose={vi.fn()} />);
    return userEvent.setup();
}

describe('GrantProgramModal', () => {
    beforeEach(() => {
        vi.mocked(getUsers)
            .mockReset()
            .mockResolvedValue([
                person('joao', 'João'),
                person('ana', 'Ana'),
                person('coach', 'Coach', { role: 'personal' }),
                person('bloq', 'Bloqueada', { suspended: true }),
            ]);
        vi.mocked(grantStoreProgram).mockReset().mockResolvedValue(RESULT);
    });

    it('lista só alunos ativos e busca sem depender de acento', async () => {
        const user = setup();
        expect(await screen.findAllByRole('checkbox')).toHaveLength(2);
        await user.type(screen.getByLabelText('Buscar aluno'), 'joao');
        expect(screen.getAllByRole('checkbox')).toHaveLength(1);
        expect(screen.getByText('João')).toBeInTheDocument();
    });

    it('entrega a cada aluno e não deixa repetir quem já recebeu', async () => {
        const user = setup();
        await user.click(await screen.findByRole('checkbox', { name: /Ana/ }));
        await user.click(screen.getByRole('checkbox', { name: /João/ }));
        await user.click(
            screen.getByRole('button', { name: 'Dar cortesia a 2 alunos' }),
        );
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Ana, João',
        );
        expect(vi.mocked(grantStoreProgram).mock.calls).toEqual([
            ['p1', 'ana@teste.com'],
            ['p1', 'joao@teste.com'],
        ]);
        expect(screen.getByRole('checkbox', { name: /Ana/ })).toBeDisabled();
        expect(
            screen.getByRole('button', { name: 'Dar cortesia' }),
        ).toBeDisabled();
    });

    it('falha de um não impede os outros, e só quem falhou segue marcado', async () => {
        vi.mocked(grantStoreProgram)
            .mockRejectedValueOnce(
                new AxiosError('x', undefined, undefined, undefined, {
                    status: 404,
                    data: { error: 'aluno não encontrado' },
                } as AxiosResponse),
            )
            .mockResolvedValueOnce(RESULT);
        const user = setup();
        await user.click(await screen.findByRole('checkbox', { name: /Ana/ }));
        await user.click(screen.getByRole('checkbox', { name: /João/ }));
        await user.click(
            screen.getByRole('button', { name: 'Dar cortesia a 2 alunos' }),
        );
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Ana: aluno não encontrado',
        );
        expect(screen.getByRole('status')).toHaveTextContent('João');
        expect(screen.getByRole('checkbox', { name: /Ana/ })).toBeChecked();
        expect(
            screen.getByRole('checkbox', { name: /João/ }),
        ).not.toBeChecked();
    });

    it('sem resposta do servidor, avisa para conferir antes de repetir', async () => {
        vi.mocked(grantStoreProgram).mockRejectedValue(
            new AxiosError('Network Error'),
        );
        const user = setup();
        await user.click(await screen.findByRole('checkbox', { name: /Ana/ }));
        await user.click(screen.getByRole('button', { name: 'Dar cortesia' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'antes de repetir',
        );
    });
});
