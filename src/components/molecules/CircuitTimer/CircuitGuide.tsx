import type { CircuitTable } from '@/libs/circuitPlan';
import type { CSSProperties } from 'react';
import styles from './styles.module.css';

/** Como o circuito passa para o próximo exercício: só pelo relógio (tudo por
 * tempo), pelo tempo estimado das repetições, ou no toque em "Feito". */
type Advance = 'clock' | 'estimated' | 'tap';

const ADVANCE_TEXT: Record<Advance, string> = {
    clock: 'O cronômetro passa sozinho para o próximo exercício.',
    estimated:
        'O circuito avança sozinho pelo tempo estimado. Terminou antes? Toque em Feito.',
    tap: 'Toque em Feito ao terminar cada exercício.',
};

/**
 * Passo a passo do circuito e, quando as rodadas não são iguais, a tabela do
 * que fazer em cada uma. Vale para o aluno e para o personal. Antes a tela só
 * mostrava a rodada 1, e numa escada (1, 2, 3…) as outras só apareciam abrindo
 * exercício por exercício.
 */
export default function CircuitGuide({
    table,
    recoverySeconds,
    restSeconds,
    currentRound,
    advance,
}: {
    table: CircuitTable;
    recoverySeconds: number;
    /** Descanso entre as rodadas; 0 = nenhum. */
    restSeconds: number;
    /** Rodada em andamento, destacada na tabela. */
    currentRound?: number;
    advance: Advance;
}) {
    const { rounds, rows, varies, valuesVary, hasTimed, method } = table;
    const what = hasTimed ? 'As repetições ou o tempo' : 'As repetições';

    const leaveEarly = rows
        .filter((row) => row.cells.includes(null))
        .map((row) => row.name);

    if (method?.kind === 'emom') {
        return (
            <div className={styles.guide}>
                <p className={styles.guideTitle}>Como fazer (EMOM)</p>
                <ol className={styles.guideSteps}>
                    <li>
                        A cada minuto começa um exercício. Faça as repetições
                        pedidas e <strong>descanse até o minuto acabar</strong>.
                    </li>
                    {rows.map((row, i) => (
                        <li key={i}>
                            <strong>{row.name}</strong>: {row.note}
                        </li>
                    ))}
                    <li>
                        São <strong>{rounds} rodadas</strong> dos {rows.length}{' '}
                        exercícios. {ADVANCE_TEXT[advance]}
                    </li>
                </ol>
            </div>
        );
    }

    if (method?.kind === 'amrap') {
        return (
            <div className={styles.guide}>
                <p className={styles.guideTitle}>Como fazer (AMRAP)</p>
                <ol className={styles.guideSteps}>
                    <li>
                        Marque{' '}
                        <strong>
                            {method.minutes
                                ? `${method.minutes} min`
                                : 'o tempo indicado na semana'}
                        </strong>{' '}
                        no relógio: aqui vale o tempo, não o número de rodadas.
                    </li>
                    <li>
                        Faça os {rows.length} exercícios em sequência. Isso é{' '}
                        <strong>1 rodada</strong>.
                        {restSeconds > 0 &&
                            ` Entre as rodadas, pare no máximo ${restSeconds} s.`}
                    </li>
                    <li>
                        Repita até o tempo acabar. As {rounds} rodadas daqui são
                        uma referência: acabou o tempo, pare; sobrou tempo,
                        continue. Anote quantas fez.
                    </li>
                    <li>{ADVANCE_TEXT[advance]}</li>
                </ol>
            </div>
        );
    }

    return (
        <div className={styles.guide}>
            <p className={styles.guideTitle}>Como fazer</p>
            <ol className={styles.guideSteps}>
                <li>
                    Faça os {rows.length} exercícios em sequência,{' '}
                    {recoverySeconds > 0
                        ? `com ${recoverySeconds} s de recuperação entre eles.`
                        : 'sem descansar entre eles.'}{' '}
                    Isso é <strong>1 rodada</strong>.
                </li>
                {rounds > 1 && (
                    <li>
                        {restSeconds > 0 ? (
                            <>
                                Descanse <strong>{restSeconds} s</strong> e
                                repita.
                            </>
                        ) : (
                            'Comece a próxima rodada sem descansar.'
                        )}{' '}
                        São <strong>{rounds} rodadas</strong> no total.
                    </li>
                )}
                {rounds > 1 && (
                    <li>
                        {valuesVary
                            ? `${what} mudam a cada rodada: siga a tabela.`
                            : varies
                              ? `Nas últimas rodadas, não faça: ${leaveEarly.join(', ')}. Siga a tabela.`
                              : 'Todas as rodadas são iguais.'}
                    </li>
                )}
                <li>{ADVANCE_TEXT[advance]}</li>
            </ol>

            {varies && (
                <div
                    className={styles.tableWrap}
                    role="region"
                    aria-label="O que fazer em cada rodada"
                    tabIndex={0}
                >
                    {/* Os role repetem o que a tabela já é: no celular o CSS
                        troca o display, e sem eles o leitor de tela deixaria
                        de anunciá-la como tabela. */}
                    <table
                        role="table"
                        className={styles.roundTable}
                        style={{ '--rounds': rounds } as CSSProperties}
                    >
                        <caption>
                            {hasTimed
                                ? 'Repetições (ou segundos, com “s”) em cada rodada'
                                : 'Repetições em cada rodada'}
                        </caption>
                        <thead role="rowgroup">
                            <tr role="row">
                                <th role="columnheader" scope="col">Rodada</th>
                                {Array.from({ length: rounds }, (_, r) => (
                                    <th
                                        key={r}
                                        role="columnheader"
                                        scope="col"
                                        data-current={
                                            currentRound === r + 1 || undefined
                                        }
                                    >
                                        {r + 1}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody role="rowgroup">
                            {rows.map((row, i) => (
                                <tr key={i} role="row">
                                    <th role="rowheader" scope="row">
                                        {row.name}
                                        {row.side && ` · ${row.side}`}
                                    </th>
                                    {row.text ? (
                                        <td
                                            role="cell"
                                            colSpan={rounds}
                                            className={styles.roundText}
                                        >
                                            {row.text}
                                        </td>
                                    ) : (
                                        row.cells.map((cell, r) => (
                                            <td
                                                key={r}
                                                role="cell"
                                                data-current={
                                                    currentRound === r + 1 ||
                                                    undefined
                                                }
                                            >
                                                {cell ?? '—'}
                                            </td>
                                        ))
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
