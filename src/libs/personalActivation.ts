import { Api } from '@/libs/api';
import { trackPersonalActivated } from '@/libs/analytics';
import { hasHardenedNativeBridge } from '@/libs/nativeBridge';

/**
 * Evento personal_activated (conversão do Google Ads, Lancamento/
 * 05_TRAFEGO_PAGO.md). A ativação acontece no aparelho do ALUNO, mas a
 * conversão precisa sair do aparelho do PERSONAL, que clicou no anúncio: a
 * tela inicial dele pergunta ao servidor (GET /personal/activation) e loga o
 * evento uma vez.
 *
 * Só dentro do app: no navegador o evento ainda não chega a lugar nenhum
 * (GA4 no web é pendência do -54). Medição nunca quebra a tela.
 */

interface ActivationResponse {
    activated: boolean;
    activated_at?: string;
    window_closed: boolean;
}

type Stored = 'logged' | 'closed';

const storageKey = (userId: string) => `venafit:personal_activation:${userId}`;

// Guarda da sessão: o efeito pode rodar duas vezes (StrictMode, remontagem),
// e sem localStorage a guarda ainda vale até fechar o app.
const doneThisSession = new Set<string>();

function readStored(userId: string): Stored | null {
    try {
        const v = localStorage.getItem(storageKey(userId));
        return v === 'logged' || v === 'closed' ? v : null;
    } catch {
        return null;
    }
}

function store(userId: string, v: Stored): void {
    try {
        localStorage.setItem(storageKey(userId), v);
    } catch {
        /* sem armazenamento: vale a guarda da sessão */
    }
}

export function resetPersonalActivationForTests(): void {
    doneThisSession.clear();
}

export async function reportPersonalActivation(userId: string): Promise<void> {
    if (!userId || doneThisSession.has(userId)) return;
    if (!hasHardenedNativeBridge()) return;
    if (readStored(userId)) return;
    doneThisSession.add(userId);
    try {
        const { data } = await Api.get<ActivationResponse>('/personal/activation');
        if (data.activated) {
            trackPersonalActivated();
            store(userId, 'logged');
        } else if (data.window_closed) {
            store(userId, 'closed');
        } else {
            // Ainda na janela: pergunta de novo na próxima abertura do app.
            doneThisSession.delete(userId);
        }
    } catch {
        doneThisSession.delete(userId);
    }
}
