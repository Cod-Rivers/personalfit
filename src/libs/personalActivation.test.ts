import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Api } from '@/libs/api';
import { trackPersonalActivated } from '@/libs/analytics';
import { hasHardenedNativeBridge } from '@/libs/nativeBridge';
import { reportPersonalActivation, resetPersonalActivationForTests } from './personalActivation';

vi.mock('@/libs/api', () => ({ Api: { get: vi.fn() } }));
vi.mock('@/libs/analytics', () => ({ trackPersonalActivated: vi.fn() }));
vi.mock('@/libs/nativeBridge', () => ({ hasHardenedNativeBridge: vi.fn() }));

const get = vi.mocked(Api.get);
const answer = (data: object) => get.mockResolvedValueOnce({ data } as never);

describe('personal_activated', () => {
    beforeEach(() => {
        resetPersonalActivationForTests();
        localStorage.clear();
        get.mockReset();
        vi.mocked(trackPersonalActivated).mockReset();
        vi.mocked(hasHardenedNativeBridge).mockReturnValue(true);
    });

    it('ativado: loga uma vez e não pergunta mais neste aparelho', async () => {
        answer({ activated: true, window_closed: false });
        await reportPersonalActivation('p1');
        expect(get).toHaveBeenCalledWith('/personal/activation');
        expect(trackPersonalActivated).toHaveBeenCalledTimes(1);

        resetPersonalActivationForTests(); // app reaberto
        await reportPersonalActivation('p1');
        expect(get).toHaveBeenCalledTimes(1);
        expect(trackPersonalActivated).toHaveBeenCalledTimes(1);
    });

    it('janela fechada sem ativar: para de perguntar, sem evento', async () => {
        answer({ activated: false, window_closed: true });
        await reportPersonalActivation('p1');
        resetPersonalActivationForTests();
        await reportPersonalActivation('p1');
        expect(get).toHaveBeenCalledTimes(1);
        expect(trackPersonalActivated).not.toHaveBeenCalled();
    });

    it('ainda na janela: pergunta de novo na próxima abertura', async () => {
        answer({ activated: false, window_closed: false });
        answer({ activated: true, window_closed: false });
        await reportPersonalActivation('p1');
        resetPersonalActivationForTests();
        await reportPersonalActivation('p1');
        expect(get).toHaveBeenCalledTimes(2);
        expect(trackPersonalActivated).toHaveBeenCalledTimes(1);
    });

    it('duas chamadas juntas (efeito duplicado) fazem uma pergunta só', async () => {
        answer({ activated: true, window_closed: false });
        await Promise.all([reportPersonalActivation('p1'), reportPersonalActivation('p1')]);
        expect(get).toHaveBeenCalledTimes(1);
        expect(trackPersonalActivated).toHaveBeenCalledTimes(1);
    });

    it('fora do app não pergunta nada', async () => {
        vi.mocked(hasHardenedNativeBridge).mockReturnValue(false);
        await reportPersonalActivation('p1');
        expect(get).not.toHaveBeenCalled();
    });

    it('erro de rede não quebra e deixa tentar de novo', async () => {
        get.mockRejectedValueOnce(new Error('Network Error'));
        answer({ activated: true, window_closed: false });
        await expect(reportPersonalActivation('p1')).resolves.toBeUndefined();
        await reportPersonalActivation('p1');
        expect(trackPersonalActivated).toHaveBeenCalledTimes(1);
    });

    it('a marca é por conta: outra conta no mesmo aparelho pergunta', async () => {
        answer({ activated: true, window_closed: false });
        answer({ activated: true, window_closed: false });
        await reportPersonalActivation('p1');
        await reportPersonalActivation('p2');
        expect(trackPersonalActivated).toHaveBeenCalledTimes(2);
    });
});
