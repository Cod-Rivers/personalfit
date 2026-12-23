'use client';

/**
 * Treino do aluno — a ÚNICA tela que o personal abre para ver e ajustar o
 * treino de um aluno ("Ver Treino" e "Acompanhar Treino" eram duas telas e
 * viraram esta). Serve na mesa e na academia, com o aluno do lado:
 *
 * - Tocar num exercício abre o MESMO card que o aluno vê
 *   (ExerciseDetailCard), e é nele que está TUDO do exercício: séries e carga
 *   editáveis na hora, + e × de série, e logo abaixo as abas do editor da
 *   fase (ExerciseInlineEditor — descanso, RPE, técnica, mídia, observações).
 *   Antes, qualquer coisa além de séries e carga exigia "Editar treino" →
 *   achar o exercício → abas.
 * - Na lista: + adiciona exercícios da biblioteca, o botão de troca abre a
 *   biblioteca para substituir, × exclui (com confirmação), e a alça ⠿
 *   reordena. O círculo ao lado da troca marca o exercício como feito
 *   durante o atendimento e grava a carga dele no histórico do aluno na
 *   hora (não é o ✓ de seleção da alça).
 * - Nos cartões de treino: + cria um treino novo e × exclui (com
 *   confirmação). O antigo "Editar treino" (editor da fase) saiu daqui;
 *   bi-set se monta pelo "+ Exercício" (multi-seleção → "Adicionar como")
 *   ou, com os exercícios já no treino, marcando 2+ no ✓ da alça →
 *   "Agrupar como". O resto da fase segue em "Plano completo".
 * - Fases e semanas continuam na periodização ("Plano completo").
 *
 * Por que não bastavam as telas antigas:
 *
 * - "Ver como Aluno" (Header) troca para a área do aluno mas carrega o
 *   vínculo de aluno DO PRÓPRIO personal (getMyMacrocycle) — nunca o do aluno
 *   atendido, e o botão só aparece para quem tem vínculo próprio.
 * - A periodização (../periodizacao/[planningId]) é a tela de MONTAR o plano:
 *   abre na lista de fases e obriga a caçar o mesociclo, a semana e o treino
 *   de hoje antes de ver uma série.
 *
 * Aqui o caminho é: abrir → o treino de hoje já resolvido → conferir a série
 * prescrita e a última carga → finalizar. O registro que sai daqui é DO
 * ALUNO (conta em aderência, evolução e desafio), carimbado pelo servidor
 * como `recorded_via: "personal_assisted"` a partir do token — ver
 * workout-session-controller.go.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
    FiArrowLeft,
    FiCheck,
    FiCheckCircle,
    FiLink,
    FiPlus,
    FiWifiOff,
    FiX,
} from 'react-icons/fi';
import {
    createMesocycle,
    getMacrocycle,
    getStudentPlannings,
    updateMesocycle,
    type ExerciseLibraryItem,
    type ExerciseRequest,
    type ExerciseResponse,
    type MacrocycleResponse,
    type MesocycleRequest,
    type MesocycleResponse,
    type TrainingResponse,
} from '@/libs/planningService';
import {
    currentCycle,
    logsOfWeek,
    weekCompletions,
    weekSkips,
    weeklyProgress,
    weeklyTargetDays,
    type WeekCompletion,
} from '@/libs/currentWeek';
import WeekCompletionSummary from '@/components/features/WeekCompletionSummary';
import {
    clearExerciseDoneMarks,
    readExerciseDoneMarks,
    writeExerciseDoneMarks,
} from '@/libs/exerciseDoneMarks';
import { clearCircuitProgress } from '@/libs/circuitProgress';
import {
    getStudentMicrocycleWorkoutLogs,
    reopenWorkoutLog,
    type NewWorkoutLogResponse,
} from '@/libs/workoutLogService';
import {
    cachePersonalMacrocycle,
    cacheStudentPlannings,
    getCachedPersonalMacrocycle,
    getCachedPersonalStudents,
    getCachedStudentPlannings,
    isOfflineError,
} from '@/libs/offline/personalCache';
import { pickPrescribedPlanning } from '@/libs/prescribedPlan';
import PlanSwitcher from './PlanSwitcher';
import { Api } from '@/libs/api';
import {
    GROUP_TECHNIQUE_CATALOG,
    comboGroupLabel,
    isGroupTechniqueValidForSize,
    partitionExerciseGroups,
} from '@/libs/trainingTechniques';
import WorkoutLogger from '@/components/features/WorkoutLogger';
import ExerciseDetailCard from '@/components/features/ExerciseDetailCard';
import type { ExerciseLog } from '@/components/features/types';
import PersonalAnamnesisQuickView from '@/components/features/PersonalAnamnesisQuickView';
import LastCommentBanner from '@/components/molecules/LastCommentBanner';
import { toExerciseLog } from '@/libs/exerciseLog';
import { recordExerciseDone, roundToHalf } from '@/libs/exerciseDoneRecord';
import { pickSavedMesocycle } from '@/app/personal/_shared/periodizacao/lib/mesocycleTransforms';
import {
    labelPartsOf,
    relabelsByPosition,
    showsWeekday,
    trainingDisplayLabel,
} from '@/libs/trainingLabel';
import {
    applyExercisePatch,
    saveExercisePatch,
} from '@/app/personal/_shared/periodizacao/lib/exercisePatch';
import {
    reorderById,
    saveExerciseOrder,
    saveTrainingOrder,
} from '@/app/personal/_shared/periodizacao/lib/reorderPatch';
import {
    addExercisesToTraining,
    addTrainingToMeso,
    groupExercisesInTraining,
    removeExerciseFromTraining,
    removeTrainingFromMeso,
    replaceExerciseInTraining,
    saveTrainingEdit,
    setGroupTechniqueInTraining,
    setGroupRecoveryInTraining,
    ungroupInTraining,
} from '@/app/personal/_shared/periodizacao/lib/trainingEditPatch';
import ExercisePicker from '@/app/personal/_shared/periodizacao/components/ExercisePicker';
import ReplaceExerciseModal from '@/app/personal/_shared/periodizacao/components/ReplaceExerciseModal';
import NewMacrocycleModal from '@/app/personal/_shared/periodizacao/components/NewMacrocycleModal';
import ExerciseInlineEditor from '@/app/personal/_shared/periodizacao/components/ExerciseInlineEditor';
import Modal from '@/components/system/Modal';
import { SortableItem, SortableList } from '@/components/system/SortableList';
import { useToast } from '@/components/system/Toast';
import { markWorkoutStartIfNeeded } from '@/libs/workoutSessionTimer';
import Button from '@/components/atoms/Button';
import CircuitTimer, {
    type CircuitTimerHandle,
} from '@/components/molecules/CircuitTimer';
import { sideNote } from '@/libs/seriesPrescription';
import {
    blockRecoverySeconds,
    blockRestLabel,
    circuitGuides,
    circuitMethodFromText,
    secondsPerRepFromText,
    type CircuitExercise,
} from '@/libs/circuitPlan';
import { GroupRecoverySelect } from '@/app/personal/_shared/periodizacao/components/GroupingControls';
import dynamic from 'next/dynamic';
import {
    detectNewRecords,
    exerciseKeyFor,
    formatDateBR,
    formatKg,
    resolveExerciseKey,
    type LoadHistoryResponse,
} from '@/libs/loadHistory';
import { getLoadHistorySummary } from '@/libs/loadHistoryService';
import StudentExerciseRow, { type WeekRecord } from './StudentExerciseRow';
import s from './acompanhar.module.css';

// Só abre quando o personal toca em "Histórico": fora do bundle da tela.
const ExerciseLoadHistoryModal = dynamic(
    () => import('@/components/features/load-history/ExerciseLoadHistoryModal'),
    { ssr: false },
);

interface StudentRow {
    id: string;
    name: string;
}

/** Id do BLOCO para o arrastar e soltar: um bi-set anda inteiro, então quem
 * manda é o group_id; exercício solto responde pelo próprio id. */
function blockId(block: { id: string; group_id?: string }[]): string {
    return block[0].group_id ?? block[0].id;
}

/** Próximo exercício do mesmo bi-set/tri-set, para o card navegar dentro do
 * bloco — mesma regra da MesocycleSection. */
function nextInSameGroup(
    exercise: ExerciseLog,
    siblings: ExerciseLog[],
): ExerciseLog | null {
    const idx = siblings.findIndex((e) => e.id === exercise.id);
    const next = idx === -1 ? undefined : siblings[idx + 1];
    return next && exercise.group_id && next.group_id === exercise.group_id
        ? next
        : null;
}

/** Trocar de plano remonta a tela: treino escolhido, seleção, "feito" e
 * registros são do plano que estava aberto e não podem passar para o outro. */
export default function AcompanharTreinoPage() {
    const { id } = useParams<{ id: string }>();
    const planningId = useSearchParams().get('planningId') ?? '';
    return <AcompanharTreino key={`${id}:${planningId}`} />;
}

function AcompanharTreino() {
    const router = useRouter();
    const params = useParams<{ id: string }>();
    const searchParams = useSearchParams();
    const studentId = params.id;
    const { showSuccess, showError, ToastSlot } = useToast();

    const [studentName, setStudentName] = useState('');
    const [macro, setMacro] = useState<MacrocycleResponse | null>(null);
    /** Todos os planos do aluno, para o seletor do cabeçalho. */
    const [plannings, setPlannings] = useState<MacrocycleResponse[]>([]);
    const [logs, setLogs] = useState<NewWorkoutLogResponse[]>([]);
    /** Registros da semana não carregaram: a linha não afirma "ainda não
     * fez" sem saber (ver WeekRecord). */
    const [logsFailed, setLogsFailed] = useState(false);
    const [selectedTrainingId, setSelectedTrainingId] = useState<string | null>(
        null,
    );
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState('');
    /** O aluno não tem rotina que ele veja (nenhuma, ou só arquivadas): a tela
     * oferece criar a primeira ali mesmo, em vez de mandar para outra página. */
    const [noPlan, setNoPlan] = useState(false);
    const [creatingPlan, setCreatingPlan] = useState(false);
    const [isOfflineData, setIsOfflineData] = useState(false);
    const [loggerOpen, setLoggerOpen] = useState(false);
    /** Histórico de carga do aluno (resumo): "última vez" de cada exercício,
     * atalho para o histórico e o recorde ao concluir no atendimento. */
    const [loadHistory, setLoadHistory] = useState<LoadHistoryResponse | null>(
        null,
    );
    const [historyFor, setHistoryFor] = useState<{
        key: string;
        name: string;
    } | null>(null);
    /** Exercício aberto no card do aluno (ajuste rápido). Só o ID: o card é
     * derivado do macrociclo atual, então uma gravação aparece nele na hora. */
    const [openExerciseId, setOpenExerciseId] = useState<string | null>(null);
    /** SELEÇÃO do agrupamento, pelo ✓ quadrado acima da alça: com 2+
     * marcados aparece a barra "Agrupar como" (bi-set, tri-set…), para
     * combinar exercícios que já foram incluídos separados. Não é o "feito"
     * (doneExerciseIds, abaixo): até 30/09 os dois eram uma marcação só, e o
     * personal pediu uma exclusiva para conferir a execução. */
    const [selectedExerciseIds, setSelectedExerciseIds] = useState<Set<string>>(
        new Set(),
    );
    /** "Feito" do personal durante o atendimento presencial — o círculo ao
     * lado do trocar, na lista e no card aberto. Marcar grava na hora a
     * carga prescrita do exercício no histórico do aluno (como
     * personal_assisted, ver libs/exerciseDoneRecord.ts); desmarcar tira. A
     * marcação fica no aparelho (libs/exerciseDoneMarks.ts, por aluno +
     * microciclo + treino): sair da tela ou trocar de treino não apaga; só
     * desmarcar ou finalizar o treino. */
    const [doneExerciseIds, setDoneExerciseIds] = useState<ReadonlySet<string>>(
        () => new Set(),
    );
    // Cópia sempre atual: o CircuitTimer chama markCircuitDone com a closure
    // de um render anterior.
    const doneIdsRef = useRef(doneExerciseIds);
    doneIdsRef.current = doneExerciseIds;
    const saveDone = (next: ReadonlySet<string>) => {
        doneIdsRef.current = next;
        setDoneExerciseIds(next);
        if (cycle && selectedTraining) {
            writeExerciseDoneMarks(
                cycle.micro.id,
                selectedTraining.reference,
                next,
                studentId,
            );
        }
    };
    /** Treino finalizado: única saída do "feito" além de desmarcar. */
    const forgetDone = () => {
        if (cycle && selectedTraining) {
            clearExerciseDoneMarks(
                cycle.micro.id,
                selectedTraining.reference,
                studentId,
            );
        }
        doneIdsRef.current = new Set();
        setDoneExerciseIds(new Set());
        // Circuitos recomeçam da rodada 1 (ver forgetDone em meus-treinos).
        if (selectedTraining) {
            for (const block of exerciseBlocks) {
                if (block.length > 1) {
                    clearCircuitProgress(
                        circuitStorageKey(selectedTraining.id, block),
                    );
                }
            }
        }
        setCircuitDoneKeys(new Set());
        setCircuitEpoch((n) => n + 1);
    };
    /** Sobe a cada finalização: remonta os cronômetros de circuito do zero. */
    const [circuitEpoch, setCircuitEpoch] = useState(0);
    const circuitStorageKey = (
        trainingId: string,
        block: { id: string; group_id?: string }[],
    ) => `${studentId}:${cycle?.micro.id ?? ''}:${trainingId}:${blockId(block)}`;
    /** Finalizações que ainda estão na fila offline: entram na ordem da
     * semana na hora (as sincronizadas vêm de `logs`, recarregado). */
    const [queuedCompletions, setQueuedCompletions] = useState<
        {
            training_ref: string;
            status: 'completed';
            client_completed_at: string;
        }[]
    >([]);
    /** Grava (ou tira) no histórico. Mesmos valores com que o "Finalizar
     * treino" abre no modo assistido — carga prescrita, RPE 7 —, para a
     * finalização não desfazer o "feito". */
    const recordDone = (ids: string[], done: boolean) => {
        if (!macro || !cycle || !selectedTraining) return;
        for (const id of ids) {
            const ex = selectedTraining.exercises.find((e) => e.id === id);
            if (!ex) continue;
            recordExerciseDone({
                studentId,
                planningId: macro.id,
                mesocycleId: cycle.meso.id,
                microcycleId: cycle.micro.id,
                trainingRef: selectedTraining.reference,
                exercise: ex,
                done,
                loadKg: ex.load_kg ? roundToHalf(ex.load_kg) : 0,
                rpe: 7,
                asPersonal: true,
            });
        }
    };
    const toggleDone = (id: string) => {
        const next = new Set(doneIdsRef.current);
        const done = !next.delete(id);
        if (done) next.add(id);
        saveDone(next);
        recordDone([id], done);
    };
    /** Marca/desmarca um bloco inteiro: exercício solto ou todos os de um
     * bi-set. Bloco parcialmente marcado conta como desmarcado → marca tudo. */
    const toggleBlockSelected = (ids: string[]) => {
        setSelectedExerciseIds((prev) => {
            const next = new Set(prev);
            const allOn = ids.every((id) => next.has(id));
            for (const id of ids) {
                if (allOn) next.delete(id);
                else next.add(id);
            }
            return next;
        });
    };
    /** Circuitos concluídos no cronômetro, pelo id do 1º exercício do bloco:
     * entram como conferidos no registro (ver WorkoutLogger). */
    const [circuitDoneKeys, setCircuitDoneKeys] = useState<ReadonlySet<string>>(
        () => new Set(),
    );
    /** Fim do circuito = o bloco foi aplicado: marca como feito (sem
     * desmarcar, ao contrário do círculo) e conta para o registro. */
    const markCircuitDone = (ids: string[], reopened = false) => {
        // Reaberto do aparelho: o "feito" já está guardado, e o que o
        // personal desmarcou depois do circuito fica desmarcado.
        const added = reopened
            ? []
            : ids.filter((id) => !doneIdsRef.current.has(id));
        if (added.length > 0) {
            saveDone(new Set([...doneIdsRef.current, ...added]));
            recordDone(added, true);
        }
        setCircuitDoneKeys((prev) =>
            prev.has(ids[0]) ? prev : new Set(prev).add(ids[0]),
        );
    };
    /** Variante escolhida na barra "Agrupar como" ('' = sem variante). */
    const [groupTechnique, setGroupTechnique] = useState('');
    /** Biblioteca aberta: para acrescentar exercícios ao treino, ou para
     * trocar um deles (a troca pede confirmação: ReplaceExerciseModal). */
    const [picker, setPicker] = useState<
        { mode: 'add' } | { mode: 'replace'; exercise: ExerciseResponse } | null
    >(null);
    /** Exercício ou treino esperando a confirmação de exclusão. */
    const [pendingDelete, setPendingDelete] = useState<
        | { kind: 'exercise'; id: string; name: string }
        | { kind: 'training'; id: string; name: string }
        | null
    >(null);
    const [busy, setBusy] = useState(false);

    /* ── Nome do aluno ──
     * Best-effort e nunca bloqueia: sem ele a tela continua inteira, só com
     * o título genérico. O cache do painel do personal responde primeiro
     * porque é o caminho que funciona sem rede. */
    useEffect(() => {
        let alive = true;
        (async () => {
            const cached = await getCachedPersonalStudents<StudentRow>();
            const hit = cached?.find((st) => st.id === studentId);
            if (hit && alive) setStudentName(hit.name);
            try {
                const { data } = await Api.get<StudentRow>(
                    `/students/${studentId}`,
                );
                if (alive && data?.name) setStudentName(data.name);
            } catch {
                /* offline ou 403: fica com o que o cache deu */
            }
        })();
        return () => {
            alive = false;
        };
    }, [studentId]);

    /* ── Plano ──
     * `?planningId=` permite chegar aqui direto de um plano específico (o
     * botão da periodização manda o plano aberto); sem ele, resolve o plano
     * ativo do aluno. Offline cai no mesmo cache que a periodização alimenta
     * — ver personalCache.ts. E esta tela também o ALIMENTA a cada carga com
     * rede: até 30/10 ela só lia, e quem entrava pelo "Treino" do cartão do
     * aluno (sem passar pela periodização) perdia a conexão no meio do
     * atendimento e caía em "este plano ainda não foi aberto neste aparelho". */
    const loadPlan = useCallback(async () => {
        const fromQuery = searchParams.get('planningId');
        if (fromQuery) {
            // Só alimenta o seletor de planos: não segura nem derruba a tela.
            void getStudentPlannings(studentId)
                .then((list) => {
                    setPlannings(list);
                    void cacheStudentPlannings(studentId, list);
                })
                .catch(async () => {
                    const cached = await getCachedStudentPlannings(studentId);
                    if (cached) setPlannings(cached);
                });
        }
        try {
            let planningId = fromQuery;
            if (!planningId) {
                const list = await getStudentPlannings(studentId);
                setPlannings(list);
                // É a lista que diz, offline, qual plano é o do aluno.
                void cacheStudentPlannings(studentId, list);
                // O plano que o personal montou — o aluno pode ter também um
                // plano comprado na loja ativo (ver pickPrescribedPlanning).
                // Arquivada não conta: o aluno não a vê mais.
                const picked = pickPrescribedPlanning(list);
                if (!picked) {
                    setNoPlan(true);
                    return;
                }
                planningId = picked.id;
            }
            const data = await getMacrocycle(studentId, planningId);
            setMacro(data);
            setIsOfflineData(false);
            setPageError('');
            setNoPlan(false);
            void cachePersonalMacrocycle(studentId, data);
        } catch (e) {
            // Mesma distinção de sempre (rules/api-error-offline-vs-server):
            // sem resposta = sem rede, cai na cópia local; resposta 4xx/5xx é
            // erro de verdade e o plano velho só esconderia o motivo.
            if (isOfflineError(e)) {
                // A rede caiu com o plano já na tela (numa conexão instável o
                // `online` dispara e a recarga falha logo em seguida): segue
                // com ele, que é a cópia mais nova que existe, em vez de
                // trocar o treino aberto por uma tela de erro.
                const onScreen = macroRef.current;
                if (onScreen && (!fromQuery || onScreen.id === fromQuery)) {
                    setIsOfflineData(true);
                    return;
                }
                const cachedPlannings =
                    await getCachedStudentPlannings(studentId);
                if (cachedPlannings) setPlannings(cachedPlannings);
                const targetId =
                    fromQuery ??
                    (cachedPlannings
                        ? pickPrescribedPlanning(cachedPlannings)?.id
                        : undefined);
                const cached = targetId
                    ? await getCachedPersonalMacrocycle(studentId, targetId)
                    : null;
                if (cached) {
                    setMacro(cached);
                    setIsOfflineData(true);
                    setPageError('');
                    return;
                }
                setPageError(
                    'Sem conexão e o treino deste aluno ainda não foi aberto neste aparelho. Abra-o uma vez com internet para poder acompanhar offline.',
                );
                return;
            }
            setPageError((e as Error).message);
        } finally {
            setLoading(false);
        }
    }, [studentId, searchParams]);

    useEffect(() => {
        void loadPlan();
    }, [loadPlan]);

    /* Fase + semana de hoje pelo calendário (libs/currentWeek.ts). Pelo
     * status, a semana "ativa" avançava a cada treino registrado e o personal
     * via o aluno numa semana que não era a de hoje. */
    const cycle = useMemo(() => (macro ? currentCycle(macro) : null), [macro]);

    /* ── O que o aluno já registrou nesta semana ──
     * É daqui que sai tanto o "já feito" no seletor de treino quanto a última
     * carga por exercício. Falha não bloqueia: sem esses números a tela ainda
     * mostra a prescrição e finaliza o treino. Só entram registros desta
     * semana: no plano simples toda semana cai no mesmo microciclo. */
    /** De qual plano:fase:microciclo são os registros em `logs`. */
    const logsKeyRef = useRef('');
    const loadLogs = useCallback(async () => {
        if (!macro || !cycle) return;
        const key = `${macro.id}:${cycle.meso.id}:${cycle.micro.id}`;
        try {
            const data = await getStudentMicrocycleWorkoutLogs(
                studentId,
                macro.id,
                cycle.meso.id,
                cycle.micro.id,
            );
            setLogs(logsOfWeek(data));
            setLogsFailed(false);
            logsKeyRef.current = key;
        } catch (e) {
            // Sem rede, os registros desta semana que já estão na tela
            // continuam valendo. Zerá-los fazia o treino escolhido voltar
            // para o primeiro (e fechava o card aberto) a cada ajuste feito
            // offline: o ajuste troca o `macro`, e isso refaz esta busca.
            if (isOfflineError(e) && logsKeyRef.current === key) {
                setLogs((prev) => logsOfWeek(prev));
                return;
            }
            logsKeyRef.current = '';
            setLogs([]);
            setLogsFailed(true);
        }
    }, [studentId, macro, cycle]);

    /** Desfaz uma finalização marcada por engano (pelo personal, no
     * atendimento ou conferindo depois). */
    const undoCompletion = async (c: WeekCompletion) => {
        if (!c.logId || !macro || !cycle) return;
        await reopenWorkoutLog(
            studentId,
            macro.id,
            cycle.meso.id,
            cycle.micro.id,
            c.logId,
            true,
        );
        await loadLogs();
    };

    useEffect(() => {
        void loadLogs();
    }, [loadLogs]);

    // Histórico de carga do aluno (resumo) — cai no cache offline sozinho.
    // Falha não bloqueia nada: só some a "última vez" e o aviso de recorde.
    const loadHistorySummary = useCallback(async () => {
        try {
            const r = await getLoadHistorySummary(studentId);
            setLoadHistory(r.data);
        } catch {
            /* ver comentário acima */
        }
    }, [studentId]);

    useEffect(() => {
        void loadHistorySummary();
    }, [loadHistorySummary]);

    // Rede de volta: recarrega plano e registros, para a tela sair da cópia
    // local e já refletir o que a fila offline acabou de sincronizar.
    useEffect(() => {
        const onOnline = () => {
            void loadPlan();
            void loadLogs();
            void loadHistorySummary();
        };
        window.addEventListener('online', onOnline);
        return () => window.removeEventListener('online', onOnline);
    }, [loadPlan, loadLogs, loadHistorySummary]);

    /* ── Ordem (arrastar e soltar) ──
     * Espelho local da ordem enquanto a gravação não volta: o plano desta tela
     * só muda com a RESPOSTA do servidor, então sem isto o item que o personal
     * acabou de arrastar pula de volta na frente do aluno. Falhou, o espelho
     * cai e a lista volta ao que o servidor tem. */
    const [trainingOrder, setTrainingOrder] = useState<string[] | null>(null);
    const [exerciseOrder, setExerciseOrder] = useState<
        Record<string, string[]>
    >({});

    useEffect(() => {
        setTrainingOrder(null);
        setExerciseOrder({});
    }, [macro]);

    const trainings = useMemo(() => {
        const list = cycle?.meso.trainings ?? [];
        return trainingOrder ? reorderById(list, trainingOrder) : list;
    }, [cycle, trainingOrder]);

    /** Treino escolhido — por padrão o primeiro que ainda não foi concluído
     * nesta semana, que é quase sempre o de hoje. Sem isso o personal abria
     * sempre no treino A e tinha que corrigir à mão a partir da terça. */
    const selectedTraining: TrainingResponse | null = useMemo(() => {
        if (trainings.length === 0) return null;
        if (selectedTrainingId) {
            return (
                trainings.find((t) => t.id === selectedTrainingId) ??
                trainings[0]
            );
        }
        const completedRefs = new Set(
            logs
                .filter((l) => l.status === 'completed')
                .map((l) => l.training_ref),
        );
        return (
            trainings.find((t) => !completedRefs.has(t.reference)) ??
            trainings[0]
        );
    }, [trainings, selectedTrainingId, logs]);

    /** Última carga registrada por exercício, na semana corrente. Casa por
     * exercise_id, pela chave estável carimbada pelo servidor (sobrevive à
     * troca de ciclo e à reedição — ver libs/loadHistory.ts) e, só para
     * registro antigo sem carimbo, pelo nome. */
    const lastLoadByExercise = useMemo(() => {
        const byKey = new Map<string, number>();
        for (const log of logs) {
            // in_progress: exercícios já marcados "feito" num treino ainda
            // não finalizado — a carga já é registro.
            if (log.status !== 'completed' && log.status !== 'in_progress')
                continue;
            for (const perf of log.exercises ?? []) {
                if (perf.load_kg <= 0) continue;
                byKey.set(perf.exercise_id, perf.load_kg);
                if (perf.exercise_key)
                    byKey.set(`key:${perf.exercise_key}`, perf.load_kg);
                if (perf.name) byKey.set(perf.name.toLowerCase(), perf.load_kg);
            }
        }
        return byKey;
    }, [logs]);

    /** "Última vez" de cada exercício no histórico INTEIRO do aluno (não só
     * nesta semana), pela chave estável. */
    const lastEverFor = useCallback(
        (ex: ExerciseResponse): string | undefined => {
            if (!loadHistory || ex.timed) return undefined;
            const key = resolveExerciseKey(
                exerciseKeyFor(ex),
                loadHistory.aliases,
            );
            const found = loadHistory.exercises.find(
                (e) => e.exercise_key === key,
            );
            const last = found?.summary.last;
            if (!found || !last) return undefined;
            const value =
                found.metric === 'reps'
                    ? `${last.max_reps} reps`
                    : `${formatKg(last.top_load_kg)} kg × ${last.top_reps}`;
            return `${value} · ${formatDateBR(last.date)}`;
        },
        [loadHistory],
    );

    const completedRefs = useMemo(
        () =>
            new Set(
                logs
                    .filter((l) => l.status === 'completed')
                    .map((l) => l.training_ref),
            ),
        [logs],
    );

    /** Dias treinados nesta semana contra a meta da prescrição. */
    const weekProgress = useMemo(() => {
        if (!macro || !cycle) return null;
        const target = weeklyTargetDays(macro, cycle.meso);
        return target > 0 ? weeklyProgress(logs, target) : null;
    }, [macro, cycle, logs]);

    /** Partes do nome do treino no plano: o personal vê aqui o mesmo nome
     * que o aluno vê. Com o dia no nome, o treino novo nasce no próximo dia
     * livre; a letra só acompanha a posição quando identifica o treino (ver
     * relabelsByPosition). */
    const labelParts = useMemo(() => labelPartsOf(macro), [macro]);
    const autoWeekday = showsWeekday(labelParts);
    const relabel = relabelsByPosition(labelParts);
    const labelOf = (t: TrainingResponse) =>
        trainingDisplayLabel(
            t,
            Math.max(
                0,
                trainings.findIndex((x) => x.id === t.id),
            ),
            labelParts,
        );

    /* ── Gravação ──
     * Mesmo contrato da periodização: a fase inteira vai ao servidor e a
     * resposta substitui o macrociclo desta tela (e o cache offline). */
    const onPersistMeso = useCallback(
        async (req: MesocycleRequest) => {
            if (!macro) return null;
            const updated = req.id
                ? await updateMesocycle(studentId, macro.id, req.id, req)
                : await createMesocycle(studentId, macro.id, req);
            // Síncrono, antes do re-render: a próxima gravação da fila
            // (ver `serialized`) roda logo em seguida e precisa partir disto.
            macroRef.current = updated;
            setMacro(updated);
            void cachePersonalMacrocycle(studentId, updated);
            return pickSavedMesocycle(updated, req.id);
        },
        [studentId, macro],
    );

    /* ── Fila de gravações ──
     * Toda gravação desta tela reenvia a FASE inteira. Duas em voo ao mesmo
     * tempo partiriam da mesma cópia, e a que chegasse por último apagaria a
     * outra — ex.: adicionar um exercício e arrastar outro logo depois fazia
     * o exercício novo sumir. Aqui elas saem uma de cada vez, e cada uma lê a
     * fase como ficou depois da anterior (macroRef), não a do momento do
     * toque. */
    const macroRef = useRef(macro);
    macroRef.current = macro;
    const saveChainRef = useRef<Promise<unknown>>(Promise.resolve());
    const serialized = useCallback(
        <T,>(job: (meso: MesocycleResponse) => Promise<T>): Promise<T> => {
            const run = saveChainRef.current.then(() => {
                const current = macroRef.current
                    ? currentCycle(macroRef.current)
                    : null;
                if (!current) {
                    throw new Error(
                        'Plano não carregado. Recarregue a página.',
                    );
                }
                return job(current.meso);
            });
            saveChainRef.current = run.catch(() => undefined);
            return run;
        },
        [],
    );

    /** Edição que foi para a fila offline: aplica o patch em memória e no
     * cache, senão o card voltaria a mostrar o valor antigo. */
    const onPrescriptionQueued = useCallback(
        (
            mesocycleId: string,
            trainingId: string,
            exerciseId: string,
            patch: Partial<ExerciseRequest>,
        ) => {
            setMacro((prev) => {
                if (!prev) return prev;
                const next = applyExercisePatch(
                    prev,
                    mesocycleId,
                    trainingId,
                    exerciseId,
                    patch,
                );
                void cachePersonalMacrocycle(studentId, next);
                macroRef.current = next;
                return next;
            });
        },
        [studentId],
    );

    const reorderTrainings = async (ids: string[]) => {
        if (!cycle) return;
        setTrainingOrder(ids);
        try {
            await serialized((meso) =>
                saveTrainingOrder(
                    { meso, persist: onPersistMeso, relabel },
                    ids,
                ),
            );
        } catch (e) {
            setTrainingOrder(null);
            showError((e as Error).message);
        }
    };

    const reorderExercises = async (trainingId: string, ids: string[]) => {
        if (!cycle) return;
        setExerciseOrder((prev) => ({ ...prev, [trainingId]: ids }));
        try {
            await serialized((meso) =>
                saveExerciseOrder(
                    { meso, persist: onPersistMeso },
                    trainingId,
                    ids,
                ),
            );
        } catch (e) {
            setExerciseOrder((prev) => {
                const next = { ...prev };
                delete next[trainingId];
                return next;
            });
            showError((e as Error).message);
        }
    };

    /** Exercícios do treino aberto, já na ordem que a tela está mostrando. */
    const selectedExercises = useMemo(() => {
        const list = selectedTraining?.exercises ?? [];
        const pending = selectedTraining
            ? exerciseOrder[selectedTraining.id]
            : undefined;
        return pending ? reorderById(list, pending) : list;
    }, [selectedTraining, exerciseOrder]);

    /** Blocos (exercício solto ou bi-set inteiro) do treino aberto. */
    const exerciseBlocks = useMemo(
        () => partitionExerciseGroups(selectedExercises),
        [selectedExercises],
    );

    const openExerciseView = useMemo(() => {
        if (!openExerciseId || !selectedTraining) return null;
        const siblings = selectedExercises.map(toExerciseLog);
        const exercise = siblings.find((e) => e.id === openExerciseId);
        const raw = selectedExercises.find((e) => e.id === openExerciseId);
        return exercise && raw ? { exercise, siblings, raw } : null;
    }, [openExerciseId, selectedTraining, selectedExercises]);

    // Cronômetro de cada bloco-circuito, por blockId: o card do exercício
    // aberto ganha um "Iniciar circuito" que dá o start no cronômetro certo.
    const circuitTimers = useRef(new Map<string, CircuitTimerHandle>());
    const openCircuitKey = useMemo(() => {
        if (!openExerciseId) return null;
        const block = exerciseBlocks.find(
            (b) => b.length > 1 && b.some((e) => e.id === openExerciseId),
        );
        return block && circuitGuides(block.map(toCircuitExercise))
            ? blockId(block)
            : null;
    }, [exerciseBlocks, openExerciseId]);

    /** Adicionar, excluir e trocar exercício: a fase inteira vai ao servidor
     * e a resposta substitui o plano da tela (ver trainingEditPatch.ts). */
    const editTraining = async (
        mutate: Parameters<typeof saveTrainingEdit>[1],
    ): Promise<MesocycleResponse | null> => {
        if (!cycle) return null;
        setBusy(true);
        try {
            return await serialized((meso) =>
                saveTrainingEdit({ meso, persist: onPersistMeso }, mutate),
            );
        } finally {
            setBusy(false);
        }
    };

    const addExercises = async (
        items: ExerciseLibraryItem[],
        groupTechnique?: string,
    ) => {
        if (!selectedTraining) return;
        setPicker(null);
        try {
            await editTraining((req) =>
                addExercisesToTraining(
                    req,
                    selectedTraining.id,
                    items,
                    groupTechnique,
                ),
            );
            showSuccess(
                items.length === 1
                    ? `${items[0].name} adicionado ao treino.`
                    : `${items.length} exercícios adicionados ao treino.`,
            );
        } catch (e) {
            showError((e as Error).message);
        }
    };

    const addTraining = async () => {
        // No modo por dia da semana o treino novo já nasce no próximo dia
        // livre — mesma regra do editor da fase.
        let position = -1;
        try {
            const saved = await editTraining((req) => {
                position = addTrainingToMeso(req, { autoWeekday });
            });
            const created = saved?.trainings[position];
            if (created) setSelectedTrainingId(created.id);
            showSuccess(
                created
                    ? `${trainingDisplayLabel(created, position, labelParts)} criado. Adicione os exercícios.`
                    : 'Treino criado.',
            );
        } catch (e) {
            showError((e as Error).message);
        }
    };

    const confirmDelete = async () => {
        if (!pendingDelete) return;
        const target = pendingDelete;
        setPendingDelete(null);
        try {
            if (target.kind === 'training') {
                await editTraining((req) =>
                    removeTrainingFromMeso(req, target.id, {
                        relabel,
                    }),
                );
                // O treino escolhido (ou o exercício aberto dele) deixou de
                // existir: volta ao padrão em vez de apontar para o nada.
                if (selectedTraining?.id === target.id) {
                    setSelectedTrainingId(null);
                    setOpenExerciseId(null);
                }
                showSuccess(`${target.name} excluído.`);
                return;
            }
            if (!selectedTraining) return;
            await editTraining((req) =>
                removeExerciseFromTraining(req, selectedTraining.id, target.id),
            );
            if (openExerciseId === target.id) {
                setOpenExerciseId(null);
            }
            showSuccess(`${target.name} excluído do treino.`);
        } catch (e) {
            showError((e as Error).message);
        }
    };

    /** Exercícios marcados no treino aberto, na ordem da lista. */
    const markedExerciseIds = useMemo(
        () =>
            selectedExercises
                .filter((e) => selectedExerciseIds.has(e.id))
                .map((e) => e.id),
        [selectedExercises, selectedExerciseIds],
    );
    const effectiveGroupTechnique =
        groupTechnique &&
        isGroupTechniqueValidForSize(groupTechnique, markedExerciseIds.length)
            ? groupTechnique
            : '';

    /** Junta os marcados num bloco (ver groupExercisesInTraining). */
    const groupMarked = async () => {
        if (!selectedTraining || markedExerciseIds.length < 2) return;
        const ids = markedExerciseIds;
        const technique = effectiveGroupTechnique || undefined;
        try {
            await editTraining((req) =>
                groupExercisesInTraining(
                    req,
                    selectedTraining.id,
                    ids,
                    technique,
                ),
            );
            setSelectedExerciseIds((prev) => {
                const next = new Set(prev);
                for (const id of ids) next.delete(id);
                return next;
            });
            setGroupTechnique('');
            showSuccess(
                `${comboGroupLabel(ids.length, technique)} montado com ${ids.length} exercícios.`,
            );
        } catch (e) {
            showError((e as Error).message);
        }
    };

    const ungroup = async (groupId: string) => {
        if (!selectedTraining) return;
        try {
            await editTraining((req) =>
                ungroupInTraining(req, selectedTraining.id, groupId),
            );
            showSuccess(
                'Bloco desfeito — os exercícios voltaram a ser separados.',
            );
        } catch (e) {
            showError((e as Error).message);
        }
    };

    const changeGroupTechnique = async (groupId: string, value: string) => {
        if (!selectedTraining) return;
        try {
            await editTraining((req) =>
                setGroupTechniqueInTraining(
                    req,
                    selectedTraining.id,
                    groupId,
                    value || undefined,
                ),
            );
        } catch (e) {
            showError((e as Error).message);
        }
    };

    const changeGroupRecovery = async (groupId: string, seconds: number) => {
        if (!selectedTraining) return;
        try {
            await editTraining((req) =>
                setGroupRecoveryInTraining(
                    req,
                    selectedTraining.id,
                    groupId,
                    seconds,
                ),
            );
        } catch (e) {
            showError((e as Error).message);
        }
    };

    /** O ✓ na coluna da alça: seleciona o exercício (ou o bloco inteiro)
     * para a barra "Agrupar como". O "feito" é o círculo ao lado do trocar. */
    const renderMarkToggle = (block: ExerciseResponse[]) => {
        const ids = block.map((e) => e.id);
        const checked = ids.every((id) => selectedExerciseIds.has(id));
        const name =
            block.length === 1
                ? block[0].name
                : comboGroupLabel(block.length, block[0].group_technique);
        const inputId = `complete-${blockId(block)}`;
        return (
            <>
                <input
                    id={inputId}
                    type="checkbox"
                    className={s.completeCheckbox}
                    checked={checked}
                    onChange={() => toggleBlockSelected(ids)}
                />
                <label
                    htmlFor={inputId}
                    className={s.completeToggle}
                    data-checked={checked || undefined}
                    title={
                        checked ? 'Tirar da seleção' : 'Selecionar para agrupar'
                    }
                >
                    <FiCheck aria-hidden />
                    <span className={s.srOnly}>
                        {checked
                            ? `Tirar ${name} da seleção`
                            : `Selecionar ${name} para agrupar`}
                    </span>
                </label>
            </>
        );
    };

    const replaceExercise = async (
        exerciseId: string,
        item: ExerciseLibraryItem,
    ) => {
        if (!selectedTraining) return;
        setPicker(null);
        let position = -1;
        try {
            const saved = await editTraining((req) => {
                position = replaceExerciseInTraining(
                    req,
                    selectedTraining.id,
                    exerciseId,
                    item,
                );
            });
            // O exercício trocado nasce com id novo (ver
            // replaceExerciseInTraining): o card aberto nele segue para o
            // novo, achado pela posição, em vez de sumir.
            const newId = saved?.trainings.find(
                (t) => t.id === selectedTraining.id,
            )?.exercises[position]?.id;
            if (openExerciseId === exerciseId) {
                setOpenExerciseId(newId ?? null);
            }
            showSuccess(`Trocado por ${item.name}.`);
        } catch (e) {
            showError((e as Error).message);
        }
    };

    /** Grava campos de UM exercício do treino aberto, pelo caminho do ajuste
     * rápido — inclusive a fila offline. O id vem de quem chama, e não do
     * card aberto: o editor embutido grava ao FECHAR o card, quando o card
     * aberto já é outro (ou nenhum). */
    const patchExercise = async (
        exerciseId: string,
        patch: Partial<ExerciseRequest>,
    ) => {
        if (!cycle || !selectedTraining || !macro) return;
        // Capturados no toque: quando a vez desta gravação chegar, a tela já
        // pode estar em outro treino.
        const trainingId = selectedTraining.id;
        const planningId = macro.id;
        await serialized((meso) =>
            saveExercisePatch(
                {
                    meso,
                    trainingId,
                    exerciseId,
                    persist: onPersistMeso,
                    studentId,
                    planningId,
                    onQueued: onPrescriptionQueued,
                },
                patch,
            ),
        );
    };

    /* ── Cronômetro da sessão ──
     * Sem isto o registro saía sempre sem duração: WorkoutLogger lê o início
     * de `workoutSessionTimer`, que o aluno carimba ao abrir um exercício no
     * app dele — coisa que nunca acontece no aparelho do personal. Aqui o
     * relógio começa quando o treino aparece na tela, que é quando o
     * atendimento de fato começou. A chave do timer já é por usuário logado,
     * então a contagem de um personal não contamina a do aluno. */
    useEffect(() => {
        if (!cycle || !selectedTraining) return;
        markWorkoutStartIfNeeded(cycle.micro.id, selectedTraining.reference);
    }, [cycle, selectedTraining]);

    // Troca de treino (A/B/C): seleção de agrupamento recomeça; o "feito" é
    // relido do aparelho — cada treino guarda o seu até ser finalizado.
    const doneMicroId = cycle?.micro.id;
    const doneTrainingRef = selectedTraining?.reference;
    useEffect(() => {
        setSelectedExerciseIds(new Set());
        setCircuitDoneKeys(new Set());
        setGroupTechnique('');
    }, [selectedTraining?.id]);
    useEffect(() => {
        const stored =
            doneMicroId && doneTrainingRef
                ? readExerciseDoneMarks(doneMicroId, doneTrainingRef, studentId)
                : new Set<string>();
        doneIdsRef.current = stored;
        setDoneExerciseIds(stored);
    }, [doneMicroId, doneTrainingRef, studentId]);

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Carregando...</span>
                </div>
            </div>
        );
    }

    if (noPlan) {
        return (
            <div className={s.page}>
                <div className={s.container}>
                    <div className={s.noPlan}>
                        <h1 className={s.noPlanTitle}>
                            {studentName
                                ? `${studentName} ainda não tem treino`
                                : 'Este aluno ainda não tem treino'}
                        </h1>
                        <p className={s.noPlanText}>
                            Monte um treino do zero (por dia da semana ou A/B/C)
                            ou copie um treino da sua biblioteca. Assim que você
                            adicionar os exercícios, o aluno já vê no app.
                        </p>
                        <div className={s.noPlanActions}>
                            <Button onClick={() => setCreatingPlan(true)}>
                                + Criar treino
                            </Button>
                            <button
                                className={s.btnBack}
                                onClick={() =>
                                    router.push(
                                        `/personal/aluno/${studentId}/periodizacao`,
                                    )
                                }
                            >
                                Ver treinos arquivados
                            </button>
                        </div>
                    </div>
                </div>
                {creatingPlan && (
                    <NewMacrocycleModal
                        studentId={studentId}
                        onClose={() => setCreatingPlan(false)}
                        onCreated={(created) =>
                            router.push(
                                `/personal/aluno/${studentId}/periodizacao/${created.id}?created=1`,
                            )
                        }
                    />
                )}
            </div>
        );
    }

    const planSwitcher = (
        <PlanSwitcher
            plannings={plannings}
            currentId={macro?.id ?? searchParams.get('planningId') ?? ''}
            disabled={busy}
            onSelect={(id) =>
                router.replace(
                    `/personal/aluno/${studentId}/acompanhar?planningId=${id}`,
                )
            }
        />
    );

    if (pageError) {
        return (
            <div className={s.page}>
                <div className={s.container}>
                    {/* Sem rede, um plano pode não estar no aparelho e o
                        outro sim: dá para voltar para ele daqui. */}
                    {planSwitcher}
                    <div className={s.errorBox}>{pageError}</div>
                    <button
                        className={s.btnBack}
                        style={{ marginTop: 'var(--space-4)' }}
                        onClick={() =>
                            router.push(
                                `/personal/aluno/${studentId}/periodizacao`,
                            )
                        }
                    >
                        <FiArrowLeft /> Ver treinos do aluno
                    </button>
                </div>
            </div>
        );
    }

    if (!macro) return null;

    const selectedDone =
        selectedTraining !== null &&
        completedRefs.has(selectedTraining.reference);

    return (
        <div className={s.page}>
            {ToastSlot}
            <div className={s.container}>
                <div className={s.header}>
                    <div>
                        <h1 className={s.headerTitle}>
                            {studentName
                                ? `Treino de ${studentName}`
                                : 'Treino do aluno'}
                        </h1>
                        <p className={s.headerSub}>{macro.name}</p>
                    </div>
                    <div className={s.headerActions}>
                        <PersonalAnamnesisQuickView
                            studentId={studentId}
                            className={s.btnBack}
                        />
                        {/* Fases, semanas e o plano inteiro — o que não é
                            ajuste de um treino — seguem na periodização. */}
                        <button
                            className={s.btnBack}
                            onClick={() =>
                                router.push(
                                    `/personal/aluno/${studentId}/periodizacao/${macro.id}`,
                                )
                            }
                        >
                            Plano completo
                        </button>
                        <button
                            className={s.btnBack}
                            onClick={() => router.push('/personal')}
                        >
                            <FiArrowLeft /> Voltar
                        </button>
                    </div>
                </div>

                {planSwitcher}

                <LastCommentBanner studentId={studentId} />

                <div className={s.chips}>
                    {cycle && (
                        <>
                            <span className={s.chip}>{cycle.meso.name}</span>
                            <span className={s.chip}>
                                Semana {cycle.micro.week_number}
                                {cycle.micro.is_deload ? ' · deload' : ''}
                            </span>
                            {cycle.micro.target_rpe ? (
                                <span className={s.chip}>
                                    RPE alvo {cycle.micro.target_rpe}
                                </span>
                            ) : null}
                        </>
                    )}
                    {/* Dias treinados contra a meta semanal da prescrição
                        (ou o número de treinos da fase). Sem os registros não
                        dá para afirmar "0 de 3". */}
                    {weekProgress && !logsFailed && (
                        <span
                            className={`${s.chip}${weekProgress.completed ? ` ${s.chipDone}` : ''}`}
                        >
                            {weekProgress.completed && 'Semana concluída · '}
                            {weekProgress.done} de {weekProgress.target}{' '}
                            {weekProgress.target === 1 ? 'dia' : 'dias'} de
                            treino nesta semana
                        </span>
                    )}
                </div>

                {isOfflineData && (
                    <div className={s.notice}>
                        <FiWifiOff /> Sem conexão — mostrando a última versão
                        deste plano salva no aparelho. Finalizar o treino
                        continua funcionando: o registro fica guardado aqui e é
                        enviado assim que a internet voltar.
                    </div>
                )}

                {!cycle || trainings.length === 0 ? (
                    <p className={s.empty}>
                        Este plano ainda não tem treinos montados nesta fase.
                        Abra a periodização para prescrever.
                    </p>
                ) : (
                    <>
                        <div className={s.sectionHeader}>
                            <h2 className={s.sectionTitle}>
                                Treinos da semana
                            </h2>
                            {!isOfflineData && (
                                <button
                                    type="button"
                                    className={s.btnAdd}
                                    onClick={() => void addTraining()}
                                    disabled={busy}
                                    aria-label="Adicionar treino"
                                    title="Criar um treino novo nesta fase"
                                >
                                    <FiPlus /> Treino
                                </button>
                            )}
                        </div>
                        <SortableList
                            ids={trainings.map((t) => t.id)}
                            onReorder={(ids) => void reorderTrainings(ids)}
                            layout="grid"
                            className={s.sortableSpacing}
                        >
                            {trainings.map((t, i) => {
                                const done = completedRefs.has(t.reference);
                                const label = trainingDisplayLabel(
                                    t,
                                    i,
                                    labelParts,
                                );
                                const active = selectedTraining?.id === t.id;
                                return (
                                    <SortableItem
                                        key={t.id}
                                        id={t.id}
                                        label={label}
                                        disabled={
                                            isOfflineData ||
                                            trainings.length < 2
                                        }
                                    >
                                        <div className={s.trainingCardWrap}>
                                            <button
                                                type="button"
                                                className={`${s.trainingCard}${active ? ` ${s.trainingCardActive}` : ''}`}
                                                onClick={() =>
                                                    setSelectedTrainingId(t.id)
                                                }
                                                aria-pressed={active}
                                            >
                                                <span className={s.trainingRef}>
                                                    {label}
                                                </span>
                                                <span
                                                    className={s.trainingMeta}
                                                >
                                                    {t.exercises?.length ?? 0}{' '}
                                                    {(t.exercises?.length ??
                                                        0) === 1
                                                        ? 'exercício'
                                                        : 'exercícios'}
                                                </span>
                                                {done && (
                                                    <span className={s.doneTag}>
                                                        <FiCheckCircle /> Feito
                                                        nesta semana
                                                    </span>
                                                )}
                                            </button>
                                            {/* Fora do botão do card, para não
                                                aninhar botões. */}
                                            {!isOfflineData &&
                                                trainings.length > 1 && (
                                                    <button
                                                        type="button"
                                                        className={
                                                            s.trainingCardClose
                                                        }
                                                        onClick={() =>
                                                            setPendingDelete({
                                                                kind: 'training',
                                                                id: t.id,
                                                                name: label,
                                                            })
                                                        }
                                                        disabled={busy}
                                                        aria-label={`Excluir ${label}`}
                                                        title="Excluir este treino"
                                                    >
                                                        <FiX />
                                                    </button>
                                                )}
                                        </div>
                                    </SortableItem>
                                );
                            })}
                        </SortableList>

                        {selectedTraining && (
                            <>
                                <div className={s.sectionHeader}>
                                    <h2 className={s.sectionTitle}>
                                        Exercícios do treino “
                                        {labelOf(selectedTraining)}”
                                    </h2>
                                    {!isOfflineData && (
                                        <div className={s.headerActions}>
                                            <button
                                                type="button"
                                                className={s.btnAdd}
                                                onClick={() =>
                                                    setPicker({ mode: 'add' })
                                                }
                                                disabled={busy}
                                                aria-label="Adicionar exercício"
                                                title="Adicionar exercício da biblioteca"
                                            >
                                                <FiPlus /> Exercício
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <p className={s.hint}>
                                    Toque no exercício para ver e editar. A alça
                                    ⠿ muda a ordem; o{' '}
                                    <FiCheck
                                        aria-hidden
                                        className={s.hintIcon}
                                    />{' '}
                                    acima dela marca o exercício como aplicado
                                    com o aluno nesta sessão. Marque 2 ou mais
                                    para agrupá-los em bi-set, tri-set,
                                    superset…
                                </p>
                                <SortableList
                                    ids={exerciseBlocks.map(blockId)}
                                    onReorder={(ids) => {
                                        const byId = new Map(
                                            exerciseBlocks.map(
                                                (b) => [blockId(b), b] as const,
                                            ),
                                        );
                                        void reorderExercises(
                                            selectedTraining.id,
                                            ids.flatMap((id) =>
                                                (byId.get(id) ?? []).map(
                                                    (e) => e.id,
                                                ),
                                            ),
                                        );
                                    }}
                                    className={s.sortableSpacing}
                                >
                                    {exerciseBlocks.map((block) => {
                                        // Bloco com série por tempo roda como
                                        // circuito: o descanso da rodada fica
                                        // no CircuitTimer, não no último item.
                                        const circuit =
                                            block.map(toCircuitExercise);
                                        const asCircuit =
                                            circuitGuides(circuit);
                                        const rows = block.map((ex, i) => {
                                            const kg =
                                                lastLoadByExercise.get(ex.id) ??
                                                lastLoadByExercise.get(
                                                    `key:${exerciseKeyFor(ex)}`,
                                                ) ??
                                                lastLoadByExercise.get(
                                                    ex.name.toLowerCase(),
                                                );
                                            const record: WeekRecord =
                                                logsFailed
                                                    ? { kind: 'unknown' }
                                                    : kg != null
                                                      ? { kind: 'load', kg }
                                                      : selectedDone
                                                        ? {
                                                              kind: 'done-no-load',
                                                          }
                                                        : { kind: 'not-done' };
                                            return (
                                                <StudentExerciseRow
                                                    key={ex.id}
                                                    exercise={ex}
                                                    record={record}
                                                    lastEver={lastEverFor(ex)}
                                                    onShowHistory={
                                                        ex.timed
                                                            ? undefined
                                                            : () =>
                                                                  setHistoryFor(
                                                                      {
                                                                          key: exerciseKeyFor(
                                                                              ex,
                                                                          ),
                                                                          name: ex.name,
                                                                      },
                                                                  )
                                                    }
                                                    showRestTimer={
                                                        i ===
                                                            block.length - 1 &&
                                                        !asCircuit
                                                    }
                                                    inCircuit={asCircuit}
                                                    showActions={!isOfflineData}
                                                    busy={busy}
                                                    done={doneExerciseIds.has(
                                                        ex.id,
                                                    )}
                                                    onToggleDone={() =>
                                                        toggleDone(ex.id)
                                                    }
                                                    onOpen={() =>
                                                        setOpenExerciseId(ex.id)
                                                    }
                                                    onReplace={() =>
                                                        setPicker({
                                                            mode: 'replace',
                                                            exercise: ex,
                                                        })
                                                    }
                                                    onDelete={() =>
                                                        setPendingDelete({
                                                            kind: 'exercise',
                                                            id: ex.id,
                                                            name: ex.name,
                                                        })
                                                    }
                                                />
                                            );
                                        });

                                        return (
                                            <SortableItem
                                                key={blockId(block)}
                                                id={blockId(block)}
                                                label={
                                                    block.length === 1
                                                        ? block[0].name
                                                        : comboGroupLabel(
                                                              block.length,
                                                              block[0]
                                                                  .group_technique,
                                                          )
                                                }
                                                disabled={
                                                    isOfflineData ||
                                                    exerciseBlocks.length < 2
                                                }
                                                topSlot={renderMarkToggle(
                                                    block,
                                                )}
                                            >
                                                {block.length === 1 ? (
                                                    rows[0]
                                                ) : (
                                                    <div
                                                        className={s.groupBlock}
                                                    >
                                                        {isOfflineData ||
                                                        !block[0].group_id ? (
                                                            <span
                                                                className={
                                                                    s.groupLabel
                                                                }
                                                            >
                                                                {comboGroupLabel(
                                                                    block.length,
                                                                    block[0]
                                                                        .group_technique,
                                                                )}{' '}
                                                                —{' '}
                                                                {blockRestLabel(
                                                                    circuit,
                                                                    blockRecoverySeconds(
                                                                        block,
                                                                    ),
                                                                )}
                                                            </span>
                                                        ) : (
                                                            <GroupHeader
                                                                size={
                                                                    block.length
                                                                }
                                                                technique={
                                                                    block[0]
                                                                        .group_technique
                                                                }
                                                                busy={busy}
                                                                onChange={(v) =>
                                                                    void changeGroupTechnique(
                                                                        block[0]
                                                                            .group_id!,
                                                                        v,
                                                                    )
                                                                }
                                                                recoverySeconds={blockRecoverySeconds(
                                                                    block,
                                                                )}
                                                                onChangeRecovery={(
                                                                    secs,
                                                                ) =>
                                                                    void changeGroupRecovery(
                                                                        block[0]
                                                                            .group_id!,
                                                                        secs,
                                                                    )
                                                                }
                                                                onUngroup={() =>
                                                                    void ungroup(
                                                                        block[0]
                                                                            .group_id!,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                        {/* Antes dos exercícios:
                                                            embaixo, o "Iniciar
                                                            circuito" só aparecia
                                                            depois de rolar. */}
                                                        {asCircuit && (
                                                            <CircuitTimer
                                                                key={`${circuitEpoch}:${JSON.stringify(
                                                                    circuit,
                                                                )}`}
                                                                ref={(h) => {
                                                                    const k =
                                                                        blockId(
                                                                            block,
                                                                        );
                                                                    if (h)
                                                                        circuitTimers.current.set(
                                                                            k,
                                                                            h,
                                                                        );
                                                                    else
                                                                        circuitTimers.current.delete(
                                                                            k,
                                                                        );
                                                                }}
                                                                exercises={
                                                                    circuit
                                                                }
                                                                recoverySeconds={blockRecoverySeconds(
                                                                    block,
                                                                )}
                                                                storageKey={circuitStorageKey(
                                                                    selectedTraining.id,
                                                                    block,
                                                                )}
                                                                onComplete={({
                                                                    reopened,
                                                                }) =>
                                                                    markCircuitDone(
                                                                        block.map(
                                                                            (
                                                                                e,
                                                                            ) =>
                                                                                e.id,
                                                                        ),
                                                                        reopened,
                                                                    )
                                                                }
                                                                doneAction={
                                                                    <Button
                                                                        variant="primary"
                                                                        fullWidth
                                                                        leftIcon={
                                                                            <FiCheck />
                                                                        }
                                                                        onClick={() =>
                                                                            setLoggerOpen(
                                                                                true,
                                                                            )
                                                                        }
                                                                    >
                                                                        Registrar
                                                                        treino
                                                                    </Button>
                                                                }
                                                            />
                                                        )}
                                                        {rows}
                                                    </div>
                                                )}
                                            </SortableItem>
                                        );
                                    })}
                                    {selectedExercises.length === 0 && (
                                        <p className={s.empty}>
                                            Nenhum exercício prescrito neste
                                            treino.
                                        </p>
                                    )}
                                </SortableList>

                                {!isOfflineData &&
                                    markedExerciseIds.length >= 2 && (
                                        <div
                                            className={s.groupBar}
                                            role="region"
                                            aria-label="Agrupar exercícios marcados"
                                        >
                                            <span className={s.groupBarCount}>
                                                {markedExerciseIds.length}{' '}
                                                marcados — agrupar como
                                            </span>
                                            <select
                                                value={effectiveGroupTechnique}
                                                onChange={(e) =>
                                                    setGroupTechnique(
                                                        e.target.value,
                                                    )
                                                }
                                                className="form-control form-control-sm"
                                                aria-label="Agrupar os marcados como"
                                            >
                                                <option value="">
                                                    Bloco sem tipo definido
                                                </option>
                                                {GROUP_TECHNIQUE_CATALOG.map(
                                                    (gt) => (
                                                        <option
                                                            key={gt.value}
                                                            value={gt.value}
                                                            disabled={
                                                                !isGroupTechniqueValidForSize(
                                                                    gt.value,
                                                                    markedExerciseIds.length,
                                                                )
                                                            }
                                                        >
                                                            {gt.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            <div className={s.groupBarActions}>
                                                <button
                                                    type="button"
                                                    className={s.btnBack}
                                                    onClick={() =>
                                                        setSelectedExerciseIds(
                                                            new Set(),
                                                        )
                                                    }
                                                >
                                                    Limpar
                                                </button>
                                                <button
                                                    type="button"
                                                    className={s.btnAdd}
                                                    onClick={() =>
                                                        void groupMarked()
                                                    }
                                                    disabled={busy}
                                                >
                                                    <FiLink /> Agrupar
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                <WeekCompletionSummary
                                    completions={weekCompletions([
                                        ...logs,
                                        ...queuedCompletions,
                                    ])}
                                    trainingRef={selectedTraining.reference}
                                    skipped={weekSkips(logs)}
                                    onUndo={undoCompletion}
                                />
                                <div className={s.finishBar}>
                                    <button
                                        type="button"
                                        className={s.btnFinish}
                                        onClick={() => setLoggerOpen(true)}
                                        disabled={
                                            selectedExercises.length === 0
                                        }
                                    >
                                        <FiCheck />{' '}
                                        {selectedDone
                                            ? 'Registrar novamente'
                                            : 'Finalizar treino'}
                                    </button>
                                </div>
                                {selectedDone && (
                                    <p
                                        className={s.empty}
                                        style={{ marginTop: 'var(--space-2)' }}
                                    >
                                        O treino “{labelOf(selectedTraining)}”
                                        já consta como feito nesta semana. Um
                                        novo registro para a mesma data é
                                        recusado pelo servidor — use outro dia
                                        ou outro treino.
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>

            {openExerciseView && (
                <ExerciseDetailCard
                    exercise={openExerciseView.exercise}
                    onClose={() => setOpenExerciseId(null)}
                    nextInGroup={nextInSameGroup(
                        openExerciseView.exercise,
                        openExerciseView.siblings,
                    )}
                    onSelectExercise={(exercise) =>
                        setOpenExerciseId(exercise.id)
                    }
                    onStartCircuit={
                        openCircuitKey
                            ? () => {
                                  circuitTimers.current
                                      .get(openCircuitKey)
                                      ?.start();
                                  setOpenExerciseId(null);
                              }
                            : undefined
                    }
                    // readOnly: anotações e registro de carga do card são
                    // "/me/..." — do usuário logado, o personal. A prescrição
                    // do aluno sai pelos callbacks e pelo editor abaixo.
                    readOnly
                    onPrescribeSeries={(patch) =>
                        patchExercise(openExerciseView.raw.id, patch)
                    }
                    onPrescribeWeight={(weightKg) =>
                        patchExercise(openExerciseView.raw.id, {
                            load_kg: weightKg > 0 ? weightKg : undefined,
                        })
                    }
                    editor={
                        <ExerciseInlineEditor
                            // Um editor por exercício: navegar dentro do
                            // bi-set não pode levar o rascunho do anterior.
                            key={openExerciseView.raw.id}
                            exercise={openExerciseView.raw}
                            onSave={(patch) =>
                                patchExercise(openExerciseView.raw.id, patch)
                            }
                        />
                    }
                    // Trocar grava na hora e não entra na fila offline (ver
                    // trainingEditPatch.ts): sem rede, sem o botão.
                    onReplace={
                        isOfflineData
                            ? undefined
                            : () =>
                                  setPicker({
                                      mode: 'replace',
                                      exercise: openExerciseView.raw,
                                  })
                    }
                    // Mesmo "feito" do círculo da lista: marcar aqui aparece
                    // lá, e vice-versa.
                    done={doneExerciseIds.has(openExerciseView.raw.id)}
                    onToggleDone={() => toggleDone(openExerciseView.raw.id)}
                    onShowHistory={() =>
                        setHistoryFor({
                            key: exerciseKeyFor(openExerciseView.raw),
                            name: openExerciseView.raw.name,
                        })
                    }
                />
            )}

            {historyFor && (
                <ExerciseLoadHistoryModal
                    open={!!historyFor}
                    onClose={() => setHistoryFor(null)}
                    exerciseKey={historyFor.key}
                    exerciseName={historyFor.name}
                    studentId={studentId}
                />
            )}

            {picker?.mode === 'add' && (
                <Modal
                    open
                    onClose={() => setPicker(null)}
                    title={`Adicionar ao treino “${selectedTraining ? labelOf(selectedTraining) : ''}”`}
                >
                    <ExercisePicker
                        onPickMany={(items, groupTechnique) =>
                            void addExercises(items, groupTechnique)
                        }
                        onClose={() => setPicker(null)}
                    />
                </Modal>
            )}
            {picker?.mode === 'replace' && (
                <ReplaceExerciseModal
                    current={picker.exercise}
                    onConfirm={(item) =>
                        void replaceExercise(picker.exercise.id, item)
                    }
                    onClose={() => setPicker(null)}
                />
            )}

            {pendingDelete && (
                <Modal
                    open
                    onClose={() => setPendingDelete(null)}
                    title={
                        pendingDelete.kind === 'training'
                            ? 'Excluir treino?'
                            : 'Excluir exercício?'
                    }
                    footer={
                        <div className={s.confirmActions}>
                            <button
                                type="button"
                                className={s.btnBack}
                                onClick={() => setPendingDelete(null)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className={s.btnDanger}
                                onClick={() => void confirmDelete()}
                            >
                                <FiX /> Excluir
                            </button>
                        </div>
                    }
                >
                    <p className={s.confirmText}>
                        {pendingDelete.kind === 'training' ? (
                            <>
                                <strong>{pendingDelete.name}</strong> e todos os
                                exercícios dele saem do plano do aluno. O que
                                ele já registrou continua no histórico, mas o
                                treino deixa de aparecer para ele.
                            </>
                        ) : (
                            <>
                                <strong>{pendingDelete.name}</strong> sai do
                                treino “
                                {selectedTraining
                                    ? labelOf(selectedTraining)
                                    : ''}
                                ” do aluno. As cargas que ele já registrou
                                continuam no histórico, mas o exercício deixa de
                                aparecer no treino.
                            </>
                        )}
                    </p>
                </Modal>
            )}

            {loggerOpen && cycle && selectedTraining && (
                <WorkoutLogger
                    studentId={studentId}
                    planningId={macro.id}
                    mesocycle={cycle.meso}
                    microcycle={cycle.micro}
                    training={selectedTraining}
                    circuitDoneBlockKeys={circuitDoneKeys}
                    assisted
                    studentName={studentName || undefined}
                    onClose={() => setLoggerOpen(false)}
                    onComplete={() => {
                        setLoggerOpen(false);
                        forgetDone();
                        showSuccess('Treino registrado no histórico do aluno.');
                        void loadLogs();
                    }}
                    onQueued={(info) => {
                        setLoggerOpen(false);
                        forgetDone();
                        setQueuedCompletions((prev) => [
                            ...prev,
                            {
                                training_ref: selectedTraining.reference,
                                status: 'completed',
                                client_completed_at: new Date().toISOString(),
                            },
                        ]);
                        // Recorde do aluno no atendimento, contra o histórico
                        // que a tela já carregou — sem esperar a sincronização.
                        const records = detectNewRecords(
                            info?.performed ?? [],
                            loadHistory,
                        );
                        const recordText = records.length
                            ? ` Novo recorde${records.length > 1 ? 's' : ''}: ${records
                                  .map((r) =>
                                      r.kind === 'reps'
                                          ? `${r.name} (${r.current} reps)`
                                          : `${r.name} (${formatKg(r.topLoadKg)} kg × ${r.topReps})`,
                                  )
                                  .join(', ')}.`
                            : '';
                        // Sem rede o registro não some: fica na fila local e
                        // sai sozinho quando a internet voltar. Dizer isso é o
                        // que impede o personal de registrar de novo "porque
                        // não apareceu".
                        showSuccess(
                            `Treino guardado neste aparelho — será enviado ao histórico do aluno assim que houver internet.${recordText}`,
                        );
                    }}
                />
            )}
        </div>
    );
}

function toCircuitExercise(ex: ExerciseResponse): CircuitExercise {
    return {
        name: ex.name,
        series: ex.series ?? [],
        timed: ex.timed,
        series_label: ex.series_label,
        rest: ex.rest_seconds,
        secondsPerRep: secondsPerRepFromText(ex.comments),
        ...circuitMethodFromText(ex.comments, ex.timed),
        side: sideNote(ex),
    };
}

/** Cabeçalho de um bi-set/tri-set na tela de edição: troca a variante do
 * bloco ou o desfaz. Só existe aqui (personal, online) — o aluno vê o rótulo
 * fixo. */
function GroupHeader({
    size,
    technique,
    busy,
    onChange,
    onUngroup,
    recoverySeconds,
    onChangeRecovery,
}: {
    size: number;
    technique?: string;
    busy: boolean;
    onChange: (value: string) => void;
    onUngroup: () => void;
    /** Recuperação do circuito (tabata) — gravada no plano, o aluno segue. */
    recoverySeconds: number;
    onChangeRecovery: (seconds: number) => void;
}) {
    return (
        <div className={s.groupHeader}>
            <select
                value={technique ?? ''}
                onChange={(e) => onChange(e.target.value)}
                disabled={busy}
                className="form-control form-control-sm"
                aria-label="Tipo de agrupamento do bloco"
            >
                <option value="">
                    {comboGroupLabel(size)} (sem tipo definido)
                </option>
                {GROUP_TECHNIQUE_CATALOG.map((gt) => (
                    <option
                        key={gt.value}
                        value={gt.value}
                        disabled={!isGroupTechniqueValidForSize(gt.value, size)}
                    >
                        {gt.label}
                    </option>
                ))}
            </select>
            <GroupRecoverySelect
                value={recoverySeconds}
                onChange={onChangeRecovery}
                disabled={busy}
                className="form-control form-control-sm"
            />
            <button
                type="button"
                className={s.btnBack}
                onClick={onUngroup}
                disabled={busy}
                title="Separar os exercícios deste bloco"
            >
                Desagrupar
            </button>
            <span className={s.groupLabel}>
                {recoverySeconds > 0
                    ? `${recoverySeconds} s de recuperação entre os exercícios`
                    : 'Sem pausa entre os exercícios'}
            </span>
        </div>
    );
}
