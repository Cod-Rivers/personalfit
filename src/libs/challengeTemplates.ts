/**
 * Modelos prontos de Desafio entre Alunos (Lancamento/03_DIVULGACAO_ORGANICA.md,
 * canal 2): o personal toca no modelo e o formulário fica preenchido com nome,
 * regras, datas e todos os alunos ativos; falta só "Criar desafio".
 *
 * As regras repetem o critério do ranking (student-challenge-scoring.go): 1
 * ponto por dia com treino concluído E foto de check-in; dois treinos no mesmo
 * dia valem 1 ponto. Mudar a pontuação lá exige mudar o texto aqui.
 */

export interface ChallengeTemplate {
    id: 'constancia-30' | 'fim-de-ano' | 'janeiro';
    /** Texto do botão. */
    label: string;
    name: string;
    description: string;
    /** AAAA-MM-DD, início e fim inclusive. */
    start: string;
    end: string;
}

function ymd(d: Date): string {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function daysBetween(a: Date, b: Date): number {
    return Math.round((b.getTime() - a.getTime()) / 86_400_000) + 1;
}

function rules(goal: number, until: string): string {
    return [
        `Meta: ${goal} treinos ${until}.`,
        'Cada dia com treino concluído e foto de check-in vale 1 ponto no ranking; dois treinos no mesmo dia valem 1 ponto.',
        `Quem chegar primeiro aos ${goal} pontos lidera. Bora?`,
    ].join(' ');
}

/** Modelos disponíveis hoje. Os sazonais só aparecem quando ainda dá tempo de
 *  cumprir a meta: o de fim de ano exige 2 semanas até o Natal, e o de
 *  janeiro aparece de novembro até 15 de janeiro. */
export function challengeTemplates(now: Date = new Date()): ChallengeTemplate[] {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const out: ChallengeTemplate[] = [
        {
            id: 'constancia-30',
            label: '30 dias, 12 treinos',
            name: 'Desafio 30 dias: 12 treinos',
            description: rules(12, 'em 30 dias'),
            start: ymd(today),
            end: ymd(addDays(today, 29)),
        },
    ];

    const christmas = new Date(today.getFullYear(), 11, 25);
    if (daysBetween(today, christmas) >= 14) {
        out.push({
            id: 'fim-de-ano',
            label: 'Fim de ano: 12 até o Natal',
            name: 'Desafio Fim de Ano: 12 treinos até o Natal',
            description: rules(12, 'até o Natal'),
            start: ymd(today),
            end: ymd(christmas),
        });
    }

    const month = today.getMonth();
    if (month >= 10 || (month === 0 && today.getDate() <= 15)) {
        const year = month === 0 ? today.getFullYear() : today.getFullYear() + 1;
        const jan2 = new Date(year, 0, 2);
        const start = today > jan2 ? today : jan2;
        out.push({
            id: 'janeiro',
            label: 'Janeiro: 16 em 30 dias',
            name: `Desafio Janeiro ${year}: 16 treinos em 30 dias`,
            description: rules(16, 'em 30 dias'),
            start: ymd(start),
            end: ymd(addDays(start, 29)),
        });
    }
    return out;
}
