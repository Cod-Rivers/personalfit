'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { Api } from '@/libs/api';
import { useRouter } from 'next/navigation';
import Modal from '@/components/system/Modal';
import StudentPlusCard from '@/components/features/StudentPlusCard';
import ProPlanCard from '@/components/features/ProPlanCard';

interface UserData {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    cpf?: string;
    role?: string;
    has_personal?: boolean;
}

export default function MinhaContaPage() {
    const router = useRouter();
    const [user, setUser] = useState<UserData>({});
    const [showConfirm, setShowConfirm] = useState(false);
    const [showUnlink, setShowUnlink] = useState(false);
    const [unlinking, setUnlinking] = useState(false);
    const [unlinkError, setUnlinkError] = useState('');
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState('');
    const [exportError, setExportError] = useState('');
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editError, setEditError] = useState('');
    const [editForm, setEditForm] = useState({
        name: '',
        email: '',
        phone: '',
    });
    // Trocar o e-mail exige a senha atual: com o e-mail na mão, quem pegasse
    // uma sessão aberta pedia a redefinição de senha e ficava com a conta.
    const [currentPassword, setCurrentPassword] = useState('');
    const emailChanged =
        editing &&
        editForm.email.trim().toLowerCase() !==
            (user.email || '').trim().toLowerCase();

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (!stored) {
            router.push('/');
            return;
        }
        setUser(JSON.parse(stored));
    }, [router]);

    const handleDeleteAccount = async () => {
        setLoading(true);
        setError('');
        try {
            await Api.delete('/me');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            router.push('/');
        } catch {
            setError('Erro ao excluir conta. Tente novamente.');
            setLoading(false);
        }
    };

    // O aluno sai do personal: o vínculo acaba, a conta e os treinos ficam.
    const handleUnlink = async () => {
        setUnlinking(true);
        setUnlinkError('');
        try {
            await Api.delete('/students/unlink');
            const updatedUser = { ...user, has_personal: false };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setShowUnlink(false);
            router.push('/meus-treinos');
        } catch {
            setUnlinkError('Não foi possível desvincular. Tente novamente.');
        } finally {
            setUnlinking(false);
        }
    };

    const handleStartEdit = () => {
        setEditForm({
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
        });
        setEditError('');
        setCurrentPassword('');
        setEditing(true);
    };

    const handleSaveProfile = async () => {
        if (emailChanged && !currentPassword) {
            setEditError('Informe sua senha atual para trocar o e-mail.');
            return;
        }
        setSaving(true);
        setEditError('');
        try {
            const res = await Api.patch('/me', {
                name: editForm.name,
                email: editForm.email,
                phone: editForm.phone,
                ...(emailChanged ? { current_password: currentPassword } : {}),
            });
            const updatedUser = { ...user, ...res.data };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setCurrentPassword('');
            setEditing(false);
        } catch (err: unknown) {
            const response = (
                err as
                    | {
                          response?: {
                              status?: number;
                              data?: { error?: string };
                          };
                      }
                    | undefined
            )?.response;
            const status = response?.status;
            if (status === 409) {
                setEditError('Este e-mail já está em uso por outra conta.');
            } else if (
                status === 400 &&
                response?.data?.error?.includes('senha atual')
            ) {
                setEditError('Senha atual incorreta.');
            } else if (status === 400) {
                setEditError(
                    'Dados inválidos. Verifique os campos e tente novamente.',
                );
            } else {
                setEditError(
                    'Erro ao salvar suas informações. Tente novamente.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleExportData = async () => {
        setExporting(true);
        setExportError('');
        try {
            const res = await Api.get('/me/export', { responseType: 'blob' });
            const blob = new Blob([res.data], { type: 'application/json' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'meus-dados-venafit.json';
            link.click();
            URL.revokeObjectURL(link.href);
        } catch {
            setExportError('Erro ao baixar seus dados. Tente novamente.');
        } finally {
            setExporting(false);
        }
    };

    const homeRoute = user.role === 'personal' ? '/personal' : '/meus-treinos';

    return (
        <>
            <div className="container py-5" style={{ maxWidth: 600 }}>
                <button
                    className="btn btn-outline-secondary btn-sm mb-4 d-inline-flex align-items-center gap-2"
                    onClick={() => router.push(homeRoute)}
                >
                    <FiArrowLeft /> Voltar
                </button>
                <h1 className="mb-1 fw-bold">Minha Conta</h1>
                <p className="text-secondary mb-4">
                    Gerencie os dados da sua conta. Veja também nossa{' '}
                    <Link href="/politica-privacidade">
                        Política de Privacidade
                    </Link>{' '}
                    e os <Link href="/termos-de-uso">Termos de Uso</Link>.
                </p>

                {/* Dados do perfil — retificação (Art. 18, III LGPD) */}
                <div className="card mb-4">
                    <div className="card-header fw-semibold d-flex justify-content-between align-items-center">
                        Informações pessoais
                        {!editing && (
                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={handleStartEdit}
                            >
                                Editar
                            </button>
                        )}
                    </div>
                    {!editing ? (
                        <ul className="list-group list-group-flush">
                            {/* gap + text-end: com nome longo o valor quebrava
                                colado no rótulo ("NomeCarlos..."). */}
                            <li className="list-group-item d-flex justify-content-between gap-3">
                                <span className="text-secondary">Nome</span>
                                <span className="text-end text-break">{user.name || '—'}</span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between gap-3">
                                <span className="text-secondary">E-mail</span>
                                <span className="text-end text-break">{user.email || '—'}</span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between gap-3">
                                <span className="text-secondary">Telefone</span>
                                <span className="text-end text-break">{user.phone || '—'}</span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between gap-3">
                                <span className="text-secondary">CPF</span>
                                <span className="text-end text-break">{user.cpf || '—'}</span>
                            </li>
                        </ul>
                    ) : (
                        <div className="card-body">
                            {editError && (
                                <div className="alert alert-danger py-2">
                                    {editError}
                                </div>
                            )}
                            <div className="mb-3">
                                <label
                                    htmlFor="edit-name"
                                    className="form-label text-secondary"
                                >
                                    Nome
                                </label>
                                <input
                                    id="edit-name"
                                    className="form-control"
                                    value={editForm.name}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            name: e.target.value,
                                        })
                                    }
                                    disabled={saving}
                                />
                            </div>
                            <div className="mb-3">
                                <label
                                    htmlFor="edit-email"
                                    className="form-label text-secondary"
                                >
                                    E-mail
                                </label>
                                <input
                                    id="edit-email"
                                    type="email"
                                    className="form-control"
                                    value={editForm.email}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            email: e.target.value,
                                        })
                                    }
                                    disabled={saving}
                                />
                            </div>
                            {emailChanged && (
                                <div className="mb-3">
                                    <label
                                        htmlFor="edit-current-password"
                                        className="form-label text-secondary"
                                    >
                                        Senha atual
                                    </label>
                                    <input
                                        id="edit-current-password"
                                        type="password"
                                        autoComplete="current-password"
                                        className="form-control"
                                        value={currentPassword}
                                        onChange={(e) =>
                                            setCurrentPassword(e.target.value)
                                        }
                                        disabled={saving}
                                    />
                                    <div
                                        className="form-text"
                                        style={{ fontSize: '0.8rem' }}
                                    >
                                        Para trocar o e-mail, confirme que é
                                        você.
                                    </div>
                                </div>
                            )}
                            <div className="mb-3">
                                <label
                                    htmlFor="edit-phone"
                                    className="form-label text-secondary"
                                >
                                    Telefone
                                </label>
                                <input
                                    id="edit-phone"
                                    className="form-control"
                                    value={editForm.phone}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            phone: e.target.value,
                                        })
                                    }
                                    disabled={saving}
                                />
                            </div>
                            <p
                                className="text-secondary mb-3"
                                style={{ fontSize: '0.8rem' }}
                            >
                                O CPF não pode ser alterado por aqui.
                            </p>
                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setEditing(false)}
                                    disabled={saving}
                                >
                                    Cancelar
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSaveProfile}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Salvando...
                                        </>
                                    ) : (
                                        'Salvar'
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {user.role === 'student' && <StudentPlusCard />}
                {user.role === 'personal' && <ProPlanCard />}

                {user.role === 'student' && user.has_personal && (
                    <div className="card mb-4">
                        <div className="card-header fw-semibold">
                            Meu personal
                        </div>
                        <div className="card-body">
                            <p
                                className="text-secondary mb-3"
                                style={{ fontSize: '0.9rem' }}
                            >
                                Você pode encerrar o vínculo com seu personal a
                                qualquer momento. Sua conta continua ativa e,
                                sem personal, você passa a montar o próprio
                                treino.
                            </p>
                            <button
                                className="btn btn-outline-danger"
                                onClick={() => {
                                    setUnlinkError('');
                                    setShowUnlink(true);
                                }}
                            >
                                Desvincular do meu personal
                            </button>
                        </div>
                    </div>
                )}

                {/* Portabilidade de dados (Art. 18, V LGPD) */}
                <div className="card mb-4">
                    <div className="card-header fw-semibold">Meus dados</div>
                    <div className="card-body">
                        <p
                            className="text-secondary mb-3"
                            style={{ fontSize: '0.9rem' }}
                        >
                            Baixe uma cópia de todos os seus dados pessoais
                            (perfil, anamnese, histórico de treinos e
                            assinatura), conforme a LGPD.
                        </p>
                        {exportError && (
                            <div className="alert alert-danger py-2">
                                {exportError}
                            </div>
                        )}
                        <button
                            className="btn btn-outline-primary"
                            onClick={handleExportData}
                            disabled={exporting}
                        >
                            {exporting ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Baixando...
                                </>
                            ) : (
                                'Baixar meus dados'
                            )}
                        </button>
                    </div>
                </div>

                {/* Zona de perigo */}
                <div className="card border-danger">
                    <div className="card-header text-danger fw-semibold">
                        Zona de perigo
                    </div>
                    <div className="card-body">
                        <p
                            className="text-secondary mb-3"
                            style={{ fontSize: '0.9rem' }}
                        >
                            Ao excluir sua conta, seus dados de identificação
                            são anonimizados e seus dados de saúde e de treino
                            são apagados permanentemente, conforme a LGPD. Esta
                            ação não pode ser desfeita. Veja o que é apagado, o
                            que é retido e por quanto tempo em{' '}
                            <Link href="/excluir-conta">
                                Excluir conta e dados
                            </Link>
                            .
                        </p>
                        <button
                            className="btn btn-outline-danger"
                            onClick={() => setShowConfirm(true)}
                        >
                            Excluir minha conta
                        </button>
                    </div>
                </div>
            </div>

            <Modal
                open={showUnlink}
                onClose={() => !unlinking && setShowUnlink(false)}
                title="Desvincular do personal"
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setShowUnlink(false)}
                            disabled={unlinking}
                        >
                            Cancelar
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={handleUnlink}
                            disabled={unlinking}
                        >
                            {unlinking ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Desvinculando...
                                </>
                            ) : (
                                'Sim, desvincular'
                            )}
                        </button>
                    </>
                }
            >
                <p>
                    Tem certeza que deseja encerrar o vínculo com seu personal?
                </p>
                <p className="text-secondary" style={{ fontSize: '0.875rem' }}>
                    Ele deixa de acompanhar seus treinos, e os comentários que
                    você enviou a ele são apagados. A mensalidade automática
                    que ele lança para você para de ser gerada. Para voltar,
                    ele precisa cadastrar você de novo.
                </p>
                {unlinkError && (
                    <div className="alert alert-danger py-2">{unlinkError}</div>
                )}
            </Modal>

            {/* Modal de confirmação */}
            <Modal
                open={showConfirm}
                onClose={() => !loading && setShowConfirm(false)}
                title={<span className="text-danger">Confirmar exclusão</span>}
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setShowConfirm(false)}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={handleDeleteAccount}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Excluindo...
                                </>
                            ) : (
                                'Sim, excluir minha conta'
                            )}
                        </button>
                    </>
                }
            >
                <p>
                    Tem certeza que deseja excluir sua conta?{' '}
                    <strong>Esta ação é irreversível.</strong>
                </p>
                <p className="text-secondary" style={{ fontSize: '0.875rem' }}>
                    Seus dados de saúde e de treino serão apagados e os de
                    identificação, anonimizados conforme a LGPD.
                </p>
                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}
            </Modal>
        </>
    );
}
