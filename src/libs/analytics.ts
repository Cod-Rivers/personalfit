/**
 * Eventos do funil de marketing (Todo/PLANO_MARKETING_ADMOB.md, §5), num só
 * lugar para não espalhar nome de evento solto pelas telas — quem for medir
 * no Firebase precisa achar a lista aqui, não caçar `nativeLogEvent(`.
 *
 * Hoje só chega ao Firebase Analytics quando dentro do app Android (ver
 * nativeLogEvent em libs/nativeBridge.ts). No navegador/PWA, é um no-op —
 * cobrir web/PWA com GA4 é trabalho futuro, não desta função.
 */

import { nativeLogEvent } from './nativeBridge';

/** `sign_up` continua para o funil já montado no Firebase. O Google Ads
 *  importa conversão pelo NOME do evento (parâmetro não basta), então o
 *  cadastro do personal sai também como `personal_sign_up`
 *  (Lancamento/05_TRAFEGO_PAGO.md). */
export function trackSignUp(role: 'personal' | 'student'): void {
    nativeLogEvent('sign_up', { method: role });
    if (role === 'personal') nativeLogEvent('personal_sign_up');
}

/** Um aluno do personal concluiu o 1º treino em até 14 dias do cadastro.
 *  Logado no aparelho do PERSONAL (ver libs/personalActivation.ts), uma vez. */
export function trackPersonalActivated(): void {
    nativeLogEvent('personal_activated');
}

/** Todo aluno adicionado, não só o primeiro: a ativação do personal
 *  ("1º aluno em até 7 dias") sai do funil do Firebase, que já trabalha com
 *  a primeira ocorrência do evento por usuário. Deduzir "é o primeiro" aqui
 *  dependeria da lista carregada na tela, que pode estar desatualizada. */
export function trackStudentAdded(linkedExistingAccount: boolean): void {
    nativeLogEvent('student_added', { linked_existing: linkedExistingAccount });
}

/** `assisted` = o personal registrou pelo /acompanhar (presencial). */
export function trackWorkoutCompleted(assisted: boolean): void {
    nativeLogEvent('workout_completed', { assisted });
}

export function trackTrialStarted(): void {
    nativeLogEvent('trial_started');
}

export function trackShareCard(surface: string): void {
    nativeLogEvent('share_card', { surface });
}

export function trackChallengeJoin(): void {
    nativeLogEvent('challenge_join');
}

/** Convite ao PRO visto num recurso bloqueado (componente ProUpsell).
 *  `plan_rank`: 0 = free, 1 = Plus. Com o clique, mede qual tela converte. */
export function trackProUpsellView(feature: string, planRank: number): void {
    nativeLogEvent('pro_upsell_view', { feature, plan_rank: planRank });
}

export function trackProUpsellClick(feature: string, planRank: number): void {
    nativeLogEvent('pro_upsell_click', { feature, plan_rank: planRank });
}
