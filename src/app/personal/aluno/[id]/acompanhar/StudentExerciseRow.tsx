'use client';

import { useCallback } from 'react';
import { FiRepeat, FiTrendingUp, FiX } from 'react-icons/fi';
import DoneToggle from '@/components/atoms/DoneToggle';
import ExerciseThumbnail from '@/components/features/ExerciseThumbnail';
import RestTimer from '@/components/molecules/RestTimer';
import { describeSeries } from '@/libs/seriesPrescription';
import type { ExerciseResponse } from '@/libs/planningService';
import s from './acompanhar.module.css';

/**
 * O que o aluno registrou deste exercício no microciclo corrente.
 *
 * - `load`: carga do último treino concluído (casada por id ou nome).
 * - `done-no-load`: o treino foi concluído, mas sem carga neste exercício
 *   (peso corporal, tempo, ou o aluno não preencheu).
 * - `not-done`: o treino ainda não foi concluído nesta semana.
 * - `unknown`: os registros não carregaram (sem rede, erro) — melhor não
 *   dizer nada do que afirmar "não fez" sem saber.
 */
export type WeekRecord =
    | { kind: 'load'; kg: number }
    | { kind: 'done-no-load' }
    | { kind: 'not-done' }
    | { kind: 'unknown' };

const RECORD_TEXT: Record<Exclude<WeekRecord['kind'], 'load' | 'unknown'>, string> = {
    'done-no-load': 'Concluído, sem carga',
    'not-done': 'Carga pendente',
};

/**
 * Linha de um exercício na tela de acompanhar.
 *
 * Layout: miniatura grande à esquerda; nome no topo com a largura toda;
 * abaixo, a prescrição em pares rótulo/valor. No rodapé (mais fino), o que
 * o aluno registrou na semana à esquerda e o cronômetro de descanso à
 * direita, quando houver.
 *
 * A miniatura (float: left) e trocar/excluir (float: right) são FLOATS, não
 * itens de flex ao lado do texto — um item de flex reserva a própria
 * largura ao longo de TODA a altura do bloco, mesmo nas linhas onde ele não
 * está (nome curto sobra vazio ao lado dos botões; série em texto livre
 * longo fica espremida nas linhas de baixo, onde a miniatura já acabou).
 * Só o float estreita exatamente as linhas de texto que cruzam a altura
 * dele — nome e série usam a largura toda acima/abaixo disso. Por isso
 * `exerciseOpen` é `display: flow-root` (não `flex`: um float só é
 * respeitado dentro do MESMO formatting context do texto) e o clique
 * deixou de ser um `<button>` em volta de tudo — teria botão dentro de
 * botão com trocar/excluir. É uma div com papel de botão; os dois botões
 * reais cancelam a propagação do clique para não abrir o card junto.
 *
 * Duas marcações diferentes, em lugares diferentes:
 * - o círculo de "feito" (DoneToggle), no float da direita ao lado do
 *   trocar/excluir: o personal confere o que o aluno já executou durante o
 *   atendimento. Continua visível sem internet (é só estado da tela), quando
 *   trocar/excluir somem. É o `done` que apaga visualmente o card.
 * - o ✓ quadrado de SELEÇÃO para agrupar em bi-set, que não mora aqui: fica
 *   na coluna da alça de arrastar (ver `topSlot` em SortableList, usado por
 *   page.tsx).
 */
export default function StudentExerciseRow({
    exercise: ex,
    record,
    lastEver,
    showRestTimer,
    inCircuit = false,
    showActions,
    busy,
    done,
    onToggleDone,
    onOpen,
    onReplace,
    onDelete,
    onShowHistory,
}: {
    exercise: ExerciseResponse;
    record: WeekRecord;
    /** Última sessão do exercício no histórico inteiro ("42,5 kg × 8 ·
     * 12/09"), para quando esta semana ainda não tem carga. */
    lastEver?: string;
    /** Abre o histórico de carga do exercício. Ausente nas séries por tempo. */
    onShowHistory?: () => void;
    /** Falso nos exercícios que não fecham um bi-set/tri-set: entre eles
     * não há descanso, então não há o que cronometrar. */
    showRestTimer: boolean;
    /** Exercício de um bloco feito em rodadas: os números são por rodada, e o
     * descanso é do fim dela (está no guia do circuito), não deste exercício. */
    inCircuit?: boolean;
    showActions: boolean;
    busy: boolean;
    /** Exercício marcado como feito nesta sessão presencial (ver doc do
     * componente). */
    done: boolean;
    onToggleDone: () => void;
    onOpen: () => void;
    onReplace: () => void;
    onDelete: () => void;
}) {
    const rest = ex.rest_seconds ?? 0;
    const hasTimer = showRestTimer && rest > 0;
    const series = describeSeries(ex, inCircuit);

    // Impede que o clique nos botões borbulhe para o onOpen da div (ver nota
    // acima: não dá para aninhar <button> dentro de <button>, então o clique
    // precisa ser contido explicitamente).
    const stopAnd = useCallback(
        (fn: () => void) => (e: React.MouseEvent) => {
            e.stopPropagation();
            fn();
        },
        [],
    );
    // Só quando o foco está na própria div: Enter/Espaço num botão de
    // dentro (trocar, excluir) subia até aqui e abria o card no lugar de
    // acionar o botão — o preventDefault abaixo cancelava o clique dele.
    const openOnKey = (e: React.KeyboardEvent) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
        }
    };

    return (
        <div className={s.exerciseRow} data-done={done || undefined}>
            <div
                className={s.exerciseOpen}
                role="button"
                tabIndex={0}
                onClick={onOpen}
                onKeyDown={openOnKey}
                aria-label={`Abrir ${ex.name}`}
            >
                <ExerciseThumbnail
                    name={ex.name}
                    videoThumb={ex.video_thumb}
                    videoUrl={ex.video_url}
                    width={84}
                    height={84}
                    borderRadius={10}
                    lazyCapture
                    captureFrame={false}
                    className={s.thumbFloat}
                />

                <p className={s.exerciseName}>{ex.name}</p>

                <div className={s.actionsInline}>
                    <DoneToggle
                        checked={done}
                        onChange={onToggleDone}
                        exerciseName={ex.name}
                    />
                    {showActions && (
                        <>
                            <button
                                type="button"
                                className={s.iconBtn}
                                onClick={stopAnd(onReplace)}
                                disabled={busy}
                                aria-label={`Trocar ${ex.name}`}
                                title="Trocar exercício"
                            >
                                <FiRepeat />
                            </button>
                            <button
                                type="button"
                                className={`${s.iconBtn} ${s.iconBtnDanger}`}
                                onClick={stopAnd(onDelete)}
                                disabled={busy}
                                aria-label={`Excluir ${ex.name}`}
                                title="Excluir do treino"
                            >
                                <FiX />
                            </button>
                        </>
                    )}
                </div>

                <dl className={s.prescription}>
                    <div className={s.prescriptionItem}>
                        <dt>{series.label}</dt>
                        <dd>
                            {series.value}
                            {series.side && ` ${series.side}`}
                        </dd>
                    </div>
                    {ex.load_kg ? (
                        <div className={s.prescriptionItem}>
                            <dt>Carga</dt>
                            <dd>{ex.load_kg} kg</dd>
                        </div>
                    ) : null}
                    {rest > 0 && !hasTimer && !inCircuit ? (
                        <div className={s.prescriptionItem}>
                            <dt>Descanso</dt>
                            <dd>{rest}s</dd>
                        </div>
                    ) : null}
                    {ex.rpe_target ? (
                        <div className={s.prescriptionItem}>
                            <dt>RPE</dt>
                            <dd>{ex.rpe_target}</dd>
                        </div>
                    ) : null}
                </dl>
            </div>

            {(record.kind !== 'unknown' || hasTimer || lastEver || onShowHistory) && (
                <div className={s.rowFooter}>
                    <div className={s.weekRecord}>
                        {record.kind !== 'unknown' && (
                            <>
                                <span className={s.weekRecordLabel}>
                                    Esta semana
                                </span>
                                <span
                                    className={
                                        record.kind === 'load'
                                            ? s.weekRecordValue
                                            : s.weekRecordEmpty
                                    }
                                >
                                    {record.kind === 'load'
                                        ? `${record.kg} kg`
                                        : RECORD_TEXT[record.kind]}
                                </span>
                            </>
                        )}
                        {/* Sem carga nesta semana, o histórico diz de onde
                            partir: é a pergunta do personal ao lado do aluno. */}
                        {record.kind !== 'load' && lastEver && (
                            <span className={s.weekRecordLabel}>
                                Última vez: {lastEver}
                            </span>
                        )}
                        {onShowHistory && (
                            <button
                                type="button"
                                className={s.historyBtn}
                                onClick={stopAnd(onShowHistory)}
                                aria-label={`Histórico de carga de ${ex.name}`}
                            >
                                <FiTrendingUp aria-hidden="true" /> Histórico
                            </button>
                        )}
                    </div>
                    {hasTimer && (
                        <RestTimer seconds={rest} exerciseName={ex.name} />
                    )}
                </div>
            )}
        </div>
    );
}
