'use client';

import React, { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import Modal from '@/components/system/Modal';
import { getUsers, type UserListItem } from '@/libs/adminService';
import { grantStoreProgram, type AdminStoreProgram } from '@/libs/storeService';
import s from './AdminStore.module.css';

/** Quantos alunos a busca mostra de uma vez. */
const MAX_RESULTS = 30;

function normalize(v: string): string {
    return v
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function grantError(err: unknown): string {
    // Sem resposta, o servidor pode ter entregado: repetir às cegas daria o
    // plano duas vezes ao aluno.
    if (!isAxiosError(err) || !err.response) {
        return 'sem resposta do servidor. Confira se o plano entrou na conta antes de repetir.';
    }
    return (
        (err.response.data as { error?: string } | undefined)?.error ||
        'não foi possível entregar.'
    );
}

/**
 * Cortesia: entrega um programa publicado a um ou mais alunos, sem cobrança e
 * sem contar venda. O servidor entrega um aluno por vez; quem falhar continua
 * marcado, e quem já recebeu não pode ser marcado de novo nesta janela.
 *
 * Monte só com a janela aberta (com key por programa): o estado nasce limpo.
 */
export default function GrantProgramModal({
    program,
    onClose,
}: {
    program: AdminStoreProgram;
    onClose: () => void;
}) {
    const [students, setStudents] = useState<UserListItem[] | null>(null);
    const [loadError, setLoadError] = useState('');
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<UserListItem[]>([]);
    const [delivered, setDelivered] = useState<UserListItem[]>([]);
    const [failures, setFailures] = useState<
        { student: UserListItem; message: string }[]
    >([]);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let alive = true;
        getUsers()
            .then((users) => {
                if (!alive) return;
                setStudents(
                    users
                        .filter(
                            (u) =>
                                u.role === 'student' && u.email && !u.suspended,
                        )
                        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
                );
            })
            .catch(() => {
                if (alive) setLoadError('Não foi possível carregar os alunos.');
            });
        return () => {
            alive = false;
        };
    }, []);

    const q = normalize(query);
    const matches = (students ?? []).filter(
        (u) => normalize(u.name).includes(q) || normalize(u.email).includes(q),
    );
    const isSelected = (id: string) => selected.some((u) => u.id === id);
    const wasDelivered = (id: string) => delivered.some((u) => u.id === id);

    const toggle = (student: UserListItem) =>
        setSelected((prev) =>
            prev.some((u) => u.id === student.id)
                ? prev.filter((u) => u.id !== student.id)
                : [...prev, student],
        );

    // Fechar no meio esconderia de quem está entregando o que falhou.
    const close = () => {
        if (!busy) onClose();
    };

    const submit = async () => {
        setBusy(true);
        setFailures([]);
        const failed: { student: UserListItem; message: string }[] = [];
        for (const student of selected) {
            try {
                await grantStoreProgram(program.id, student.email);
                setDelivered((prev) => [...prev, student]);
            } catch (err) {
                failed.push({ student, message: grantError(err) });
            }
        }
        setFailures(failed);
        setSelected(failed.map((f) => f.student));
        setBusy(false);
    };

    return (
        <Modal
            open
            onClose={close}
            closeOnBackdrop={false}
            title={`Dar cortesia: ${program.listing.title}`}
            footer={
                <>
                    <button
                        type="button"
                        className={s.btnGhost}
                        disabled={busy}
                        onClick={close}
                    >
                        Fechar
                    </button>
                    <button
                        type="button"
                        className={s.btnPrimary}
                        disabled={busy || selected.length === 0}
                        onClick={() => void submit()}
                    >
                        {busy
                            ? 'Entregando…'
                            : selected.length > 1
                              ? `Dar cortesia a ${selected.length} alunos`
                              : 'Dar cortesia'}
                    </button>
                </>
            }
        >
            <div className={s.form}>
                <p className={s.hint}>
                    O programa entra na hora em Meus treinos, sem cobrança e sem
                    contar como venda. Se o aluno não tem personal, o plano
                    ativo dele é concluído e dá lugar a este; se tem, este entra
                    como mais um plano ativo.
                </p>
                {delivered.length > 0 && (
                    <div className={s.okMsg} role="status">
                        Cortesia entregue a{' '}
                        {delivered.map((u) => u.name || u.email).join(', ')}.
                    </div>
                )}
                {failures.length > 0 && (
                    <div className={s.errorMsg} role="alert">
                        {failures.map((f) => (
                            <p key={f.student.id} className={s.issueBlock}>
                                {f.student.name || f.student.email}: {f.message}
                            </p>
                        ))}
                    </div>
                )}
                {selected.length > 0 && (
                    <p className={s.issue}>
                        <strong>Selecionados:</strong>{' '}
                        {selected.map((u) => u.name || u.email).join(', ')}
                    </p>
                )}
                <label className={s.field}>
                    <span className={s.label}>Buscar aluno</span>
                    <input
                        type="search"
                        className={s.input}
                        value={query}
                        placeholder="Nome ou e-mail"
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </label>
                {loadError ? (
                    <div className={s.errorMsg} role="alert">
                        {loadError}
                    </div>
                ) : students === null ? (
                    <p className={s.hint}>Carregando…</p>
                ) : matches.length === 0 ? (
                    <p className={s.hint}>Nenhum aluno encontrado.</p>
                ) : (
                    <>
                        <ul className={s.list}>
                            {matches.slice(0, MAX_RESULTS).map((u) => (
                                <li key={u.id}>
                                    <label className={s.studentOption}>
                                        <input
                                            type="checkbox"
                                            checked={isSelected(u.id)}
                                            disabled={
                                                busy || wasDelivered(u.id)
                                            }
                                            onChange={() => toggle(u)}
                                        />
                                        <span className={s.studentText}>
                                            <span className={s.itemTitle}>
                                                {u.name || 'Sem nome'}
                                            </span>
                                            <span className={s.meta}>
                                                {u.email}
                                                {wasDelivered(u.id) &&
                                                    ' · já recebeu agora'}
                                            </span>
                                        </span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                        {matches.length > MAX_RESULTS && (
                            <p className={s.hint}>
                                Mostrando {MAX_RESULTS} de {matches.length}{' '}
                                alunos. Busque pelo nome ou e-mail para achar os
                                outros.
                            </p>
                        )}
                    </>
                )}
            </div>
        </Modal>
    );
}
