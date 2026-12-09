/**
 * Preferência do aparelho: o circuito por repetições avança sozinho (tempo
 * estimado por repetição, ver libs/circuitPlan.ts) ou espera o "Feito".
 * Escolha de quem executa, como o som dos cronômetros; desligado por padrão,
 * que é como o circuito sempre funcionou.
 *
 * localStorage pode lançar ou vir vazio (janela privada, dados bloqueados):
 * aí vale o padrão.
 */
const KEY = 'venafit.circuit.autoAdvance';

export function getCircuitAutoAdvance(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return window.localStorage.getItem(KEY) === '1';
    } catch {
        return false;
    }
}

export function setCircuitAutoAdvance(on: boolean): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(KEY, on ? '1' : '0');
    } catch {
        /* sem armazenamento: vale só nesta tela */
    }
}
