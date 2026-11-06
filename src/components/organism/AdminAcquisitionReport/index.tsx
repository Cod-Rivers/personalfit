'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FiDownload, FiUserPlus } from 'react-icons/fi';
import {
    type AcquisitionCounts,
    type AcquisitionReport,
    getAcquisitionReport,
} from '@/libs/adminService';
import { ymd } from '@/libs/periodPresets';
import s from './AdminAcquisitionReport.module.css';

/**
 * Cadastros e ativação por origem (acquisition_ref), semana a semana —
 * Lancamento/06_METRICAS_E_ROTINA.md §1, item -54 passo 3. Mede qualquer
 * campanha só pelo link (?ref=meta_c1_a2), sem pixel.
 */

type Period = '4' | '8' | '12' | 'custom';

const PERIODS: { value: Period; label: string }[] = [
    { value: '4', label: 'Últimas 4 semanas' },
    { value: '8', label: 'Últimas 8 semanas' },
    { value: '12', label: 'Últimas 12 semanas' },
    { value: 'custom', label: 'Personalizado' },
];

/** O servidor arredonda para semanas inteiras (segunda a domingo). */
function lastWeeks(n: number): { from: string; to: string } {
    const to = new Date();
    const from = new Date(to);
    from.setDate(from.getDate() - 7 * (n - 1));
    return { from: ymd(from), to: ymd(to) };
}

const ALL = '__all__';
const NO_REF = '';

export function refLabel(ref: string): string {
    return ref === NO_REF ? 'Sem ref' : ref;
}

/** "02/11 a 08/11": a semana começa na segunda. */
export function weekLabel(monday: string): string {
    const [y, m, d] = monday.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    const end = new Date(y, m - 1, d + 6);
    const f = (x: Date) =>
        `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}`;
    return `${f(start)} a ${f(end)}`;
}

/** Ativados ÷ cadastros já fechados (sem os que ainda estão na janela). */
export function activationRate(c: AcquisitionCounts): string {
    const closed = c.personal_signups - c.personals_pending;
    if (closed <= 0) return '—';
    return `${Math.round((c.personals_activated / closed) * 100)}%`;
}

const EMPTY: AcquisitionCounts = {
    personal_signups: 0,
    student_signups: 0,
    personals_activated: 0,
    personals_pending: 0,
};

function add(a: AcquisitionCounts, b: AcquisitionCounts): AcquisitionCounts {
    return {
        personal_signups: a.personal_signups + b.personal_signups,
        student_signups: a.student_signups + b.student_signups,
        personals_activated: a.personals_activated + b.personals_activated,
        personals_pending: a.personals_pending + b.personals_pending,
    };
}

function downloadCsv(report: AcquisitionReport) {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const header = [
        'Semana (segunda)',
        'Origem (ref)',
        'Personais cadastrados',
        'Personais ativados',
        'Em andamento',
        'Alunos cadastrados',
    ];
    const lines = report.cells.map((c) =>
        [
            c.week,
            refLabel(c.ref),
            c.personal_signups,
            c.personals_activated,
            c.personals_pending,
            c.student_signups,
        ]
            .map(esc)
            .join(';'),
    );
    const blob = new Blob(['﻿' + [header.map(esc).join(';'), ...lines].join('\n')], {
        type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadastros-por-origem_${report.from}_${report.to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

export default function AdminAcquisitionReport() {
    const [period, setPeriod] = useState<Period>('8');
    const [range, setRange] = useState(() => lastWeeks(8));
    const [origin, setOrigin] = useState(ALL);
    const [report, setReport] = useState<AcquisitionReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async (from: string, to: string) => {
        setLoading(true);
        setError('');
        try {
            setReport(await getAcquisitionReport({ from, to }));
        } catch {
            setError('Não foi possível carregar o relatório. Tente de novo.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (range.from && range.to) void load(range.from, range.to);
    }, [range, load]);

    const changePeriod = (p: Period) => {
        setPeriod(p);
        if (p !== 'custom') setRange(lastWeeks(Number(p)));
    };

    // Com uma origem escolhida, as semanas saem das células semana × origem.
    const weeks = useMemo(() => {
        if (!report) return [];
        if (origin === ALL) return report.weeks;
        return report.weeks.map((w) => {
            const cell = report.cells.find((c) => c.week === w.week && c.ref === origin);
            return { ...w, ...(cell ? add(EMPTY, cell) : EMPTY) };
        });
    }, [report, origin]);

    const totals = useMemo(() => {
        if (!report) return EMPTY;
        if (origin === ALL) return report.summary;
        return report.refs.find((r) => r.ref === origin) ?? EMPTY;
    }, [report, origin]);

    const windowDays = report?.activation_window_days ?? 14;

    return (
        <section className={s.container} aria-labelledby="acq-title">
            <div className={s.header}>
                <h2 id="acq-title" className={s.title}>
                    <FiUserPlus aria-hidden="true" /> Cadastros e ativação
                </h2>
                {report && report.cells.length > 0 && (
                    <button type="button" className={s.btnGhost} onClick={() => downloadCsv(report)}>
                        <FiDownload aria-hidden="true" /> Baixar CSV
                    </button>
                )}
            </div>
            <p className={s.hint}>
                Cadastros pela origem do link (<code>?ref=</code>), semana a semana. Um personal
                está <strong>ativado</strong> quando um aluno dele conclui o primeiro treino em até{' '}
                {windowDays} dias do cadastro; a ativação conta na semana do cadastro. Quem se cadastrou
                há menos de {windowDays} dias e ainda não ativou fica <strong>em andamento</strong> e
                não entra na taxa. Contas excluídas não aparecem.
            </p>

            <div className={s.filters}>
                <label className={s.field}>
                    <span className={s.fieldLabel}>Período</span>
                    <select
                        className={s.input}
                        value={period}
                        onChange={(e) => changePeriod(e.target.value as Period)}
                    >
                        {PERIODS.map((p) => (
                            <option key={p.value} value={p.value}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </label>
                {period === 'custom' && (
                    <>
                        <label className={s.field}>
                            <span className={s.fieldLabel}>De</span>
                            <input
                                type="date"
                                className={s.input}
                                value={range.from}
                                onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))}
                            />
                        </label>
                        <label className={s.field}>
                            <span className={s.fieldLabel}>Até</span>
                            <input
                                type="date"
                                className={s.input}
                                value={range.to}
                                onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))}
                            />
                        </label>
                    </>
                )}
                <label className={s.field}>
                    <span className={s.fieldLabel}>Origem</span>
                    <select
                        className={s.input}
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                    >
                        <option value={ALL}>Todas</option>
                        {report?.refs.map((r) => (
                            <option key={r.ref} value={r.ref}>
                                {refLabel(r.ref)}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            {report && (
                <p className={s.rangeNote}>
                    Semanas inteiras de {weekLabel(report.from).slice(0, 5)} a{' '}
                    {report.to.split('-').reverse().slice(0, 2).join('/')}.
                </p>
            )}

            {error && (
                <p className={s.errorMsg} role="alert">
                    {error}
                </p>
            )}
            {loading && !report && <p className={s.loading}>Carregando…</p>}

            {report && (
                <div className={loading ? s.refreshing : undefined} aria-busy={loading}>
                    <div className={s.kpis}>
                        <div className={s.kpi}>
                            <p className={s.kpiLabel}>Personais cadastrados</p>
                            <p className={s.kpiValue}>{totals.personal_signups}</p>
                        </div>
                        <div className={s.kpi}>
                            <p className={s.kpiLabel}>Personais ativados</p>
                            <p className={s.kpiValue}>{totals.personals_activated}</p>
                            <p className={s.kpiSub}>Taxa: {activationRate(totals)} (meta 40%)</p>
                        </div>
                        <div className={s.kpi}>
                            <p className={s.kpiLabel}>Em andamento</p>
                            <p className={s.kpiValue}>{totals.personals_pending}</p>
                        </div>
                        <div className={s.kpi}>
                            <p className={s.kpiLabel}>Alunos cadastrados</p>
                            <p className={s.kpiValue}>{totals.student_signups}</p>
                        </div>
                        {origin === ALL && (
                            <div className={s.kpi}>
                                <p className={s.kpiLabel}>Treinos concluídos</p>
                                <p className={s.kpiValue}>{report.workouts_completed}</p>
                                <p className={s.kpiSub}>Todas as origens</p>
                            </div>
                        )}
                    </div>

                    <div className={s.card}>
                        <h3 className={s.cardTitle}>Por semana</h3>
                        <div className={s.tableWrap}>
                            <table className={s.table}>
                                <thead>
                                    <tr>
                                        <th scope="col">Semana</th>
                                        <th scope="col" className={s.num}>Personais</th>
                                        <th scope="col" className={s.num}>Ativados</th>
                                        <th scope="col" className={s.num}>Taxa</th>
                                        <th scope="col" className={s.num}>Em andamento</th>
                                        <th scope="col" className={s.num}>Alunos</th>
                                        {origin === ALL && (
                                            <th scope="col" className={s.num}>Treinos concluídos</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {weeks.map((w) => (
                                        <tr key={w.week}>
                                            <th scope="row" className={s.rowHead}>
                                                {weekLabel(w.week)}
                                            </th>
                                            <td className={s.num}>{w.personal_signups}</td>
                                            <td className={s.num}>{w.personals_activated}</td>
                                            <td className={s.num}>{activationRate(w)}</td>
                                            <td className={s.num}>{w.personals_pending}</td>
                                            <td className={s.num}>{w.student_signups}</td>
                                            {origin === ALL && (
                                                <td className={s.num}>{w.workouts_completed}</td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className={s.card}>
                        <h3 className={s.cardTitle}>Por origem</h3>
                        {report.refs.length === 0 ? (
                            <p className={s.empty}>Nenhum cadastro no período.</p>
                        ) : (
                            <div className={s.tableWrap}>
                                <table className={s.table}>
                                    <thead>
                                        <tr>
                                            <th scope="col">Origem</th>
                                            <th scope="col" className={s.num}>Personais</th>
                                            <th scope="col" className={s.num}>Ativados</th>
                                            <th scope="col" className={s.num}>Taxa</th>
                                            <th scope="col" className={s.num}>Em andamento</th>
                                            <th scope="col" className={s.num}>Alunos</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.refs.map((r) => (
                                            <tr key={r.ref}>
                                                <th scope="row" className={s.rowHead}>
                                                    {r.ref === NO_REF ? (
                                                        <span className={s.muted}>Sem ref</span>
                                                    ) : (
                                                        <code>{r.ref}</code>
                                                    )}
                                                </th>
                                                <td className={s.num}>{r.personal_signups}</td>
                                                <td className={s.num}>{r.personals_activated}</td>
                                                <td className={s.num}>{activationRate(r)}</td>
                                                <td className={s.num}>{r.personals_pending}</td>
                                                <td className={s.num}>{r.student_signups}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
