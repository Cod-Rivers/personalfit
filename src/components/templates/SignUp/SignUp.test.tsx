import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TSignUp from './index';
import { Api } from '@/libs/api';
import { PRIVACY_VERSION, TERMS_VERSION } from '@/libs/legalVersions';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('@/components/molecules/BackButton', () => ({ default: () => null }));
vi.mock('@/libs/api', () => ({ Api: { post: vi.fn() } }));
vi.mock('@/libs/acquisition', () => ({ readAcquisitionRef: () => null }));
vi.mock('@/libs/referralPartnerService', () => ({ checkReferralCode: vi.fn() }));
vi.mock('@/libs/analytics', () => ({ trackSignUp: vi.fn() }));

describe('cadastro: aceite dos Termos e da Política', () => {
    beforeEach(() => {
        vi.mocked(Api.post).mockReset().mockResolvedValue({ data: {} });
        // O sucesso navega para o login.
        Object.defineProperty(window, 'location', {
            value: { ...window.location, href: '', search: '' },
            writable: true,
        });
    });

    it('o checkbox liga os dois documentos e o pedido leva as versões aceitas', async () => {
        const user = userEvent.setup();
        render(<TSignUp />);

        expect(screen.getByRole('link', { name: 'Termos de Uso' })).toHaveAttribute('href', '/termos-de-uso');
        expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('href', '/politica-privacidade');

        await user.type(screen.getByPlaceholderText('nameInput'), 'Ana Souza');
        await user.type(screen.getByPlaceholderText('emailInput'), 'ana@example.com');
        await user.type(screen.getByPlaceholderText('phoneInput'), '11987654321');
        await user.type(screen.getByPlaceholderText('cpfInput'), '52998224725');
        await user.type(screen.getByPlaceholderText('passwordInput'), 'senha1234');
        await user.type(screen.getByPlaceholderText('passwordConfirmInput'), 'senha1234');

        const submit = screen.getByRole('button', { name: 'btn.signup' });
        expect(submit).toBeDisabled();
        await user.click(screen.getByRole('checkbox'));
        await user.click(submit);

        await waitFor(() => expect(Api.post).toHaveBeenCalled());
        expect(Api.post).toHaveBeenCalledWith(
            '/users',
            expect.objectContaining({ terms_version: TERMS_VERSION, privacy_version: PRIVACY_VERSION }),
        );
    });
});
