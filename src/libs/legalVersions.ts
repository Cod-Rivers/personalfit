/**
 * Versões (data da última atualização, AAAA-MM-DD) dos documentos legais. O
 * cadastro manda as duas ao servidor, que grava o que a pessoa aceitou
 * (users.legal_acceptance). Mudou o texto de uma página: troque a data aqui,
 * e a página mostra a nova data sozinha.
 */
export const TERMS_VERSION = '2026-11-05';
export const PRIVACY_VERSION = '2026-10-15';

const MONTHS = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/** "2026-11-05" → "5 de novembro de 2026". */
export function legalDateLabel(version: string): string {
    const [y, m, d] = version.split('-').map(Number);
    return `${d} de ${MONTHS[m - 1]} de ${y}`;
}
