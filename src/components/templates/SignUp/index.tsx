'use client';
import { useTranslations } from 'next-intl';
import React, { FC, useEffect, useState } from 'react';
import { FiUser, FiBriefcase, FiCheckCircle } from 'react-icons/fi';
import Input from '@/components/molecules/Input';
import BackButton from '@/components/molecules/BackButton';
import Image from 'next/image';
import Link from 'next/link';
import ExternalLink from '@/components/atoms/ExternalLink';
import './styles.css';
import { Api } from '@/libs/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema, SignUpFormData } from '@/libs/validation/authSchemas';
import { formatCpfInput } from '@/libs/formatters';
import { readAcquisitionRef } from '@/libs/acquisition';
import { checkReferralCode, type ReferralCodeConfirmation } from '@/libs/referralPartnerService';
import { trackSignUp } from '@/libs/analytics';
import { PRIVACY_VERSION, TERMS_VERSION } from '@/libs/legalVersions';

const TSignUp: FC = () => {
    const t = useTranslations('SignUpPage');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [cpfConflict, setCpfConflict] = useState<boolean>(false);
    const [role, setRole] = useState<'personal' | 'student'>('student');
    const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
    const [referral, setReferral] = useState<ReferralCodeConfirmation | null>(null);

    // Chegou pelo link de um parceiro: o código confirma que a parceria
    // existe e mostra de quem é a indicação. O ref da URL cobre a primeira
    // visita, se este efeito rodar antes do AcquisitionCapture guardar o
    // primeiro toque. Ref que não é parceiro ("share_card") não mostra nada.
    useEffect(() => {
        const ref =
            readAcquisitionRef() ?? new URLSearchParams(window.location.search).get('ref');
        if (!ref) return;
        let cancelled = false;
        checkReferralCode(ref)
            .then((found) => {
                if (!cancelled) setReferral(found);
            })
            .catch(() => {
                // Sem confirmação, sem faixa: o cadastro segue igual.
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SignUpFormData>({ resolver: zodResolver(signUpSchema) });

    const submit = async (form: SignUpFormData) => {
        if (!acceptedTerms) {
            setError('É necessário aceitar os Termos de Uso e a Política de Privacidade para continuar.');
            return;
        }
        setLoading(true);
        setError('');
        setCpfConflict(false);
        const payload = {
            name: form.name,
            email: form.email,
            phone: form.phone,
            mobile: form.phone,
            cpf: form.cpf,
            password: form.password,
            role,
            ref: readAcquisitionRef() || undefined,
            // O servidor grava as versões aceitas (users.legal_acceptance).
            terms_version: TERMS_VERSION,
            privacy_version: PRIVACY_VERSION,
        };

        try {
            await Api.post('/users', payload);
            trackSignUp(role);
            // Veio de uma página que pede conta (ex.: comprar um programa da
            // loja sem login): o login devolve a pessoa para lá. Só caminho
            // interno (evita open redirect), como no Login.
            const next = new URLSearchParams(window.location.search).get('redirect');
            window.location.href =
                next && next.startsWith('/') && !next.startsWith('//')
                    ? `/?reason=signup_done&redirect=${encodeURIComponent(next)}`
                    : '/';
        } catch (error: unknown) {
            const responseData = (
                error as {
                    response?: { data?: { code?: string; error?: string } };
                }
            )?.response?.data;
            if (responseData?.code === 'cpf_already_registered') {
                setCpfConflict(true);
            }
            setError(
                responseData?.error ||
                    'Não foi possível concluir o cadastro. Tente novamente.',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login_main_container">
            <div className="login_box">
                <BackButton link="/" label="Voltar para o login" />
                <Image
                    src="/assets/images/logo.png"
                    alt="logo"
                    width={200}
                    height={95}
                />
                <h1>{t('title')}</h1>
                {referral && (
                    <p className="signup_referral" role="status">
                        <FiCheckCircle aria-hidden="true" />
                        <span>
                            Você chegou pela indicação de{' '}
                            <strong>{referral.partner_name}</strong>.
                        </span>
                    </p>
                )}
                <form
                    onSubmit={handleSubmit(submit)}
                    className="w-100 d-flex flex-column gap-4 my-3"
                >
                    <div>
                        <Input
                            placeholder={t('nameInput')}
                            {...register('name')}
                        />
                        {errors.name && (
                            <small className="text-danger">
                                {errors.name.message}
                            </small>
                        )}
                    </div>
                    <div>
                        <Input
                            placeholder={t('emailInput')}
                            {...register('email')}
                        />
                        {errors.email && (
                            <small className="text-danger">
                                {errors.email.message}
                            </small>
                        )}
                    </div>
                    <div>
                        <Input
                            placeholder={t('phoneInput')}
                            {...register('phone')}
                        />
                        {errors.phone && (
                            <small className="text-danger">
                                {errors.phone.message}
                            </small>
                        )}
                    </div>
                    <div>
                        <Input
                            placeholder={t('cpfInput')}
                            inputMode="numeric"
                            maxLength={14}
                            {...register('cpf', {
                                onChange: (e) => {
                                    e.target.value = formatCpfInput(
                                        e.target.value,
                                    );
                                },
                            })}
                        />
                        {errors.cpf && (
                            <small className="text-danger">
                                {errors.cpf.message}
                            </small>
                        )}
                    </div>
                    <div>
                        <Input
                            placeholder={t('passwordInput')}
                            type="password"
                            {...register('password')}
                        />
                        {errors.password && (
                            <small className="text-danger">
                                {errors.password.message}
                            </small>
                        )}
                    </div>
                    <div>
                        <Input
                            placeholder={t('passwordConfirmInput')}
                            type="password"
                            {...register('confirm_password')}
                        />
                        {errors.confirm_password && (
                            <small className="text-danger">
                                {errors.confirm_password.message}
                            </small>
                        )}
                    </div>

                    <div className="d-flex gap-3">
                        <div
                            className={`flex-fill text-center py-3 rounded border d-flex align-items-center justify-content-center gap-2 ${
                                role === 'student'
                                    ? 'border-warning bg-warning bg-opacity-10 fw-bold'
                                    : 'border-secondary'
                            }`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setRole('student')}
                        >
                            <FiUser /> Aluno
                        </div>
                        <div
                            className={`flex-fill text-center py-3 rounded border d-flex align-items-center justify-content-center gap-2 ${
                                role === 'personal'
                                    ? 'border-warning bg-warning bg-opacity-10 fw-bold'
                                    : 'border-secondary'
                            }`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setRole('personal')}
                        >
                            <FiBriefcase /> Personal Trainer
                        </div>
                    </div>
                    <p
                        style={{
                            textAlign: 'center',
                            fontSize: 12,
                            color: '#aaa',
                            margin: 0,
                        }}
                    >
                        Perfil selecionado:{' '}
                        <strong className="d-inline-flex align-items-center gap-1">
                            {role === 'personal' ? (
                                <>
                                    <FiBriefcase /> Personal Trainer
                                </>
                            ) : (
                                <>
                                    <FiUser /> Aluno
                                </>
                            )}
                        </strong>
                    </p>

                    <div className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            id="accept-terms"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                        />
                        <label className="form-check-label" htmlFor="accept-terms" style={{ fontSize: 13 }}>
                            Li e aceito os{' '}
                            <ExternalLink href="/termos-de-uso">
                                Termos de Uso
                            </ExternalLink>{' '}
                            e a{' '}
                            <ExternalLink href="/politica-privacidade">
                                Política de Privacidade
                            </ExternalLink>{' '}
                            e autorizo o tratamento dos meus dados pessoais.
                        </label>
                    </div>

                    {error && (
                        <span className="alert-danger">
                            {error}
                            {cpfConflict && (
                                <>
                                    {' '}
                                    <Link href="/recuperar-cadastro">
                                        Recuperar cadastro
                                    </Link>
                                </>
                            )}
                        </span>
                    )}
                    {loading && (
                        <span className="spinner-border spinner-border-sm"></span>
                    )}
                    <button className="btn btn-gold" disabled={loading || !acceptedTerms}>
                        {t('btn.signup')}
                    </button>
                </form>
                <span>
                    Já tem conta? <Link href={`/`}>fazer o login</Link>
                </span>
            </div>
        </div>
    );
};

export default TSignUp;
