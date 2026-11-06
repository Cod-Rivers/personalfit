import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { TERMS_VERSION, legalDateLabel } from '@/libs/legalVersions';

export const metadata = {
    title: 'Termos de Uso — Venafit',
    description:
        'Regras de uso do Venafit para personal trainers e alunos: conta, planos e pagamentos, cancelamento, conteúdo, responsabilidades e contato.',
    alternates: { canonical: '/termos-de-uso' },
};

const CONTATO = 'riversonsmorais@gmail.com';

/**
 * Termos de Uso (Lancamento/01_CHECKLIST_PRE_LANCAMENTO.md, jurídico).
 * Redigidos a partir de modelos e validados pelo dono, sem revisão de
 * advogado. Os fatos de planos, cancelamento e reembolso repetem a Central
 * de Ajuda, /excluir-conta e o Termo do Autor: mudou lá, muda aqui (e a data
 * em libs/legalVersions.ts).
 */
export default function TermosDeUsoPage() {
    return (
        <div className="container py-5" style={{ maxWidth: 800 }}>
            <h1 className="mb-1 fw-bold">Termos de Uso</h1>
            <p className="text-secondary mb-4">
                Última atualização: {legalDateLabel(TERMS_VERSION)}.
            </p>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">1. Quem somos e o que você aceita</h2>
                <p>
                    O Venafit é uma plataforma de acompanhamento de treinos que
                    conecta personal trainers e alunos, disponível como
                    aplicativo Android e como site. O responsável pelo Venafit é{' '}
                    <strong>Riverson Morais</strong>, contatável pelo e-mail{' '}
                    <a href={`mailto:${CONTATO}`}>{CONTATO}</a>.
                </p>
                <p>
                    Ao criar uma conta, você declara que leu e aceita estes
                    Termos e a{' '}
                    <Link href="/politica-privacidade">Política de Privacidade</Link>
                    , que explica como tratamos seus dados. Se não concordar,
                    não crie a conta ou, se já tiver uma, exclua-a.
                </p>
                <p className="mb-0">
                    O Venafit é destinado a maiores de 18 anos.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">2. O que o Venafit é, e o que não é</h2>
                <p>
                    O Venafit é uma <strong>ferramenta</strong>: organiza a
                    prescrição, o registro e a evolução dos treinos. Ele não
                    presta serviço de educação física, de nutrição nem de saúde,
                    e não substitui avaliação médica ou profissional.
                </p>
                <p>
                    O <strong>personal trainer</strong> é um profissional
                    independente. Ele é o responsável pelo treino e pelo plano
                    alimentar que prescreve, pela própria habilitação
                    profissional (como o registro no CREF) e pela relação com
                    os alunos, inclusive preço, forma de pagamento e
                    cancelamento das aulas. O Venafit não faz parte desse
                    acordo: as cobranças que o personal lança no Financeiro do
                    app são um controle dele, e o dinheiro passa direto entre
                    ele e o aluno, sem passar pelo Venafit.
                </p>
                <p className="mb-0">
                    Programas de treino da loja são de autoria de profissionais
                    parceiros (veja a seção 6).
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">3. Saúde e segurança</h2>
                <ul>
                    <li>
                        Exercício físico tem riscos. Antes de começar, e sempre
                        que algo mudar, informe ao seu personal suas condições
                        de saúde, lesões, medicamentos e restrições.
                    </li>
                    <li>
                        Pare o treino e procure atendimento se sentir dor,
                        tontura, falta de ar ou qualquer mal-estar fora do
                        normal.
                    </li>
                    <li>
                        Os recursos automáticos do app, como sugestão de carga,
                        cronômetros, substituição de exercício e relatórios
                        feitos com inteligência artificial, são{' '}
                        <strong>sugestões</strong>. Elas podem errar e não
                        substituem a orientação do seu personal.
                    </li>
                    <li>
                        Quem treina sem personal, montando o próprio treino com
                        a biblioteca do app ou com um programa da loja, faz isso
                        por conta própria e deve respeitar os próprios limites.
                    </li>
                </ul>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">4. Sua conta</h2>
                <ul>
                    <li>
                        Os dados do cadastro precisam ser verdadeiros e seus,
                        inclusive o CPF. A conta é pessoal: não compartilhe a
                        senha nem deixe outra pessoa usá-la.
                    </li>
                    <li>
                        Você responde pelo que for feito na sua conta. Se
                        suspeitar de uso indevido, troque a senha e avise pelo
                        e-mail de contato.
                    </li>
                    <li>
                        O personal que pré-cadastra um aluno declara que tem a
                        autorização dele para informar nome, e-mail e telefone.
                        O aluno pode, a qualquer momento, desfazer o vínculo ou
                        excluir a própria conta.
                    </li>
                </ul>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">5. Planos, pagamento e cancelamento</h2>
                <p>
                    O uso básico é gratuito. Recursos extras ficam nos planos
                    pagos: para o personal, o <strong>Plus</strong> (mensal) e
                    o <strong>PRO</strong> (mensal, semestral ou anual); para o
                    aluno, o <strong>Aluno Plus</strong>. O que cada plano
                    inclui e os valores atualizados aparecem na tela de
                    assinatura antes de você pagar.
                </p>
                <ul>
                    <li>
                        <strong>Onde se paga:</strong> no site, pelo Asaas (cartão
                        ou PIX); no app Android, pelo Google Play, conforme as
                        regras da Play Store.
                    </li>
                    <li>
                        <strong>Renovação:</strong> no cartão e no Google Play, a
                        assinatura renova sozinha a cada ciclo até você cancelar.
                        O PIX paga um período e não renova: avisamos antes do
                        fim, e sem renovar a conta volta ao plano gratuito.
                    </li>
                    <li>
                        <strong>Cancelar:</strong> em Minha Conta (cartão e PIX)
                        ou na Play Store, em Pagamentos e assinaturas (Google
                        Play). As cobranças param, o plano continua até o fim do
                        período já pago e depois a conta volta ao gratuito.
                        Excluir a conta não cancela a assinatura.
                    </li>
                    <li>
                        <strong>Pagamento recusado:</strong> avisamos e damos um
                        prazo para regularizar. Sem regularizar, a conta volta ao
                        plano gratuito.
                    </li>
                    <li>
                        <strong>Ao voltar a um plano menor:</strong> os recursos
                        do plano anterior deixam de valer, inclusive os que o
                        personal oferece aos alunos. A Central de Ajuda explica o
                        que acontece com cada recurso.
                    </li>
                    <li>
                        <strong>Mudança de preço:</strong> um preço novo vale para
                        quem já assina só a partir do ciclo seguinte ao aviso,
                        feito com pelo menos 30 dias de antecedência. Quem não
                        concordar pode cancelar.
                    </li>
                </ul>
                <p className="mb-0">
                    <strong>Direito de arrependimento:</strong> você pode
                    desistir de uma assinatura ou compra em até 7 dias da
                    contratação, com devolução integral (Código de Defesa do
                    Consumidor, art. 49). Peça pelo e-mail de contato. Compras
                    pelo Google Play também podem ser reembolsadas pela própria
                    Play Store, conforme a política do Google.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">6. Loja de treinos</h2>
                <p>
                    A loja vende programas de treino criados por profissionais
                    parceiros, que respondem pelo conteúdo do programa e seguem
                    o Termo do Autor. A compra dá a você acesso pessoal e
                    intransferível à versão comprada, inclusive se o programa
                    sair da vitrine depois. O direito de arrependimento da seção
                    5 vale também para a loja.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">7. O que você publica</h2>
                <p>
                    Fotos, registros de treino, comentários, avaliações e
                    demais conteúdos continuam seus. Você autoriza o Venafit a
                    guardar, processar e mostrar esse conteúdo na medida
                    necessária para o app funcionar: para o seu personal, para
                    os colegas de um desafio em que você entrou e, no mural de
                    resultados, para o público, conforme as escolhas que você
                    fizer em cada recurso. Você declara ter o direito de
                    publicar o que envia, inclusive a imagem de outras pessoas.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">8. O que não é permitido</h2>
                <ul>
                    <li>usar o Venafit para algo ilegal ou para enganar alguém;</li>
                    <li>
                        cadastrar dados de outra pessoa sem autorização, ou
                        assediar, ofender ou expor alguém;
                    </li>
                    <li>
                        fraudar desafios, como enviar foto de check-in falsa ou
                        de outra pessoa;
                    </li>
                    <li>
                        enviar spam ou mensagens em massa pelos recursos de
                        captação de alunos;
                    </li>
                    <li>
                        copiar, revender ou redistribuir conteúdo do app
                        (vídeos da biblioteca, programas da loja), ou tentar
                        acessar dados, áreas ou sistemas sem permissão,
                        inclusive com robôs ou engenharia reversa.
                    </li>
                </ul>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">9. Suspensão e exclusão da conta</h2>
                <p>
                    Podemos suspender ou encerrar a conta que descumprir estes
                    Termos ou a lei, de preferência avisando antes, salvo em caso
                    grave ou por ordem de autoridade. Você pode excluir sua conta
                    quando quiser em Minha Conta ou em{' '}
                    <Link href="/excluir-conta">/excluir-conta</Link>, onde está
                    o que é apagado e o que é guardado por obrigação legal.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">10. Funcionamento do serviço</h2>
                <p>
                    Trabalhamos para o Venafit estar sempre disponível, mas pode
                    haver interrupções por manutenção, falha de terceiros
                    (internet, Google, provedores de pagamento e de nuvem) ou
                    caso fortuito. O registro de treino funciona sem internet e
                    é enviado quando a conexão volta. Recursos podem mudar com o
                    tempo; uma mudança que tire algo de um plano pago é avisada
                    antes. Você pode exportar seus dados em Minha Conta.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">11. Responsabilidades</h2>
                <p>
                    O Venafit responde pelo funcionamento da plataforma, nos
                    limites da lei. Ele não responde pelo treino ou plano
                    alimentar prescrito pelo personal ou pelo autor de um
                    programa, nem pela forma como cada pessoa executa os
                    exercícios, nem pelos acordos entre personal e aluno. Nada
                    nestes Termos retira direitos que o Código de Defesa do
                    Consumidor garante a você.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">12. Propriedade intelectual</h2>
                <p>
                    O aplicativo, a marca Venafit, o design e a biblioteca de
                    exercícios (textos, vídeos e imagens) pertencem ao Venafit
                    ou a quem os licenciou. Você pode usá-los dentro do app, para
                    o seu treino ou o dos seus alunos, e não para outros fins.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">13. Mudanças nestes Termos</h2>
                <p>
                    Podemos atualizar estes Termos para acompanhar mudanças no
                    serviço ou na lei. A data no topo indica a última versão.
                    Mudanças relevantes são avisadas dentro do app antes de valer;
                    se não concordar, você pode cancelar a assinatura e excluir a
                    conta.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">14. Lei e foro</h2>
                <p>
                    Estes Termos seguem a lei brasileira. Fica eleito o foro do
                    seu domicílio para resolver qualquer questão sobre eles.
                </p>
            </section>

            <section className="mb-4">
                <h2 className="h5 fw-semibold">15. Contato</h2>
                <p>
                    Dúvidas, pedidos de reembolso e avisos sobre estes Termos:{' '}
                    <a href={`mailto:${CONTATO}`}>{CONTATO}</a>. Respondemos em
                    até 5 dias úteis.
                </p>
            </section>

            <Link
                href="/"
                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
            >
                <FiArrowLeft /> Voltar ao início
            </Link>
        </div>
    );
}
