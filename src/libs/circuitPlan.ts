/**
 * Roteiro de execução de um bloco agrupado (bi-set, tri-set, superssérie…)
 * como circuito: rodada 1 = uma série de cada exercício, em sequência e sem
 * descanso entre eles; só no fim da rodada vem o descanso; depois a rodada 2,
 * e assim por diante até a última série.
 *
 * Nº de rodadas = maior nº de séries do bloco. Exercício com menos séries
 * sai das últimas rodadas. O descanso é o do ÚLTIMO exercício do bloco — a
 * mesma convenção da tela, que só mostra timer de descanso nele.
 *
 * Modo tabata: com `recoverySeconds` > 0, cada exercício da rodada (menos o
 * último, que já é seguido pelo descanso) ganha uma recuperação curta antes
 * do próximo — 20 s de trabalho + 10 s de recuperação é o clássico.
 *
 * Série por tempo vira passo cronometrado; série por repetições (ou texto
 * livre) vira passo manual — o aluno toca em "Feito" ao terminar.
 */

export interface CircuitExercise {
    name: string;
    /** Reps ou segundos por série (ou só a contagem, no texto livre). */
    series: number[];
    timed?: boolean;
    /** Texto livre de séries (pirâmide 12-10-8…); com ele, `series` é só a
     * contagem de séries. */
    series_label?: string;
    /** Descanso prescrito em segundos. Só o do último exercício conta. */
    rest?: number;
    /** Segundos por repetição para o avanço automático (ver
     * secondsPerRepFromText). Sem ele, DEFAULT_SECONDS_PER_REP. */
    secondsPerRep?: number;
    /** Formato em que o relógio manda, e não a contagem de rodadas (ver
     * circuitMethodFromText). */
    method?: 'emom' | 'amrap';
    /** Duração do AMRAP em minutos, quando o texto diz. */
    methodMinutes?: number;
    /** EMOM: o que fazer dentro do minuto. A série guarda só os 60 s. */
    note?: string;
    /** "por perna", "no total (6 por lado)"… (ver sideNote). */
    side?: string;
}

/** EMOM e AMRAP não têm campo próprio: o personal os escreve na observação do
 * exercício. Sem ler isso, o guia mandava "sem descansar" num EMOM e
 * "5 rodadas no total" num AMRAP. "Última série AMRAP" é outra coisa (máximo
 * de repetições), então só vale com a duração ou abrindo o texto. */
export function circuitMethodFromText(
    text?: string,
    timed?: boolean,
): Pick<CircuitExercise, 'method' | 'methodMinutes' | 'note'> {
    const t = (text ?? '').trim();
    if (timed && /\bEMOM\b/i.test(t)) return { method: 'emom', note: t };
    const minutes = t.match(/\bAMRAP\s*(?:de\s*)?(\d{1,2})\s*min/i);
    if (minutes) return { method: 'amrap', methodMinutes: Number(minutes[1]) };
    return /^AMRAP\b/i.test(t) ? { method: 'amrap' } : {};
}

/** Formato do bloco: EMOM só se todos os exercícios forem; no AMRAP basta um
 * dizer, porque ele descreve o circuito inteiro. */
export function blockMethod(
    exercises: CircuitExercise[],
): { kind: 'emom' | 'amrap'; minutes?: number } | null {
    if (exercises.length && exercises.every((e) => e.method === 'emom')) {
        return { kind: 'emom' };
    }
    const amrap = exercises.filter((e) => e.method === 'amrap');
    if (amrap.length === 0) return null;
    return {
        kind: 'amrap',
        minutes: amrap.find((e) => e.methodMinutes)?.methodMinutes,
    };
}

/** Ritmo padrão de uma repetição quando a prescrição não diz a cadência. */
export const DEFAULT_SECONDS_PER_REP = 3;

/** Segundos por repetição a partir da cadência escrita pelo personal
 * ("Cadência 3-1-1" = 5 s; "2-0-2" = 4 s). Sem cadência: o padrão. A soma
 * fica entre 1 e 10 s, para um texto estranho não virar um passo de minutos. */
export function secondsPerRepFromText(text?: string): number {
    const m = text?.match(/(\d{1,2})\s*-\s*(\d{1,2})\s*-\s*(\d{1,2})(?:\s*-\s*(\d{1,2}))?/);
    if (!m) return DEFAULT_SECONDS_PER_REP;
    const sum = m
        .slice(1)
        .filter(Boolean)
        .reduce((acc, n) => acc + Number(n), 0);
    return Math.min(10, Math.max(1, sum));
}

export type CircuitStep =
    | {
          kind: 'work';
          round: number;
          /** Posição do exercício na rodada (0-based) e total da rodada. */
          position: number;
          roundSize: number;
          name: string;
          /** Segundos da série; null = série por repetições (passo manual). */
          seconds: number | null;
          /** Rótulo da série manual ("12 reps", texto livre). */
          target?: string;
          /** Série por repetições com tempo ESTIMADO (avanço automático):
           * `seconds` é reps × segundos por rep, e `target` continua. */
          estimated?: boolean;
          side?: string;
      }
    | { kind: 'rest'; round: number; seconds: number }
    /** Recuperação curta ENTRE exercícios da mesma rodada (modo tabata). */
    | { kind: 'recover'; round: number; seconds: number; next: string };

export interface CircuitOptions {
    /** Segundos de recuperação entre os exercícios da rodada; 0 = sem. */
    recoverySeconds?: number;
    /** Avanço automático, escolha de quem executa: série por repetições
     * ganha um tempo estimado e o circuito segue sozinho ao zerar. Texto
     * livre (pirâmide 12-10-8) continua manual. */
    autoAdvance?: boolean;
}

export interface CircuitPlan {
    rounds: number;
    steps: CircuitStep[];
}

/** Lê o texto livre de séries que o personal escreve no lugar dos números
 * ("3 voltas de 1 minuto", "voltas de 40 s", "4 rodadas"): quantas rodadas e
 * quanto tempo cada uma. null no que o texto não diz. */
export function parseSeriesLabel(label?: string): {
    rounds: number | null;
    seconds: number | null;
} {
    const text = (label ?? '').toLowerCase();
    const r = text.match(
        /(\d{1,2})\s*(?:x\b|voltas?\b|rodadas?\b|s[ée]ries?\b|rounds?\b)/,
    );
    const d = text.match(
        // Unidade seguida de fim, espaço ou pontuação: "\b" não serve, porque
        // "3 séries" tem "é" (fora de \w) logo depois do "s".
        /(\d{1,3})\s*(min(?:uto)?s?|seg(?:undo)?s?|s|['′"″])(?=$|[\s.,;)/])/,
    );
    let seconds: number | null = null;
    if (d) {
        const n = Number(d[1]);
        seconds = /^min|['′]/.test(d[2]) ? n * 60 : n;
        if (seconds <= 0 || seconds > 3600) seconds = null;
    }
    const rounds = r ? Number(r[1]) : null;
    return { rounds: rounds && rounds > 0 ? rounds : null, seconds };
}

/** Exercício do bloco prescrito só em texto livre (séries vazias) entra em
 * todas as rodadas: o nº de voltas do texto, senão o dos outros exercícios,
 * senão 1. Com duração no texto ("de 1 minuto"), vira série cronometrada.
 * Antes ele ficava de fora: num circuito de 6 com 4 assim, a janela mostrava
 * só 2 exercícios (relato do personal, 2026-12). */
export function normalizeCircuitExercises(
    exercises: CircuitExercise[],
): CircuitExercise[] {
    const othersRounds = exercises.reduce(
        (max, e) => Math.max(max, e.series?.length ?? 0),
        0,
    );
    return exercises.map((e) => {
        if ((e.series?.length ?? 0) > 0 || !e.series_label?.trim()) return e;
        const parsed = parseSeriesLabel(e.series_label);
        const rounds = parsed.rounds ?? (othersRounds || 1);
        if (parsed.seconds) {
            return {
                ...e,
                series: Array(rounds).fill(parsed.seconds),
                timed: true,
                series_label: undefined,
            };
        }
        return { ...e, series: Array(rounds).fill(0) };
    });
}

export function buildCircuitPlan(
    input: CircuitExercise[],
    options: CircuitOptions = {},
): CircuitPlan {
    const exercises = normalizeCircuitExercises(input);
    const recovery = Math.max(0, Math.floor(options.recoverySeconds ?? 0));
    const rounds = exercises.reduce(
        (max, e) => Math.max(max, e.series?.length ?? 0),
        0,
    );
    const rest = exercises[exercises.length - 1]?.rest ?? 0;
    const steps: CircuitStep[] = [];

    for (let r = 0; r < rounds; r++) {
        const inRound = exercises.filter((e) => (e.series?.length ?? 0) > r);
        inRound.forEach((e, position) => {
            const value = e.series[r];
            const isTimed = !!e.timed && !e.series_label && value > 0;
            const isEstimated =
                !!options.autoAdvance &&
                !e.timed &&
                !e.series_label &&
                value > 0;
            steps.push({
                kind: 'work',
                round: r + 1,
                position,
                roundSize: inRound.length,
                name: e.name,
                seconds: isTimed
                    ? value
                    : isEstimated
                      ? Math.round(
                            value *
                                (e.secondsPerRep ?? DEFAULT_SECONDS_PER_REP) *
                                // "12 por perna" são 24 repetições no relógio;
                                // "no total (6 por perna)" já é a soma.
                                (/^(por|na mesma) /.test(e.side ?? '') ? 2 : 1),
                        )
                      : null,
                target: isTimed
                    ? undefined
                    : e.series_label
                      ? e.series_label
                      : value > 0
                        ? `${value} ${value === 1 ? 'rep' : 'reps'}`
                        : undefined,
                ...(isEstimated ? { estimated: true } : {}),
                ...(e.side ? { side: e.side } : {}),
            });
            const following = inRound[position + 1];
            if (following && recovery > 0) {
                steps.push({
                    kind: 'recover',
                    round: r + 1,
                    seconds: recovery,
                    next: following.name,
                });
            }
        });
        if (r < rounds - 1 && rest > 0) {
            steps.push({ kind: 'rest', round: r + 1, seconds: rest });
        }
    }
    return { rounds, steps };
}

/** Uma linha da tabela "o que fazer em cada rodada". `cells` tem uma posição
 * por rodada (null = o exercício não entra nela); `text` é a prescrição em
 * texto livre, igual em todas. */
export interface CircuitTableRow {
    name: string;
    cells: (string | null)[];
    text?: string;
    note?: string;
    side?: string;
}

export interface CircuitTable {
    rounds: number;
    rows: CircuitTableRow[];
    /** Alguma rodada é diferente das outras (escada, pirâmide, exercício com
     * menos séries): só ver a rodada 1 enganaria. */
    varies: boolean;
    /** As repetições (ou o tempo) mudam de uma rodada para outra. Falso com
     * `varies` = só há exercício que sai antes das últimas rodadas. */
    valuesVary: boolean;
    method: ReturnType<typeof blockMethod>;
    /** Há série por tempo: as células dela levam "s". */
    hasTimed: boolean;
}

export function circuitTable(input: CircuitExercise[]): CircuitTable {
    const exercises = normalizeCircuitExercises(input);
    const rounds = exercises.reduce(
        (max, e) => Math.max(max, e.series?.length ?? 0),
        0,
    );
    const rows = exercises.map((e): CircuitTableRow => ({
        name: e.name,
        text: e.series_label || undefined,
        note: e.note,
        side: e.side,
        cells: Array.from({ length: rounds }, (_, r) => {
            const value = e.series?.[r];
            if (value === undefined) return null;
            if (e.series_label) return e.series_label;
            return value > 0 ? `${value}${e.timed ? 's' : ''}` : '—';
        }),
    }));
    return {
        rounds,
        rows,
        varies: rows.some((row) => row.cells.some((c) => c !== row.cells[0])),
        valuesVary: rows.some((row) =>
            row.cells.some((c) => c !== null && c !== row.cells[0]),
        ),
        method: blockMethod(exercises),
        hasTimed: exercises.some((e) => !!e.timed && !e.series_label),
    };
}

/** O guia de rodadas aparece num bloco de 2+ exercícios quando há algo para
 * cronometrar: série por tempo, ou descanso entre as rodadas (2+ rodadas e
 * descanso no último exercício). Antes só a série por tempo abria o guia, e
 * um circuito só de repetições (a Escada, um bi-set 3×12) ficava sem descanso
 * entre as rodadas: cada exercício mostrava "siga direto" e só o último tinha
 * cronômetro. Num passo de repetições o aluno toca em "Feito" para seguir. */
export function circuitGuides(input: CircuitExercise[]): boolean {
    if (input.length < 2) return false;
    const exercises = normalizeCircuitExercises(input);
    const timedWork = exercises.some(
        (e) => e.timed && !e.series_label && e.series?.some((v) => v > 0),
    );
    if (timedWork) return true;
    const rounds = exercises.reduce(
        (max, e) => Math.max(max, e.series?.length ?? 0),
        0,
    );
    const rest = exercises[exercises.length - 1]?.rest ?? 0;
    return rounds >= 2 && rest > 0;
}

/** Descanso entre as rodadas do bloco: o do último exercício (ver
 * buildCircuitPlan). */
export function blockRoundRestSeconds(exercises: CircuitExercise[]): number {
    return exercises[exercises.length - 1]?.rest ?? 0;
}

/** Teto da recuperação entre exercícios: acima disso já é descanso, que tem
 * campo próprio. Espelha training.MaxGroupRecoverySeconds no backend. */
export const MAX_GROUP_RECOVERY_SECONDS = 120;

/** Atalhos do seletor do personal; o tabata clássico é 10 s. */
export const GROUP_RECOVERY_PRESETS = [
    { seconds: 0, label: 'Sem recuperação' },
    { seconds: 10, label: 'Tabata · 10 s' },
    { seconds: 15, label: 'Recuperação 15 s' },
    { seconds: 20, label: 'Recuperação 20 s' },
    { seconds: 30, label: 'Recuperação 30 s' },
    { seconds: 45, label: 'Recuperação 45 s' },
    { seconds: 60, label: 'Recuperação 60 s' },
] as const;

/** Selo da recuperação no cronômetro: "Tabata" só no clássico de 10 s; o
 * resto é recuperação (antes todo valor saía como "Tabata · 15 s"). */
export function recoveryBadgeLabel(seconds: number): string {
    return seconds === 10 ? 'Tabata · 10 s' : `Recuperação ${seconds} s`;
}

/** Recuperação prescrita para o bloco: a de qualquer exercício dele (o
 * personal grava a mesma em todos; um exercício recém-juntado ao bloco pode
 * ainda não tê-la). */
export function blockRecoverySeconds(
    block: { group_recovery_seconds?: number }[],
): number {
    return block.reduce(
        (max, e) => Math.max(max, e.group_recovery_seconds ?? 0),
        0,
    );
}

/** Texto do selo do bloco: a pausa entre os exercícios e o descanso entre as
 * rodadas. Só "sem descanso entre os exercícios" fazia o aluno achar que o
 * circuito não tinha descanso nenhum, quando ele vem entre as rodadas. */
export function blockRestLabel(
    input: CircuitExercise[],
    recoverySeconds: number,
): string {
    const exercises = normalizeCircuitExercises(input);
    if (blockMethod(exercises)?.kind === 'emom') {
        return 'EMOM: descanse o que sobrar de cada minuto';
    }
    const between =
        recoverySeconds > 0
            ? `${recoverySeconds} s de recuperação entre os exercícios`
            : 'sem pausa entre os exercícios';
    const rounds = exercises.reduce(
        (max, e) => Math.max(max, e.series?.length ?? 0),
        0,
    );
    const rest = blockRoundRestSeconds(exercises);
    return rounds >= 2 && rest > 0
        ? `${between} · ${rest} s de descanso entre as rodadas`
        : between;
}
