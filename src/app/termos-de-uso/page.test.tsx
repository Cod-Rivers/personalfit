import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import TermosDeUsoPage from './page';
import PoliticaPrivacidadePage from '../politica-privacidade/page';
import { PRIVACY_VERSION, TERMS_VERSION, legalDateLabel } from '@/libs/legalVersions';

describe('Termos de Uso', () => {
    it('mostra a data da versão que o cadastro grava', () => {
        const { container } = render(<TermosDeUsoPage />);
        expect(container.textContent).toContain(`Última atualização: ${legalDateLabel(TERMS_VERSION)}.`);
    });

    it('identifica o responsável e um contato que funciona', () => {
        const { container } = render(<TermosDeUsoPage />);
        expect(container.textContent).toContain('Riverson Morais');
        const links = screen.getAllByRole('link', { name: 'riversonsmorais@gmail.com' });
        expect(links[0]).toHaveAttribute('href', 'mailto:riversonsmorais@gmail.com');
    });

    it('liga à Política de Privacidade e à exclusão de conta', () => {
        render(<TermosDeUsoPage />);
        expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('href', '/politica-privacidade');
        expect(screen.getByRole('link', { name: '/excluir-conta' })).toHaveAttribute('href', '/excluir-conta');
    });

    // Direitos do consumidor que o texto não pode deixar de citar.
    it('garante o arrependimento de 7 dias e o foro do consumidor', () => {
        const { container } = render(<TermosDeUsoPage />);
        expect(container.textContent).toMatch(/até 7 dias da contratação/);
        expect(container.textContent).toMatch(/art\. 49/);
        expect(container.textContent).toMatch(/foro do\s+seu domicílio/);
        expect(container.textContent).not.toMatch(/a preencher|XXX|TODO/i);
    });
});

describe('versões dos documentos legais', () => {
    it('a Política mostra a data da versão que o cadastro grava', () => {
        const { container } = render(<PoliticaPrivacidadePage />);
        expect(container.textContent).toContain(`Última atualização: ${legalDateLabel(PRIVACY_VERSION)}.`);
    });

    it('formata a data por extenso', () => {
        expect(legalDateLabel('2026-11-05')).toBe('5 de novembro de 2026');
        expect(legalDateLabel('2026-10-15')).toBe('15 de outubro de 2026');
    });
});
