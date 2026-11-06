'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FiBookOpen } from 'react-icons/fi';
import { microcycleHelpTopics } from '@/libs/microcycleHelpContent';
import { getSortedGlossaryTerms } from '@/libs/glossaryContent';
import GlossaryLink from '@/components/atoms/GlossaryLink';
import ExternalLink from '@/components/atoms/ExternalLink';

type Audience = 'student' | 'personal';

interface HelpSection {
    id: string;
    title: string;
    /** Marca tópicos que dependem do plano PRO do personal. */
    pro?: boolean;
    body: React.ReactNode;
}

/* ────────────────────────────────────────────────────────────────────────
 * Central do Aluno (conteúdo já existente)
 * ──────────────────────────────────────────────────────────────────────── */
const studentSections: HelpSection[] = [
    {
        id: 'meus-treinos',
        title: 'Meus Treinos',
        body: (
            <>
                <p className="mb-2">
                    Mostra a lista de exercícios do treino do dia, organizados
                    pelo seu personal (ou pelo plano que você escolheu).
                    Toque em um exercício para ver detalhes, séries, repetições
                    e um vídeo de execução.
                </p>
                <p className="mb-2">
                    Durante o treino, o círculo à direita de cada exercício (e
                    o <strong>Marcar como feito</strong> dentro dele) marca o
                    que você já fez, para não se perder na ficha. É só uma
                    conferência sua, guardada neste aparelho: não substitui
                    o registro das séries e some quando você desmarca ou
                    finaliza o treino. Sair do app no meio não apaga.
                </p>
                <p className="mb-2">
                    <strong>Blocos em circuito</strong> (bi-set, tri-set,
                    giant set): o selo do bloco diz a pausa entre os
                    exercícios e o descanso entre as rodadas. Quando o bloco
                    tem mais de uma rodada, toque em{' '}
                    <strong>Iniciar circuito</strong>: o app mostra o
                    exercício e as repetições da rodada (&quot;3 reps&quot;),
                    você toca em <strong>Feito</strong> ao terminar cada um, e
                    o descanso entre as rodadas corre sozinho, com aviso de
                    voz ou bipe. Exercício por tempo conta sozinho.
                </p>
                <p className="mb-2">
                    No fim da tela, junto de <strong>Finalizar Treino</strong>,
                    aparece a{' '}
                    <strong>ordem da semana</strong>: os treinos que você já
                    finalizou, na ordem em que fez, e quantas vezes repetiu o
                    treino aberto nesta semana.
                </p>
                <p className="mb-0">
                    No topo da tela fica o{' '}
                    <Link href="#autorregulacao">
                        Controle do Microciclo
                    </Link>
                    , que ajusta a carga do treino de acordo com sua
                    recuperação.
                </p>
                <p className="mb-0 mt-2">
                    <strong>Acompanhamento em espera:</strong> o plano
                    gratuito do personal inclui até 3 alunos. Se o seu
                    personal voltar ao plano gratuito com mais alunos e você não estiver
                    entre os que ele escolheu, o aviso aparece aqui (e chega
                    uma notificação): você continua treinando o plano atual
                    por 2 meses, mas ele não é alterado. Uma semana antes do
                    fim você recebe outro aviso. Se o personal assinar o Plus
                    ou o PRO nesse prazo, tudo continua; senão, o vínculo com ele é
                    encerrado e o treino montado por ele fica bloqueado. Por
                    30 dias você pode mantê-lo pelo valor de um plano avulso,
                    pelo aviso em Meus Treinos; depois disso ele é apagado. O
                    histórico do que você já registrou continua seu.
                </p>
            </>
        ),
    },
    {
        id: 'montar-meu-treino',
        title: 'Criar meu próprio treino',
        body: (
            <>
                <p className="mb-2">
                    Já tem uma ficha da academia ou de outra fonte? Em{' '}
                    <Link href="/meus-treinos">Meus Treinos</Link>, no bloco{' '}
                    <strong>Treinar por conta própria</strong>, toque em{' '}
                    <strong>Criar meu treino</strong> e passe a ficha para o
                    app. Esse bloco só aparece para quem não tem personal
                    vinculado: com personal, quem monta o treino é ele. São
                    quatro etapas, e a barra no topo da tela
                    mostra em qual você está:
                </p>
                <ol className="mb-2">
                    <li>
                        <strong>Criar:</strong> dê um nome ao treino, escolha
                        se os dias são identificados por dia da semana ou por
                        número e aceite o termo de responsabilidade.
                    </li>
                    <li>
                        <strong>Treinos:</strong> em{' '}
                        <strong>+ Adicionar treino</strong>, crie um treino
                        para cada dia da sua ficha.
                    </li>
                    <li>
                        <strong>Exercícios:</strong> dentro do treino,{' '}
                        <strong>+ Exercício da biblioteca</strong> traz os
                        exercícios já com vídeo. Dá para marcar vários de uma
                        vez e, se quiser, juntá-los num bi-set. O que não
                        estiver na biblioteca entra por{' '}
                        <strong>+ Manual</strong>.
                    </li>
                    <li>
                        <strong>Séries e carga:</strong> toque em cada
                        exercício e copie da ficha as séries × repetições e o
                        descanso. Se forem iguais para todos,{' '}
                        <strong>Prescrição geral</strong> preenche de uma vez.
                    </li>
                </ol>
                <p className="mb-2">
                    Tudo é salvo a cada etapa concluída. Com os treinos
                    prontos, toque em <strong>Começar a treinar</strong>: o
                    treino aparece em Meus Treinos para você executar e{' '}
                    <Link href="#registro-de-treino">registrar</Link>. As
                    dicas no topo do editor somem no <strong>×</strong> e
                    voltam pelo botão <strong>Dicas</strong>.
                </p>
                <p className="mb-0">
                    No link de vídeo de um exercício, YouTube e Vimeo valem no
                    plano gratuito; Instagram e TikTok fazem parte do{' '}
                    <Link href="#aluno-plus">Aluno Plus</Link>. O treino
                    é de sua responsabilidade: o Venafit não o prescreve nem
                    revisa.
                </p>
            </>
        ),
    },
    {
        id: 'registro-de-treino',
        title: 'Registrar um treino',
        body: (
            <>
                <p className="mb-2">
                    Ao abrir um exercício, você pode registrar o resultado de
                    cada série: repetições, carga (kg) e{' '}
                    <GlossaryLink id="rpe">RPE</GlossaryLink> (esforço
                    percebido, de 1 a 10). No final, escolha{' '}
                    <strong>Completar Treino</strong> para salvar tudo, ou{' '}
                    <strong>Pular Treino</strong> caso não tenha treinado,
                    informando o motivo.
                </p>
                <p className="mb-0">
                    O RPE que você registra aqui alimenta o campo{' '}
                    <Link href="#rpe-previo">RPE prévio</Link> do próximo
                    Controle de Microciclo.
                </p>
            </>
        ),
    },
    {
        id: 'mensalidades',
        title: 'Mensalidades',
        body: (
            <>
                <p>
                    Se o seu personal controla as mensalidades pelo app, elas
                    aparecem em <Link href="/mensalidades">Mensalidades</Link>:
                    o valor, o vencimento de cada uma e o que já foi pago. Você
                    recebe lembretes perto do vencimento e a confirmação quando
                    ele registrar o pagamento.
                </p>
                <p>
                    Pagou? Toque em <strong>Já paguei</strong> (dá para deixar
                    um recado, como “paguei hoje de manhã”). Seu personal é
                    avisado na hora para conferir, e os lembretes daquela
                    mensalidade param. Se ele não identificar o pagamento, você
                    recebe um aviso para falar com ele.
                </p>
                <p className="mb-0">
                    A Venafit não recebe pagamentos nem mostra dados bancários:
                    a forma de pagamento você combina direto com o seu
                    personal. Desconfie de qualquer mensagem que peça pagamento
                    em nome da Venafit. Se o seu personal usa o bloqueio por
                    atraso, uma mensalidade vencida pausa o acesso ao treino
                    até o pagamento ser confirmado.
                </p>
            </>
        ),
    },
    {
        id: 'comentario-treino',
        title: 'Comentário para o seu personal',
        body: (
            <>
                <p className="mb-2">
                    Ao concluir o treino, a tela de confirmação mostra{' '}
                    <strong>Mensagem para</strong> o seu personal. Diga como
                    foi: toque num emoji de sensação, num dos marcadores
                    (&quot;Senti dor&quot;, &quot;Carga leve&quot;,
                    &quot;Aparelho ocupado&quot;…) ou escreva. Um toque já
                    basta, e nada disso é obrigatório para concluir. Ao marcar
                    dor, escolha onde doeu.
                </p>
                <p className="mb-2">
                    O comentário vai junto com o treino, inclusive sem
                    internet. Em <Link href="/meus-comentarios">Meus
                    comentários</Link> você vê o ✓ (enviado), o ✓✓ (visto) e a
                    reação ou a resposta do personal. Só o seu personal lê, e
                    o comentário é apagado depois de 60 dias.
                </p>
                <p className="mb-0">
                    Se o seu personal usa o{' '}
                    <GlossaryLink id="relatorio-acompanhamento">
                        relatório de acompanhamento
                    </GlossaryLink>
                    , seus comentários podem ser resumidos por IA para ele,
                    sem seu nome, telefone ou e-mail. Você pode pedir para ficar
                    fora da leitura por IA em{' '}
                    <Link href="/meus-comentarios#privacidade">
                        Meus comentários
                    </Link>
                    .
                </p>
            </>
        ),
    },
    {
        id: 'offline',
        title: 'Treinar offline e check-in com foto',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> academia costuma ter
                    sinal fraco (porão, sala de musculação com paredes
                    grossas) ou nenhum sinal. Sem esse recurso, uma queda de
                    conexão bem na hora de salvar o treino apagaria o seu
                    esforço — você faria tudo certo e o app
                    &quot;esqueceria&quot;. O Venafit resolve isso guardando
                    o registro{' '}
                    <strong>no seu aparelho primeiro</strong>, e só manda para
                    o servidor quando a internet voltar. Falha de rede nunca
                    é problema seu.
                </p>
                <p className="mb-2">
                    Todo treino que você abre <em>com</em> internet já fica
                    guardado no aparelho sozinho — então ele continua abrindo
                    se a rede cair depois. O botão{' '}
                    <strong>Baixar para offline</strong> vai além e salva
                    também os <strong>vídeos</strong> dos exercícios, que são
                    a parte pesada. Em qualquer um dos casos o registro nunca
                    se perde: ele é gravado no aparelho antes de tentar a
                    rede.
                </p>
                <p className="mb-2">
                    <strong>Passo a passo para registrar um treino:</strong>
                </p>
                <ol className="mb-2 ps-3">
                    <li>
                        Abra o treino do dia e registre cada série (
                        repetições, carga e{' '}
                        <GlossaryLink id="rpe">RPE</GlossaryLink>), como de
                        costume.
                    </li>
                    <li>
                        Toque em <strong>Completar Treino</strong>. Aparece
                        uma tela de <strong>confirmação (check-in)</strong>:
                        você confirma que terminou e pode, opcionalmente,
                        anexar uma <strong>foto</strong> do treino ou do
                        resultado.
                    </li>
                    <li>
                        Se o seu personal configurou uma{' '}
                        <GlossaryLink id="janela-de-registro">
                            janela de registro
                        </GlossaryLink>
                        , essa mesma tela avisa quando o registro está perto
                        de ficar <strong>tardio</strong> — é só um aviso
                        estimado; o registro é salvo de qualquer forma, nunca
                        é bloqueado ou descartado por estar fora do prazo.
                    </li>
                    <li>
                        Confirme. O treino já é salvo <strong>no
                        aparelho</strong> nesse instante — a tela não fica
                        esperando a internet. Um selo mostra &quot;salvo
                        localmente&quot; até a sincronização de verdade
                        acontecer.
                    </li>
                    <li>
                        Assim que houver internet, o app envia o registro
                        automaticamente em segundo plano. Reenviar por engano
                        nunca duplica o treino.
                    </li>
                    <li>
                        A foto (se você anexou) sobe <strong>depois</strong>,
                        numa fila própria, e nunca atrasa nem bloqueia a
                        confirmação do treino em si — mesmo que o envio da
                        foto falhe (sinal fraco, foto grande demais), o
                        treino já está registrado.
                    </li>
                </ol>
                <p className="mb-2">
                    Enquanto estiver offline, os treinos completados ficam
                    guardados no aparelho e são enviados automaticamente assim
                    que a internet voltar. Um selo mostra quantos treinos
                    (e fotos) ainda estão pendentes de sincronizar.
                </p>
                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> baixe o treino
                    para offline <em>antes</em> de sair de casa se a sua
                    academia costuma ter sinal ruim — assim os vídeos dos
                    exercícios também abrem sem internet. Anexar a foto no
                    check-in é opcional, mas ajuda o seu personal a
                    acompanhar de verdade (não só &quot;cumpriu&quot;, mas
                    &quot;como ficou&quot;) — e não custa nada tentar mesmo
                    com sinal fraco: se a foto falhar, o treino já está
                    registrado do mesmo jeito. Não force o app: fechar a
                    tela logo depois de &quot;Completar Treino&quot; é
                    seguro, o envio continua em segundo plano.
                </p>
            </>
        ),
    },
    {
        id: 'agendamentos',
        title: 'Agendamentos',
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Meus Agendamentos</strong> você visualiza suas
                    sessões marcadas com o personal (presencial, online ou
                    consultoria), solicita novos horários, confirma presença ou
                    cancela — cancelamentos feitos com antecedência mínima não
                    descontam a sessão do seu plano.
                </p>
                <p className="mb-0">
                    Se o seu personal configurou uma{' '}
                    <GlossaryLink id="janela-de-disponibilidade">
                        grade de horários
                    </GlossaryLink>
                    , ao solicitar você escolhe a data num calendário e depois
                    um horário entre os que aparecem. Horários riscados já
                    estão reservados por outra pessoa (ou fora do prazo/regra
                    do personal) — passe o dedo ou o mouse sobre eles para ver
                    o motivo. Se o seu personal ainda não configurou uma
                    grade, você digita a data e hora livremente, como antes.
                </p>
                <p className="mb-0 mt-2">
                    A Agenda faz parte do plano PRO do seu personal. Se ele
                    sair do PRO, as suas <strong>aulas fixas</strong> aparecem
                    como <strong>Pausada</strong> e voltam sozinhas quando ele
                    reativar. Os horários que já estavam marcados continuam
                    valendo.
                </p>
            </>
        ),
    },
    {
        id: 'anamnese-do-personal',
        title: 'Anamnese do personal',
        body: (
            <p className="mb-0">
                Quando seu personal pede, aparece um aviso em{' '}
                <strong>Meus treinos</strong>, junto com uma notificação. Você
                responde perguntas de segurança, objetivos, disponibilidade,
                local de treino, dores, lesões e preferências. As respostas
                vão direto para o personal montar e ajustar seus treinos, e
                nada é gerado automaticamente.
            </p>
        ),
    },
    {
        id: 'escolher-plano',
        title: 'Loja de treinos',
        body: (
            <>
                <p className="mb-2">
                    Em Meus Treinos, no cartão{' '}
                    <strong>Programas de profissionais</strong>, toque em{' '}
                    <strong>Ver os programas</strong>. A loja reúne programas
                    completos montados por profissionais de Educação Física, com
                    o <strong>CREF</strong> conferido pela equipe do Venafit, e a{' '}
                    <strong>Coleção Venafit</strong>, montada pela nossa equipe.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        Cada programa mostra o autor, as estrelas de quem já
                        comprou, o preço, o nível, quantos dias por semana, por
                        quantas semanas e onde se treina (academia, halteres em
                        casa ou peso do corpo). Dá para filtrar e ordenar por
                        destaques, mais vendidos, mais bem avaliados ou mais
                        novos.
                    </li>
                    <li>
                        A página do programa mostra a descrição, para quem é,
                        os pré-requisitos e a estrutura: os treinos, quantos
                        exercícios e os grupos musculares de cada um. As séries
                        e repetições aparecem depois da compra.
                    </li>
                    <li>
                        O pagamento é único (PIX, cartão ou Google Play) e o
                        programa entra como o seu plano atual, com &quot;por
                        Fulano · CREF&quot; no cartão do plano. Se você tem
                        personal, o plano que ele montou continua valendo e
                        fica em <strong>Trocar plano</strong>; sem personal, o
                        programa novo substitui o anterior. Ele é seu para
                        sempre e pode ser baixado para treinar offline.
                    </li>
                    <li>
                        <strong>Coleções:</strong> no topo da loja, linhas com
                        programas escolhidos pela equipe (&quot;Treinar em
                        casa&quot;, &quot;Para começar&quot;). A loja e a página
                        de cada programa abrem até sem login, para você mandar o
                        link para alguém; a compra pede a conta.
                    </li>
                    <li>
                        <strong>Versão nova:</strong> quando o autor atualiza o
                        programa, você recebe um aviso e o cartão do plano
                        mostra <strong>Usar a versão nova</strong>. Sem pagar
                        de novo, a versão nova vira o plano atual, e o anterior
                        fica no histórico, com os treinos e as cargas que você
                        registrou.
                    </li>
                    <li>
                        <strong>Avaliação:</strong> em Meus Treinos, ao avaliar
                        um programa comprado, você pode marcar{' '}
                        <strong>Mostrar meu comentário na página do
                        programa</strong>. Ele aparece só com o seu primeiro
                        nome e o selo &quot;Compra verificada&quot;, depois da
                        revisão da equipe. Sem marcar, o comentário fica só para
                        a equipe e para o autor ver a nota.
                    </li>
                </ul>
                <p className="mb-0">
                    O programa é genérico: não substitui uma avaliação
                    individual. Se você tem alguma condição de saúde, procure um
                    médico antes de começar. Se o seu personal tem o plano PRO,
                    a loja não aparece: o seu treino vem dele.
                </p>
            </>
        ),
    },
    {
        id: 'aluno-plus',
        title: 'Aluno Plus',
        body: (
            <>
                <p className="mb-2">
                    O <strong>Aluno Plus</strong> é a assinatura de quem treina
                    sem personal. Ele inclui:
                </p>
                <ul className="mb-2 ps-3">
                    <li>o app <strong>sem anúncios</strong>;</li>
                    <li>
                        a <strong>Substituição Inteligente de Exercícios</strong>:
                        quando o aparelho do seu treino está ocupado, a IA sugere
                        trocas pelo mesmo grupo muscular e pelo seu nível;
                    </li>
                    <li>
                        links de vídeo do <strong>Instagram</strong> e do{' '}
                        <strong>TikTok</strong> no treino que você monta;
                    </li>
                    <li>
                        <strong>2 importações de treino por PDF</strong> por mês,
                        em vez de 1.
                    </li>
                </ul>
                <p className="mb-0">
                    Assine e cancele em <strong>Minha conta</strong>. No site, o
                    pagamento é no cartão; dentro do app Android, pelo Google
                    Play (e aí o cancelamento também é pela Play Store). Se você
                    treina com personal, esses recursos vêm do plano dele.
                </p>
            </>
        ),
    },
    {
        id: 'plano-alimentar',
        title: 'Plano Alimentar',
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Plano Alimentar</strong> você acompanha as
                    refeições que o seu personal montou para você, com o
                    horário e o conteúdo de cada uma. Se ele anexou o plano em
                    PDF, o arquivo fica disponível para abrir na mesma tela.
                </p>
                <p className="mb-0">
                    A tela é preenchida pelo personal: se estiver vazia, é
                    porque ele ainda não montou o seu plano — fale com ele. O
                    plano alimentar faz parte do plano PRO do seu personal: se
                    ele sair do PRO, você continua vendo o último plano
                    enviado, mas ele deixa de ser atualizado até o personal
                    reativar.
                </p>
            </>
        ),
    },
    {
        id: 'evolucao',
        title: 'Evolução',
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Evolução</strong> você registra sua avaliação
                    física ao longo do tempo: peso, medidas e fotos. Cada
                    registro entra na linha do tempo, e você pode comparar
                    duas avaliações lado a lado para ver o antes e o depois.
                </p>
                <p className="mb-0">
                    Na mesma tela fica a calculadora de{' '}
                    <strong>zonas de frequência cardíaca</strong>, que mostra
                    em que faixa de batimentos treinar. Editar uma avaliação
                    nunca apaga as fotos já enviadas — elas apenas somam.
                    Avaliações registradas pelo seu personal aparecem aqui,
                    mas só ele pode editá-las ou excluí-las.
                </p>
            </>
        ),
    },
    {
        id: 'evolucao-carga',
        title: 'Evolução de carga',
        body: (
            <>
                <p className="mb-2">
                    Na aba <strong>Cargas</strong> da Evolução fica o histórico
                    de cada exercício, em ordem cronológica, montado a partir
                    dos treinos que você concluiu: a maior carga de cada dia, o{' '}
                    <GlossaryLink id="1rm-estimado">1RM estimado</GlossaryLink>,
                    o <GlossaryLink id="volume-de-treino">volume</GlossaryLink>{' '}
                    e os seus <GlossaryLink id="recorde-pessoal">recordes</GlossaryLink>.
                    O mesmo exercício continua no mesmo histórico mesmo quando o
                    seu personal troca de ciclo.
                </p>
                <p className="mb-2">
                    Toque num exercício para ver o gráfico e cada sessão. Em{' '}
                    <strong>Comparar</strong> você coloca dois períodos lado a
                    lado (duas fases, ou os últimos 30 dias contra os 30
                    anteriores). No card do exercício, durante o treino, o botão{' '}
                    <strong>Histórico de carga</strong> mostra quanto você pegou
                    da última vez — também sem internet.
                </p>
                <p className="mb-0">
                    Ao finalizar um treino, o app avisa quando você bateu um
                    recorde e deixa compartilhar. <strong>Halteres e máquinas
                    de um lado só:</strong> anote a carga de um lado (por
                    halter), como está na anilha — assim o histórico compara
                    igual com igual.
                </p>
            </>
        ),
    },
    {
        id: 'resultados',
        title: 'Mural de resultados (antes e depois)',
        body: (
            <>
                <p className="mb-2">
                    O <Link href="/resultados">mural de resultados</Link> mostra
                    o antes e depois de alunos do Venafit. Qualquer pessoa vê,
                    mesmo sem conta. Para publicar o seu, vá em{' '}
                    <strong>Evolução → Resultados → Publicar antes e depois</strong>:
                </p>
                <ol className="mb-2">
                    <li>Escolha duas fotos da sua Evolução: a mais antiga vira o antes.</li>
                    <li>
                        Enquadre cada foto. Você pode cortar o rosto ou usar{' '}
                        <strong>Esconder área</strong> para cobrir o que quiser.
                    </li>
                    <li>
                        Marque o que aparece: seu primeiro nome, a diferença de
                        peso, de % de gordura e das medidas. Tudo começa
                        desligado, e os números saem da sua Evolução.
                    </li>
                    <li>Leia e aceite o termo de autorização. É preciso ter 18 anos ou mais.</li>
                </ol>
                <p className="mb-2">
                    Nada fica público antes da revisão da equipe. Você recebe um
                    aviso quando a publicação entra no mural ou, se ela for
                    recusada, com o motivo, para ajustar e reenviar.
                </p>
                <p className="mb-2">
                    O selo <GlossaryLink id="resultado-verificado">Resultado verificado</GlossaryLink>{' '}
                    aparece quando as duas fotos foram enviadas pela Evolução
                    com pelo menos 4 semanas de diferença e há treinos
                    registrados no período. Se no começo você fazia um programa
                    da loja, o resultado verificado pode aparecer na página do
                    programa, se você autorizar.
                </p>
                <p className="mb-2">
                    <strong>Dica:</strong> tire a foto de antes logo no começo.
                    Em <strong>Foto de hoje com guia</strong>, a foto anterior
                    aparece em transparência sobre a câmera, para a nova sair na
                    mesma pose. O app lembra você de tirar a foto de antes
                    quando compra um programa, e de comparar depois de 8 semanas.
                </p>
                <p className="mb-0">
                    <strong>Para apagar:</strong> em Evolução → Resultados,
                    toque em Apagar. A publicação sai do mural na hora. Apagar a
                    foto da Evolução ou excluir a conta também apaga a
                    publicação. O app não consegue apagar cópias que outras
                    pessoas tenham salvado enquanto ela estava no ar.
                </p>
            </>
        ),
    },
    {
        id: 'desafios',
        title: 'Desafios',
        body: (
            <>
                <p className="mb-3">
                    <strong>Por que isso existe:</strong> o que separa quem
                    evolui de quem não evolui quase nunca é o treino perfeito —
                    é aparecer. O{' '}
                    <GlossaryLink id="desafio-entre-alunos">
                        Desafio entre Alunos
                    </GlossaryLink>{' '}
                    transforma constância em jogo: cada dia em que você treina
                    e anexa a foto no check-in vira ponto, e o{' '}
                    <strong>mural de constância</strong> mostra você ao lado dos
                    outros participantes. Você entra só se quiser, e sai quando
                    quiser.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    1. Entrar: o convite e o que você autoriza
                </h3>
                <p className="mb-2">
                    Convites pendentes aparecem no topo da tela{' '}
                    <strong>Desafios</strong>. Toque em{' '}
                    <strong>Ver convite</strong> para ler o nome do desafio, o
                    período e — o mais importante — exatamente o que passa a
                    ficar visível. Só depois de marcar a caixa de concordância o
                    botão <strong>Aceitar e participar</strong> libera.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>O que os outros passam a ver:</strong> as fotos
                        que você anexar ao concluir treinos durante o período do
                        desafio, a sua sequência de dias, o seu nome e a sua
                        foto de perfil.
                    </li>
                    <li>
                        <strong>O que ninguém vê:</strong> seu plano de treino,
                        suas avaliações físicas, sua anamnese, seu telefone e
                        seu e-mail. O desafio só expõe o que aparece no mural.
                    </li>
                    <li>
                        <strong>Recusar</strong> é uma decisão tranquila: não
                        gera aviso constrangedor para ninguém. Só note que é
                        definitivo — para entrar depois, você precisaria de um
                        convite novo.
                    </li>
                    <li>
                        <strong>Sair</strong> está sempre disponível no card do
                        desafio (<strong>Sair do desafio</strong>). Suas fotos e
                        sua sequência somem do mural{' '}
                        <strong>imediatamente</strong> — sua autorização é
                        revogável, não é um caminho sem volta.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">2. Como se pontua</h3>
                <p className="mb-2">
                    A moeda do desafio é o{' '}
                    <GlossaryLink id="dia-qualificante">
                        dia qualificante
                    </GlossaryLink>
                    : um dia do calendário em que você{' '}
                    <strong>concluiu um treino</strong> e{' '}
                    <strong>anexou uma foto</strong> na tela de check-in, dentro
                    do período do desafio. É a mesma foto opcional do{' '}
                    <Link href="#offline">registro de treino</Link> — não há
                    nada a mais para enviar.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        Treino <strong>pulado</strong> não conta, e treino
                        concluído <strong>sem foto</strong> também não.
                    </li>
                    <li>
                        Dois treinos no mesmo dia contam como{' '}
                        <strong>um dia</strong> — o desafio mede constância, não
                        volume.
                    </li>
                    <li>
                        Vale a data do seu aparelho na hora em que você
                        concluiu. Treino feito offline e sincronizado no dia
                        seguinte conta no{' '}
                        <strong>dia em que você treinou</strong>, não no dia em
                        que a internet voltou.
                    </li>
                </ul>
                <p className="mb-2">
                    Com esses dias o mural calcula três números:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <GlossaryLink id="streak-atual">
                            <strong>Streak atual</strong>
                        </GlossaryLink>{' '}
                        — dias seguidos até hoje. Tem folga: enquanto o dia de
                        hoje ainda não teve treino, a sequência continua valendo
                        a partir de ontem. Ela só zera quando{' '}
                        <em>nem hoje nem ontem</em> tiveram registro — ou seja,
                        você tem o dia inteiro para treinar sem perder nada à
                        meia-noite.
                    </li>
                    <li>
                        <GlossaryLink id="streak-recorde">
                            <strong>Recorde</strong>
                        </GlossaryLink>{' '}
                        — a maior sequência que você já fez no desafio. Ela{' '}
                        <strong>nunca cai</strong>, mesmo que a atual quebre.
                    </li>
                    <li>
                        <strong>Total de dias</strong> — quantos dias
                        qualificaram ao todo.
                    </li>
                </ul>
                <p className="mb-2">
                    A classificação usa o <strong>recorde</strong> primeiro,
                    depois a <strong>streak atual</strong>, depois o{' '}
                    <strong>total de dias</strong> e, em caso de empate
                    completo, quem entrou no desafio primeiro. Um tropeço de um
                    dia não apaga o que você construiu.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    3. Pose do dia e código (quando o seu personal usa)
                </h3>
                <p className="mb-2">
                    Alguns desafios pedem uma{' '}
                    <GlossaryLink id="pose-do-dia">pose do dia</GlossaryLink>.
                    Quando é o caso, a tela de check-in mostra{' '}
                    <strong>Pose de hoje: …</strong> e{' '}
                    <strong>Seu código do dia</strong> (quatro caracteres). Você
                    faz a pose sorteada, com o código à mostra, e o app estampa
                    código e data na própria imagem.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        A pose é <strong>sorteada por dia</strong> e nunca é
                        revelada com antecedência — não dá para tirar as fotos
                        da semana toda de uma vez.
                    </li>
                    <li>
                        O código é <strong>só seu</strong>: a foto de um colega
                        não serve para você, e a sua não serve para ele.
                    </li>
                    <li>
                        Se a câmera não abrir no seu aparelho, o app cai no
                        caminho normal de tirar ou escolher a foto. Você{' '}
                        <strong>nunca</strong> fica sem como registrar o treino.
                    </li>
                    <li>
                        Treinou offline e a pose não apareceu? Tudo bem: o
                        registro sobe marcado como <strong>sem pose</strong> e o
                        seu personal confere depois. É um aviso para ele olhar,
                        não uma acusação.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">
                    4. Quando uma foto não é aceita
                </h3>
                <p className="mb-2">
                    Nos desafios com conferência ligada, o seu personal olha as
                    fotos uma a uma. Se alguma não for aceita, aparece no card
                    do desafio o bloco <strong>Fotos não aceitas</strong>, com a
                    data e o motivo (pose diferente da do dia, código que não
                    aparece, foto repetida etc.). Aquele dia deixa de contar — e
                    isso pode partir a sua sequência em duas.
                </p>
                <p className="mb-2">
                    Se você acha que houve engano, use{' '}
                    <strong>Discordo</strong>: o caso vai para o topo da fila do
                    seu personal e ele é avisado. Não é um recurso automático e
                    não reverte a decisão sozinho — serve para abrir a conversa.
                </p>
                <p className="mb-2">
                    Em alguns desafios o dia só passa a contar{' '}
                    <strong>depois</strong> de o personal conferir. Mesmo nesses,
                    se ele demorar, a foto{' '}
                    <strong>passa a contar sozinha</strong> depois do prazo que
                    ele definiu — a ausência dele nunca congela o seu jogo.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    5. Modalidades: o que muda para você
                </h3>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Individual</strong> — o formato de sempre: você
                        e os outros alunos do seu personal, um a um.
                    </li>
                    <li>
                        <GlossaryLink id="individual-entre-carteiras">
                            <strong>Individual entre carteiras</strong>
                        </GlossaryLink>{' '}
                        — um mural só, somando alunos de vários personais. Quem
                        disputa continua sendo você; o personal de cada um
                        aparece como etiqueta ao lado do nome.
                    </li>
                    <li>
                        <strong>Equipes</strong> — cada personal é uma equipe.
                        Além do mural individual aparece o{' '}
                        <strong>quadro de equipes</strong>, em que a{' '}
                        <GlossaryLink id="taxa-ajustada-equipe">
                            taxa ajustada
                        </GlossaryLink>{' '}
                        corrige o tamanho das carteiras, para uma equipe de 3
                        não levar vantagem sobre uma de 30.
                    </li>
                    <li>
                        <GlossaryLink id="meta-colaborativa">
                            <strong>Colaborativo</strong>
                        </GlossaryLink>{' '}
                        — não há vencedor: todo mundo soma dias rumo a uma meta
                        única do grupo, mostrada numa barra no topo. Bater a
                        meta não encerra o desafio (o excedente aparece como
                        dias além da meta) e não bater{' '}
                        <strong>não gera nenhuma marca negativa</strong>.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">
                    6. Se o desafio passar a reunir vários personais
                </h3>
                <p className="mb-2">
                    Quando um desafio vira{' '}
                    <GlossaryLink id="desafio-multi-personal">
                        multi-personal
                    </GlossaryLink>
                    , quem enxerga os seus dados muda — entram alunos de outras
                    carteiras e personais que não são o seu. Por isso o app pede
                    a sua confirmação de novo, listando{' '}
                    <strong>nominalmente</strong> quem participa, numa faixa{' '}
                    <strong>Confirme sua participação</strong> no topo da tela.
                </p>
                <p className="mb-2">
                    Até você confirmar, você continua inscrito, mas{' '}
                    <strong>fora do mural</strong>: ninguém vê seus dados e você
                    também não vê os dos outros. <strong>Agora não</strong> é
                    uma resposta legítima e não te tira do desafio. Sua
                    sequência não é perdida nesse período — ela volta exatamente
                    como estava assim que você confirmar.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    7. Prêmio, grupo e material exclusivo
                </h3>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Prêmio</strong> — quando existe, aparece no card
                        do desafio dizendo quantas colocações ganham. Quem
                        promete e entrega é o <strong>seu personal</strong>; o
                        app registra a promessa e mostra quando a entrega foi
                        marcada. No modo colaborativo o prêmio é do grupo
                        inteiro.
                    </li>
                    <li>
                        <strong>Grupo e redes</strong> — links de WhatsApp,
                        Telegram ou Instagram do desafio. Entrar é{' '}
                        <strong>opcional e não afeta a sua pontuação</strong>. O
                        app avisa antes o que cada plataforma expõe: no WhatsApp,
                        por exemplo, o seu telefone fica visível para os outros
                        participantes.
                    </li>
                    <li>
                        <strong>Treino geral do desafio</strong> — uma sugestão
                        igual para todos os participantes. É material de leitura
                        e <strong>não substitui o seu plano</strong>: não entra
                        no seu registro de treino nem muda a sua prescrição.
                    </li>
                    <li>
                        <strong>Guia alimentar</strong> — material{' '}
                        <strong>educativo</strong>, o mesmo para todo o desafio.
                        Não é dieta individualizada e não substitui consulta com
                        nutricionista.
                    </li>
                </ul>
                <p className="mb-2">
                    Enquanto você só foi convidado, o app mostra que existe
                    material exclusivo, mas bloqueado. Ele libera assim que você
                    aceita.
                </p>

                <h3 className="h6 mt-3 mb-2">8. Compartilhar</h3>
                <p className="mb-2">
                    O botão <strong>Compartilhar</strong> no card do desafio gera
                    uma imagem com o nome do desafio e os seus números (posição,
                    dias seguidos, treinos no desafio). Se você entrou hoje e
                    ainda não pontuou, ela sai só com o nome do desafio — o app
                    não inventa número nenhum. Detalhes em{' '}
                    <Link href="#compartilhar">
                        Compartilhar treino e desafio nas redes
                    </Link>
                    .
                </p>

                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> tire a foto{' '}
                    <em>na hora</em> de concluir o treino, não depois — é o
                    caminho mais simples e o que menos dá margem a dúvida na
                    conferência. Se um dia der errado, olhe o recorde: ele não
                    cai, e recomeçar a sequência custa um dia, não o desafio
                    inteiro. E lembre que sair é sempre uma opção: o mural é um
                    incentivo, não um contrato.
                </p>
            </>
        ),
    },
    {
        id: 'compartilhar',
        title: 'Compartilhar treino e desafio nas redes',
        body: (
            <>
                <p className="mb-2">
                    Ao confirmar um treino com foto, o app oferece uma imagem
                    pronta para publicar: a sua foto com a marca do Venafit, o
                    nome do treino e os números do dia (duração, exercícios,
                    carga levantada). No card do desafio, o botão{' '}
                    <strong>Compartilhar</strong> monta a mesma imagem com a sua
                    posição no mural e a sua sequência de dias.
                </p>
                <p className="mb-2">
                    Você vê a imagem antes de compartilhar e decide se publica.
                    A foto do check-in continua indo só para o seu personal
                    (e para o mural do desafio, quando você participa de um) —
                    compartilhar nas redes é uma ação separada, sempre sua.
                </p>
                <p className="mb-0">
                    Ao tocar em compartilhar, o celular abre a lista de apps
                    (Instagram, Facebook, WhatsApp). No computador, a imagem é
                    baixada para você publicar pelo celular depois.
                </p>
            </>
        ),
    },
    {
        id: 'notificacoes',
        title: 'Notificações',
        body: (
            <>
                <p className="mb-2">
                    O sino no topo da tela mostra avisos do seu personal ou do
                    app (por exemplo, mudanças de treino ou agenda). Toque em
                    uma notificação para marcá-la como lida.
                </p>
                <p className="mb-0">
                    Se você permitir quando o app pedir, esses avisos também
                    chegam como <strong>notificação push</strong> no
                    navegador ou celular, mesmo com o Venafit fechado.
                </p>
            </>
        ),
    },
    {
        id: 'conta',
        title: 'Minha Conta e privacidade',
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Minha Conta</strong> você atualiza nome,
                    e-mail e telefone. Também pode baixar uma cópia de todos
                    os seus dados (perfil, anamnese, histórico de treinos e
                    assinatura) ou solicitar a exclusão/anonimização
                    permanente da conta.
                </p>
                <p className="mb-0">
                    Detalhes completos de como tratamos seus dados estão na{' '}
                    <Link href="/politica-privacidade">
                        Política de Privacidade
                    </Link>
                    .
                </p>
            </>
        ),
    },
    {
        id: 'tema',
        title: 'Tema claro/escuro',
        body: (
            <p className="mb-0">
                O botão de tema (lua/sol) no menu superior alterna entre tema claro e
                escuro. A escolha fica salva no aparelho e é aplicada
                automaticamente nas próximas vezes que você abrir o app.
            </p>
        ),
    },
];

/* ────────────────────────────────────────────────────────────────────────
 * Central do Personal (nova)
 * ──────────────────────────────────────────────────────────────────────── */
const personalSections: HelpSection[] = [
    {
        id: 'offline-personal',
        title: 'Usar o app na academia sem sinal',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> você acompanha o
                    treino no lugar onde o sinal costuma sumir — porão, sala de
                    musculação, subsolo. O Venafit guarda no seu aparelho as
                    telas que você já abriu com internet, para que o
                    acompanhamento não pare quando a rede cai.
                </p>
                <p className="mb-2">
                    <strong>O que funciona sem internet:</strong>
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Sua lista de alunos</strong> — a última versão
                        salva no aparelho. Um aviso no topo indica quando a
                        lista veio dessa cópia.
                    </li>
                    <li>
                        <strong>Os planos de treino que você já abriu</strong>{' '}
                        naquele aparelho, com os exercícios de cada fase.
                    </li>
                    <li>
                        <strong>Ajustar série e carga</strong> pelo card do
                        exercício. A alteração é gravada no aparelho na hora
                        (o card mostra &quot;salvo neste dispositivo&quot;) e
                        enviada sozinha ao aluno quando a internet voltar —
                        você pode fechar o app no meio.
                    </li>
                </ul>
                <p className="mb-2">
                    <strong>O que precisa de internet:</strong> cadastrar,
                    editar ou desvincular aluno, criar e apagar fases,
                    financeiro, agenda e qualquer tela que você ainda não tenha
                    aberto naquele aparelho. Nessas, o app avisa que está sem
                    conexão e <em>nada</em> é alterado pela metade.
                </p>
                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> abra uma vez, com
                    internet, o plano dos alunos que você vai acompanhar no
                    dia — é isso que deixa a tela disponível offline depois. Um
                    selo no topo da periodização mostra quantos ajustes ainda
                    estão esperando conexão; enquanto ele estiver lá, o aluno
                    ainda não recebeu a alteração.
                </p>
            </>
        ),
    },
    {
        id: 'painel-personal',
        title: 'Área do Personal',
        body: (
            <>
                <p className="mb-2">
                    É o seu painel de trabalho. No topo aparecem os números de{' '}
                    <strong>Total de Alunos</strong> e <strong>Ativos</strong>,
                    e logo abaixo as abas com tudo que você gerencia:{' '}
                    <Link href="#convidar-alunos">Meus Alunos</Link>,{' '}
                    <Link href="#retencao">Retenção</Link>,{' '}
                    <Link href="#exercicios">Meus Exercícios</Link>,{' '}
                    <Link href="#personalizacao">Personalização</Link>,{' '}
                    <Link href="#autorregulacao-config">Autorregulação</Link>,{' '}
                    <Link href="#periodizacao-biblioteca">
                        Minha Biblioteca de Treinos
                    </Link>{' '}
                    e a{' '}
                    <Link href="#biblioteca-publica">Biblioteca Pública</Link>.
                    Assinantes <Link href="#plano-pro">PRO</Link> têm ainda a
                    aba <Link href="#anuncios">Meus Anúncios</Link>.
                </p>
                <p className="mb-2">
                    <Link href="#agenda">Agenda</Link> e{' '}
                    <Link href="#desafios">Desafios</Link> ficam como botões de
                    acesso rápido no topo do painel (não abas).
                </p>
                <p className="mb-0">
                    Quer ver como o app aparece para quem você treina? Use{' '}
                    <strong>Ver como Aluno</strong> no menu superior — e volte
                    ao painel pelo mesmo botão.
                </p>
            </>
        ),
    },
    {
        id: 'convidar-alunos',
        title: 'Adicionar e gerenciar alunos',
        body: (
            <>
                <p className="mb-2">
                    Na aba <strong>Meus Alunos</strong>, toque em{' '}
                    <strong>+ Adicionar Aluno</strong> e preencha nome,
                    e-mail, data de nascimento, sexo e telefone — CPF é
                    opcional aqui, o aluno completa ao trocar a senha no
                    primeiro login. Se o e-mail é novo, o aluno já entra
                    vinculado a você e
                    recebe por e-mail uma senha temporária, que troca no
                    primeiro login. Se o e-mail já tem conta, enviamos um
                    pedido de vínculo — o aluno precisa confirmar na
                    própria conta antes de ficar vinculado. Até ele
                    aceitar, o cartão mostra só o e-mail: os dados e o
                    treino dele ficam fechados para você, e no menu{' '}
                    <strong>⋯</strong> dá para cancelar o pedido. Se ele
                    recusar, o pedido sai da sua lista.
                </p>
                <p className="mb-2">
                    Cada aluno mostra um selo de situação:{' '}
                    <strong>Ativo</strong>,{' '}
                    <strong>Aguardando o aluno aceitar</strong> (pedido de
                    vínculo ainda sem resposta),{' '}
                    <strong>Aguardando confirmação</strong> (o aluno ainda
                    precisa aceitar a reativação) ou <strong>Inativo</strong>.
                </p>
                <p className="mb-2">
                    Ao lado fica o selo do treino: <strong>Sem treino</strong>,{' '}
                    <strong>Treino vence em N dias</strong> (a partir de 7
                    dias antes do término), <strong>Treino vencido</strong>{' '}
                    ou o treino atual com a data de término. Quando o aluno
                    não tem treino, o botão principal do cartão vira{' '}
                    <strong>+ Montar treino</strong> e já abre a criação (veja{' '}
                    <Link href="#periodizacao-aluno">Treino do aluno</Link>).
                    Se algum aluno estiver com o treino vencido, aparece no
                    topo da lista o filtro{' '}
                    <strong>Todos / Treino vencido</strong>, para ver de uma vez
                    quem precisa de treino novo.
                </p>
                <p className="mb-2">
                    Nos cartões você acessa{' '}
                    <strong>Treino do aluno</strong>, que abre o treino da
                    semana dele já pronto para ajustar e finalizar, além
                    de{' '}
                    <Link href="#periodizacao-aluno">Treinos</Link> (todos os
                    treinos dele),{' '}
                    <Link href="#plano-alimentar-personal">
                        Plano Alimentar
                    </Link>
                    , <Link href="#evolucao-personal">Evolução</Link>,{' '}
                    <Link href="#financeiro-personal">Financeiro</Link> e{' '}
                    <Link href="#feedback-personal">Feedback</Link> do
                    aluno.
                </p>
                <p className="mb-0">
                    <strong>Editar</strong> fica no rodapé do cartão; as ações{' '}
                    <strong>Ativar</strong>/<strong>Desativar</strong> e{' '}
                    <strong>Desvincular</strong> ficam no menu{' '}
                    <strong>⋯</strong> do cartão. Desativar tira do aluno, na
                    hora, o treino que você montou (o que ele comprou na loja
                    continua com ele) e pausa a mensalidade automática; ao
                    reativar, ele confirma o pedido e o treino volta.
                    Desvincular não apaga a
                    conta do aluno — remove só o vínculo com você. Sem um
                    personal, ele passa a montar o próprio treino. No plano
                    gratuito você mantém{' '}
                    <strong>até 3 alunos</strong>; com o{' '}
                    <Link href="#plano-pro">Plus ou o PRO</Link> os alunos
                    são ilimitados. Voltando ao gratuito com mais de 3, os
                    excedentes ficam em espera (veja{' '}
                    <Link href="#plano-pro">Planos do personal</Link>).
                </p>
            </>
        ),
    },
    {
        id: 'janela-de-registro-personal',
        title: 'Janela de registro: até quando o aluno pode marcar o treino',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> sem um prazo
                    definido, &quot;quando&quot; o aluno registra um treino é
                    ambíguo —
                    ele pode marcar um treino de terça só na sexta, e isso
                    conta como aderência real? A{' '}
                    <GlossaryLink id="janela-de-registro">
                        janela de registro
                    </GlossaryLink>{' '}
                    resolve isso: você define, por aluno, até quando um
                    registro conta como &quot;no prazo&quot; antes de ficar
                    marcado como <strong>tardio</strong>. Importante: um registro
                    tardio <strong>nunca é apagado ou recusado</strong> — ele
                    é salvo do mesmo jeito, só fica sinalizado, para você
                    diferenciar consistência real de registro tardio.
                </p>
                <p className="mb-2">
                    <strong>Passo a passo:</strong>
                </p>
                <ol className="mb-2 ps-3">
                    <li>
                        Na aba <strong>Meus Alunos</strong>, toque em{' '}
                        <strong>Editar</strong> no cartão do aluno.
                    </li>
                    <li>
                        Escolha a janela: <strong>mesmo dia</strong>,{' '}
                        <strong>24 horas</strong>, <strong>48 horas</strong>{' '}
                        (padrão) ou <strong>sem limite</strong>.
                    </li>
                    <li>Salve — vale a partir dali, sem afetar o histórico já registrado.</li>
                </ol>
                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> use{' '}
                    <strong>mesmo dia</strong> ou <strong>24h</strong> só com
                    alunos que você quer cobrar disciplina rígida de horário
                    — para a maioria, <strong>48h</strong> já separa bem
                    quem treina e demora a confirmar de quem realmente não
                    treinou. Evite <strong>sem limite</strong> por padrão:
                    ele torna o sinal de &quot;tardio&quot; inútil para
                    identificar quem está sumindo (veja a aba{' '}
                    <Link href="#retencao">Retenção</Link>).
                </p>
            </>
        ),
    },
    {
        id: 'retencao',
        title: 'Retenção',
        body: (
            <>
                <p>
                    Na aba <strong>Retenção</strong> você vê há quantos dias
                    cada aluno não registra um treino, para agir antes que ele
                    abandone o acompanhamento. Direto da lista você pode{' '}
                    <strong>enviar um lembrete</strong> ao aluno.
                </p>
                <p className="mb-0">
                    Os números do painel (ativos, quantos treinaram na semana,
                    quantos estão em risco) são grátis. A lista de{' '}
                    <strong>quem</strong> está em risco, com os dias parados e o
                    lembrete, faz parte do{' '}
                    <Link href="#plano-pro">plano PRO</Link> a partir de
                    27/11/2026 — até lá continua liberada para todos.
                </p>
            </>
        ),
    },
    {
        id: 'financeiro-personal',
        title: 'Financeiro (PRO)',
        body: (
            <>
                <p>
                    O financeiro controla as mensalidades dos seus alunos:
                    quanto cada um paga, quando vence, quem já pagou e quem
                    está atrasado. É um controle seu. A Venafit não recebe,
                    não processa e não mostra dados de pagamento; a forma de
                    pagamento você combina direto com o aluno.
                </p>
                <p>
                    <strong>Mensalidade automática.</strong> No{' '}
                    <strong>Financeiro</strong> do cartão do aluno, defina uma
                    vez o valor, a periodicidade (mensal, trimestral,
                    semestral ou anual) e o primeiro vencimento. O app lança
                    cada cobrança sozinho, cerca de um mês antes do
                    vencimento. Dia 31 cai no último dia dos meses mais
                    curtos. Dá para pausar, alterar ou encerrar quando
                    quiser. Para o que não se repete (pacote de aulas,
                    avaliação), use a <strong>cobrança avulsa</strong>.
                </p>
                <p>
                    <strong>Aluno que parou de treinar.</strong> Ao{' '}
                    <strong>desativar</strong> ou <strong>desvincular</strong>{' '}
                    o aluno (ou quando ele sai sozinho), a mensalidade
                    automática dele é pausada na hora: as cobranças que ainda
                    iam vencer saem da lista, e ele não recebe mais lembretes.
                    O que já venceu continua no histórico, para você receber
                    ou apagar. Se ele voltar, a mensalidade fica pausada até
                    você tocar em <strong>Retomar</strong>, e recomeça a partir
                    do dia, sem cobrar os meses em que ficou parado.
                </p>
                <p>
                    <strong>Registrar o pagamento.</strong> Em{' '}
                    <strong>Confirmar pagamento</strong>, informe a data real,
                    a forma (PIX, dinheiro, cartão, transferência) e o valor
                    recebido, se foi diferente. O aluno recebe a confirmação
                    no app. Quando o aluno toca em{' '}
                    <strong>Já paguei</strong>, você é avisado na hora e a
                    cobrança aparece em destaque: confirme, ou toque em{' '}
                    <strong>Não identifiquei</strong> para ele ser avisado.
                </p>
                <p>
                    <strong>Painel financeiro.</strong> Na aba{' '}
                    <Link href="/personal/financeiro">Financeiro</Link> da área
                    do personal: recebido e a receber no mês, total em atraso,
                    receita recorrente, previsão de 30 dias, inadimplência, o
                    gráfico dos últimos 12 meses e a lista{' '}
                    <strong>Cobrar agora</strong>, com os botões de lembrar
                    pelo app e de WhatsApp (mensagem pronta, enviada do seu
                    número). Em <strong>Meus Alunos</strong>, cada cartão
                    mostra um selo com a situação do aluno.
                </p>
                <p>
                    <strong>Exportar.</strong> O painel gera uma planilha (CSV)
                    com os pagamentos de um período (data, aluno, valor e
                    forma), base para o Carnê-Leão ou para o seu contador. No
                    app Android, a planilha é enviada pelo compartilhamento
                    (e-mail, Drive).
                </p>
                <p>
                    <strong>Bloqueio por atraso.</strong> Ligado no painel, o
                    aluno com mensalidade vencida perde o acesso ao plano de
                    treino, ao plano alimentar e à evolução até você confirmar
                    o pagamento. Você escolhe a tolerância (dias depois do
                    vencimento) e pode isentar alunos específicos. Enquanto um
                    “Já paguei” espera a sua confirmação, aquela cobrança não
                    bloqueia. O aluno continua entrando no app, recebendo
                    notificações e registrando os treinos já baixados.
                </p>
                <p className="mb-0">
                    O financeiro faz parte do{' '}
                    <Link href="#plano-pro">plano PRO</Link> a partir de
                    27/11/2026 (até lá, funciona em qualquer plano). Sem o PRO,
                    o histórico continua visível e exportável, mas não dá para
                    lançar cobranças, registrar pagamentos nem enviar
                    lembretes.
                </p>
            </>
        ),
    },
    {
        id: 'financeiro-avisos',
        title: 'Avisos do financeiro',
        body: (
            <>
                <p>
                    Os avisos saem pelo app (notificação e sino) entre 8h e 21h,
                    horário de Brasília, e você escolhe quais ficam ligados em{' '}
                    <Link href="/personal/financeiro#avisos">
                        Financeiro → Avisos automáticos
                    </Link>
                    .
                </p>
                <ul>
                    <li>
                        <strong>Para o aluno:</strong> lembrete antes do
                        vencimento (1 a 10 dias), no dia e depois, se não
                        pagou (1 a 15 dias de atraso); aviso de cobrança nova;
                        confirmação do pagamento; aviso de acesso pausado e de
                        acesso liberado. Os lembretes podem ir também por
                        e-mail.
                    </li>
                    <li>
                        <strong>Para você:</strong> o “Já paguei” do aluno, na
                        hora, e um resumo por dia quando há o que fazer
                        (pagamentos para confirmar, cobranças vencendo hoje ou
                        que venceram ontem).
                    </li>
                </ul>
                <p className="mb-0">
                    Cada lembrete sai uma vez só por cobrança, e todos param
                    quando o aluno toca em “Já paguei” ou você confirma o
                    pagamento. O botão <strong>Lembrar pelo app</strong> manda
                    um lembrete na hora (um por cobrança por dia). Nenhum
                    aviso traz chave PIX ou dado bancário. No Android, os
                    avisos ficam no canal <strong>Mensalidades</strong>, que
                    pode ser silenciado separadamente nas configurações do
                    aparelho.
                </p>
            </>
        ),
    },
    {
        id: 'feedback-personal',
        title: 'Feedback do aluno',
        body: (
            <p className="mb-0">
                Pelo cartão do aluno em <strong>Feedback</strong> você vê a
                nota que o aluno deu para cada{' '}
                <GlossaryLink id="macrociclo">macrociclo</GlossaryLink>,{' '}
                <GlossaryLink id="mesociclo">mesociclo</GlossaryLink> e{' '}
                <GlossaryLink id="microciclo-periodo">microciclo</GlossaryLink>{' '}
                (satisfação e RPE), para calibrar os próximos ciclos com base
                na experiência real dele.
            </p>
        ),
    },
    {
        id: 'comentarios-personal',
        title: 'Comentários dos alunos',
        body: (
            <>
                <p className="mb-2">
                    Ao concluir o treino, o aluno pode deixar um{' '}
                    <GlossaryLink id="comentario-treino">comentário</GlossaryLink>{' '}
                    para você: sensação, marcadores de um toque e texto. Você
                    recebe o aviso no app e no navegador, e tocar no aviso abre
                    o comentário. Relato de dor na mesma região pela terceira
                    vez em três semanas chega como alerta destacado.
                </p>
                <p className="mb-2">
                    Em <Link href="/personal/comentarios">Comentários</Link>{' '}
                    (atalho no painel, com o número de não lidos), filtre por{' '}
                    <strong>Não lidos</strong>, <strong>Dor</strong> ou{' '}
                    <strong>Todos</strong>. Cada card traz o resumo do treino
                    (duração, volume, RPE, foto do check-in e as anotações das
                    séries). Reaja com um toque ou responda em até 500
                    caracteres: o aluno recebe o aviso e vê a resposta.
                </p>
                <p className="mb-0">
                    O comentário fica 60 dias e depois é apagado. Os
                    comentários também aparecem no Feedback de cada aluno e no
                    topo do Acompanhar. Se o aluno se desvincular, os
                    comentários dele para você são apagados.
                </p>
            </>
        ),
    },
    {
        id: 'relatorio-acompanhamento',
        title: 'Relatório de acompanhamento',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    Todo mês (a partir do dia 3) ou a cada dois meses, o app
                    monta um relatório por aluno em{' '}
                    <Link href="/personal/relatorios">Relatórios</Link>. A
                    frequência se escolhe na própria tela.
                </p>
                <ul className="mb-2">
                    <li>
                        <strong>Números do período</strong>, calculados sem IA:
                        aderência à meta semanal, sensação média, RPE, dores por
                        região, recordes e exercícios sem progressão.
                    </li>
                    <li>
                        <strong>Leitura dos comentários</strong> pela IA: resumo,
                        pontos de atenção e sinais positivos. Cada ponto mostra
                        de onde veio (a data e o treino do comentário, ou o
                        número); o que não tem evidência é descartado. A IA não
                        faz diagnóstico.
                    </li>
                    <li>
                        <strong>Pauta para decidir</strong>, com{' '}
                        <strong>Aplicar</strong> (leva ao editor, à evolução ou
                        ao feedback) e <strong>Registrar decisão</strong>.
                    </li>
                    <li>
                        <strong>Decisões</strong>: o que você decidiu fica na
                        ficha do aluno, e o relatório seguinte diz se funcionou.
                    </li>
                </ul>
                <p className="mb-2">
                    O painel ordena a carteira pela{' '}
                    <GlossaryLink id="nota-de-atencao">nota de atenção</GlossaryLink>
                    . Com menos de 3 comentários no período, o relatório sai só
                    com números. Na ficha do aluno (Feedback), &quot;Gerar
                    relatório agora&quot; lê os últimos 30 dias, útil antes de
                    uma reavaliação (5 por mês).
                </p>
                <p className="mb-0">
                    Privacidade: antes de ir para a IA, o texto perde nome,
                    telefone, e-mail, documentos e links; o relatório guarda
                    só a data, o treino e os marcadores de cada comentário. O
                    aluno pode pedir para ficar só com os números. O relatório
                    fica até 24 meses enquanto houver vínculo; quem sai do PRO
                    continua lendo os antigos.
                </p>
            </>
        ),
    },
    {
        id: 'anamnese-personal',
        title: 'Anamnese do personal',
        body: (
            <>
                <p className="mb-2">
                    No cartão do aluno, em <strong>Anamnese</strong>, você pede
                    que ele responda o questionário — ele recebe uma
                    notificação e um aviso na tela inicial do app — ou
                    preenche em nome dele, com declaração de
                    responsabilidade. O selo no cartão mostra se está
                    pendente ou respondida.
                </p>
                <p className="mb-0">
                    As respostas ficam agrupadas por tema (objetivo,
                    experiência, disponibilidade, local, dores e lesões,
                    preferências), com a triagem de segurança (PAR-Q)
                    destacada quando sinaliza risco. No editor de treinos, o
                    botão <strong>Ver anamnese</strong> abre as respostas sem
                    você sair da tela. Ela nunca gera treino sozinha: é você
                    quem monta as séries.
                </p>
            </>
        ),
    },
    {
        id: 'exercicios',
        title: 'Meus Exercícios',
        body: (
            <>
                <p className="mb-2">
                    Complemente o catálogo do sistema com exercícios seus. Em{' '}
                    <strong>+ Novo Exercício</strong> defina nome, grupo
                    muscular, categoria, uma descrição e o vídeo de execução.
                    Use a busca e o filtro por grupo muscular para achá-los
                    depois.
                </p>
                <p className="mb-0">
                    No plano gratuito você aponta o vídeo por{' '}
                    <strong>URL</strong> (por exemplo, um link do YouTube). Com
                    o <Link href="#plano-pro">PRO</Link>, você também pode{' '}
                    <strong>subir o arquivo de vídeo</strong> direto do
                    aparelho ou importar de um <strong>TikTok</strong>, com a
                    sua própria mídia.
                </p>
            </>
        ),
    },
    {
        id: 'autorregulacao-config',
        title: 'Autorregulação (configurações)',
        body: (
            <p className="mb-0">
                Na aba <strong>Autorregulação</strong> você ajusta os
                parâmetros que definem as zonas de{' '}
                <GlossaryLink id="autorregulacao">autorregulação</GlossaryLink>{' '}
                dos seus alunos — por exemplo, a partir de qual diferença
                entre RPE previsto e RPE alvo o app classifica o dia como{' '}
                <GlossaryLink id="supercompensacao">
                    Supercompensação
                </GlossaryLink>{' '}
                ou Fadiga, e quando sugerir um{' '}
                <GlossaryLink id="deload">deload</GlossaryLink>. Veja o manual
                completo em{' '}
                <Link href="#autorregulacao-rpe-rir">
                    Periodização + Autorregulação por RPE/RIR
                </Link>
                .
            </p>
        ),
    },
    {
        id: 'substituicao-ia',
        title: 'Substituição por IA',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    Na aba <strong>Substituição por IA</strong> você liga ou
                    desliga a <strong>Substituição Inteligente</strong> para
                    os seus alunos. Com ela ativa, o aluno que não conseguir
                    usar o equipamento prescrito recebe de 2 a 3 alternativas
                    na hora, respeitando o grupo muscular, o objetivo do
                    treino, o nível dele e as restrições da{' '}
                    <GlossaryLink id="anamnese-do-personal">anamnese do personal</GlossaryLink>.
                </p>
                <p className="mb-2">
                    Para conter o custo da IA há dois tetos mensais: até{' '}
                    <strong>15 sugestões por aluno</strong> e até{' '}
                    <strong>250 somando todos os seus alunos</strong>. Uma
                    sugestão que o app já tem guardada do mesmo dia não conta.
                    Passado o teto, o aluno
                    continua recebendo alternativas, escolhidas pela biblioteca
                    de exercícios, sem IA.
                </p>
                <p className="mb-0">
                    É um recurso do{' '}
                    <Link href="#plano-pro">plano PRO</Link>. Para travar um
                    exercício específico contra troca, use o{' '}
                    <Link href="#exercicio-nao-substituivel">
                        marcador de não-substituível
                    </Link>{' '}
                    na prescrição.
                </p>
            </>
        ),
    },
    {
        id: 'periodizacao-biblioteca',
        title: 'Minha Biblioteca de Treinos',
        body: (
            <>
                <p className="mb-2">
                    Aqui ficam seus{' '}
                    <GlossaryLink id="template-modelo">
                        treinos prontos
                    </GlossaryLink>{' '}
                    (iniciante, hipertrofia, emagrecimento...): monte uma vez
                    e copie para quantos alunos quiser. Em{' '}
                    <strong>+ Novo treino</strong> você cria um do zero e
                    monta os treinos e exercícios no mesmo editor do aluno
                    (veja{' '}
                    <Link href="#montar-treino">Montar um treino passo a passo</Link>
                    ). Também dá para trazer o treino de um aluno para cá com{' '}
                    <strong>Salvar na biblioteca</strong>, na lista de treinos
                    dele.
                </p>
                <p className="mb-2">
                    Em cada treino você pode <strong>Copiar para aluno</strong>,{' '}
                    <strong>Editar</strong> os dados (nome, objetivo, pasta e
                    visibilidade), <strong>Duplicar</strong> ou{' '}
                    <strong>Remover</strong>. As <strong>pastas</strong>{' '}
                    organizam a biblioteca e viram filtro na hora de copiar. O
                    selo de usos mostra quantas vezes o treino já foi copiado,
                    e você pode ordenar por <strong>Mais usados primeiro</strong>.
                    O aluno sempre recebe uma cópia: ajustar o treino dele não
                    muda o da biblioteca.
                </p>
                <p className="mb-0">
                    Sobre a <strong>visibilidade</strong>: no plano gratuito,
                    seus treinos ficam disponíveis para revisão da equipe
                    Venafit e podem entrar na{' '}
                    <Link href="#biblioteca-publica">Biblioteca Pública</Link>{' '}
                    (o selo mostra se estão Pendentes, Aprovados ou
                    Rejeitados). Com o <Link href="#plano-pro">PRO</Link> você
                    pode manter os treinos <strong>privados</strong>, só seus.
                </p>
            </>
        ),
    },
    {
        id: 'biblioteca-publica',
        title: 'Biblioteca Pública',
        body: (
            <p className="mb-0">
                Reúne treinos prontos da equipe Venafit e de outros personals
                que escolheram compartilhar e foram aprovados. Você pode buscar
                por nome ou objetivo e <strong>Copiar para aluno</strong> —
                um bom atalho para começar rápido e depois ajustar. Eles
                também aparecem em <strong>Copiar da biblioteca</strong>, na
                hora de criar o treino de um aluno.
            </p>
        ),
    },
    {
        id: 'loja-passo-a-passo',
        title: 'Criar um plano para vender na loja: passo a passo',
        body: (
            <>
                <p className="mb-2">
                    Onde fica no painel do personal: na{' '}
                    <strong>Área do Personal</strong>, aba{' '}
                    <strong>Minha Biblioteca de Treinos</strong>. É ali que
                    você monta o plano e o envia para a loja. As vendas e a
                    situação de cada programa ficam no{' '}
                    <Link href="/parceiro">painel do parceiro</Link>.
                </p>
                <ol className="mb-2 ps-3">
                    <li>
                        <strong>Candidate-se (só na primeira vez):</strong> em
                        Minha Biblioteca de Treinos, no fim da lista, toque em{' '}
                        <strong>Venda seus treinos na loja: veja como</strong>{' '}
                        (ou abra <Link href="/loja/vender">/loja/vender</Link>).
                        Informe o CREF e o que pretende vender. A equipe confere
                        e responde por e-mail.
                    </li>
                    <li>
                        <strong>Aceite o Termo do Autor:</strong> aprovado,
                        abra o <Link href="/parceiro">painel do parceiro</Link>{' '}
                        e toque em <strong>Ler e aceitar o termo</strong>.
                    </li>
                    <li>
                        <strong>Monte o plano:</strong> em Minha Biblioteca de
                        Treinos, toque em <strong>+ Novo treino</strong> e
                        depois em <strong>Montar treinos</strong>. São pelo
                        menos 2 treinos, todos com exercícios e todo exercício
                        com vídeo. Exercício que não existe no app: no buscador,
                        use <strong>Criar exercício com meu vídeo</strong>.
                    </li>
                    <li>
                        <strong>Envie para a loja:</strong> no card do treino,
                        toque em <strong>Vender na loja</strong>. Preencha a
                        ficha (título, resumo, nível, objetivos, local,
                        descrição) e escolha o preço. O formulário mostra as
                        checagens; corrija o que impedir o envio e toque em{' '}
                        <strong>Enviar para revisão</strong>.
                    </li>
                    <li>
                        <strong>Acompanhe:</strong> o card do treino mostra{' '}
                        &quot;Loja: Em revisão&quot;. A resposta chega por
                        e-mail. Aprovado, o programa entra na loja; em{' '}
                        <strong>Meus programas</strong>, no painel do parceiro,
                        você envia a capa, copia o link de divulgação, pausa ou
                        envia alterações.
                    </li>
                </ol>
                <p className="mb-0">
                    Os botões &quot;Vender na loja&quot; só aparecem depois que
                    a candidatura é aprovada.
                </p>
            </>
        ),
    },
    {
        id: 'loja-autor',
        title: 'Vender seus programas na loja',
        body: (
            <>
                <p className="mb-2">
                    Profissionais de Educação Física com <strong>CREF
                    ativo</strong> podem vender programas de treino na loja do
                    aluno. O autor é um parceiro do Venafit com a loja ligada:
                    usa o mesmo código, o mesmo painel (<code>/parceiro</code>)
                    e o mesmo repasse mensal da parceria. Não precisa ter o
                    PRO. Para começar, candidate-se em{' '}
                    <Link href="/loja/vender">Vender seus treinos</Link>: a
                    equipe confere o CREF na consulta pública do CONFEF e
                    responde por e-mail. Aprovado, aceite o{' '}
                    <Link href="/loja/termo-do-autor">Termo do Autor</Link> no
                    painel.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Como publicar:</strong> monte o programa em
                        Minha Biblioteca de Treinos e use{' '}
                        <strong>Vender na loja</strong> no card do treino.
                        Escreva a ficha (descrição, nível, objetivos, local e
                        preço), confira as checagens e envie. O programa entra
                        na fila de revisão da equipe, e a resposta chega por
                        e-mail. Se o treino estava na Biblioteca Pública, ele
                        sai de lá e fica só com você.
                    </li>
                    <li>
                        <strong>O que vai à venda é uma cópia congelada:</strong>{' '}
                        você continua editando o seu treino, e a loja não muda
                        sozinha. Para mudar um programa já aprovado (ficha,
                        preço, capa ou o conteúdo do treino), use{' '}
                        <strong>Loja: enviar alteração</strong> no card do
                        treino ou <strong>Alterar</strong> em Meus programas,
                        no painel. A vitrine continua com a versão aprovada até
                        a equipe revisar, e quem já comprou fica com a versão
                        que comprou. O preço muda no máximo uma vez a cada 30
                        dias.
                    </li>
                    <li>
                        <strong>Recusado?</strong> O motivo aparece no painel e
                        no e-mail. Ajuste o treino e use{' '}
                        <strong>Enviar para revisão</strong> de novo. Enquanto
                        está na fila, dá para cancelar o envio.
                    </li>
                    <li>
                        <strong>Pausar:</strong> em Meus programas, no painel,{' '}
                        <strong>Pausar</strong> tira o programa da vitrine, e{' '}
                        <strong>Voltar à vitrine</strong> o devolve. Um
                        programa pausado pela equipe só volta pela equipe.
                    </li>
                    <li>
                        <strong>Exercício que não existe no app:</strong> no
                        buscador de exercícios do editor, use{' '}
                        <strong>Criar exercício com meu vídeo</strong>. O
                        exercício fica em Meus exercícios. Na publicação, o
                        vídeo é copiado para a pasta do programa: apagar ou
                        trocar o original não tira o vídeo de quem comprou.
                    </li>
                    <li>
                        <strong>Vídeo para a biblioteca do app:</strong> em Meus
                        exercícios, <strong>Oferecer à biblioteca</strong>{' '}
                        autoriza a equipe a levar aquele vídeo para a biblioteca
                        geral, com o crédito &quot;Vídeo: seu nome · seu
                        CREF&quot;, que aparece para todo aluno que treinar
                        com ele. Dá para retirar a oferta até a equipe levar o
                        vídeo; trocar o vídeo apaga a autorização.
                    </li>
                    <li>
                        <strong>Comentários:</strong> a página do programa
                        mostra os comentários de quem comprou e autorizou, com o
                        primeiro nome, depois da revisão da equipe.
                    </li>
                    <li>
                        <strong>O que impede publicar:</strong> menos de 2
                        treinos, treino vazio, exercício sem vídeo e link
                        externo (YouTube, Vimeo, Instagram, TikTok). Vídeo que
                        só toca depois de baixar inteiro gera um aviso: exporte
                        de novo com a opção de otimizar para a web.
                    </li>
                    <li>
                        <strong>Quanto você recebe:</strong> uma parte do valor
                        líquido de cada venda (padrão: 70% pela vitrine da loja
                        e 85% quando você mesmo traz o comprador, pelo seu link
                        ou código). A venda entra no painel em carência de 30
                        dias; estorno anula a sua parte.
                    </li>
                    <li>
                        <strong>Divulgar:</strong> em{' '}
                        <strong>Meus programas</strong>, no painel do
                        parceiro, copie o link de cada programa. O link da sua
                        vitrine na loja é <code>/loja/autor/SEU-CODIGO</code>.
                    </li>
                </ul>
                <p className="mb-0">
                    Quem comprou nunca perde o plano, mesmo que o programa saia
                    da loja. O painel não mostra nenhum dado de quem comprou.
                </p>
            </>
        ),
    },
    {
        id: 'montar-treino',
        title: 'Montar um treino passo a passo',
        body: (
            <>
                <p className="mb-2">
                    O editor é o mesmo no treino do aluno (simples ou
                    periodização) e nos treinos de{' '}
                    <Link href="#periodizacao-biblioteca">
                        Minha Biblioteca de Treinos
                    </Link>
                    . Ele anda por etapas, mostradas no topo, com uma dica do
                    que fazer em seguida:
                </p>
                <ol className="mb-2">
                    <li>
                        <strong>Fase</strong> (só na periodização): nome, fase,
                        duração e metodologia do{' '}
                        <GlossaryLink id="mesociclo">mesociclo</GlossaryLink>.
                        Sem esses quatro campos a fase não é salva. No treino
                        simples essa etapa não existe.
                    </li>
                    <li>
                        <strong>Treinos:</strong>{' '}
                        <strong>+ Adicionar treino</strong> cria um dia de
                        academia. O ícone de copiar duplica um treino, e a
                        alça <strong>⠿</strong> muda a ordem. Em{' '}
                        <strong>Nome dos treinos → Alterar</strong> você
                        escolhe o que o aluno lê em cada um: dia da semana,
                        letra ou número e um nome livre, em qualquer
                        combinação (por exemplo,{' '}
                        <em>Segunda · Treino A · Peito e Tríceps</em>). O dia e
                        o nome você preenche dentro de cada treino. Trocar o
                        formato não apaga nada: dias, letras e nomes já
                        preenchidos voltam se você ligar a opção de novo.
                    </li>
                    <li>
                        <strong>Exercícios:</strong>{' '}
                        <strong>+ Exercício da biblioteca</strong> permite
                        marcar vários e adicioná-los separados ou como{' '}
                        <GlossaryLink id="combinacao">bi-set, tri-set</GlossaryLink>{' '}
                        e parecidos. <strong>+ Manual</strong> é para o que
                        não está na biblioteca.
                    </li>
                    <li>
                        <strong>Séries e carga:</strong> toque no exercício. A
                        aba Prescrição tem as séries, o descanso e a
                        intensidade (carga, % de 1RM, cadência e RPE); Técnica
                        e Mídia são ajuste fino. <strong>Prescrição geral</strong>{' '}
                        preenche todos os exercícios do treino de uma vez. Para
                        repetições diferentes em cada série (pirâmide 12/10/8,
                        escada 1-2-3-2-1), escolha <strong>Por série</strong>{' '}
                        e preencha um campo por série; o{' '}
                        <strong>Livre (texto)</strong> fica para o que não é
                        número. Num bloco em circuito, o descanso do último
                        exercício é o descanso entre as rodadas.
                    </li>
                </ol>
                <p className="mb-0">
                    O editor salva a cada card concluído e mostra o estado no
                    rodapé. As dicas somem no <strong>×</strong> e voltam pelo
                    botão <strong>Dicas</strong>. Para ajustar um treino que o
                    aluno já está fazendo, use{' '}
                    <Link href="#periodizacao-aluno">Treino do aluno</Link>.
                </p>
            </>
        ),
    },
    {
        id: 'periodizacao-aluno',
        title: 'Treino do aluno',
        body: (
            <>
                <p className="mb-2">
                    <strong>Para começar o treino de um aluno:</strong> no
                    cartão dele, toque em <strong>+ Montar treino</strong>{' '}
                    (aparece quando ele está sem treino) ou em{' '}
                    <strong>Treinos → + Criar treino</strong>. Escolha como
                    começar:
                </p>
                <ul className="mb-2">
                    <li>
                        <strong>Treino simples</strong> (já vem marcado):
                        treinos por dia da semana ou A/B/C, como uma ficha. É
                        o caminho mais rápido.
                    </li>
                    <li>
                        <strong>Copiar da biblioteca:</strong> parte de um
                        treino de{' '}
                        <Link href="#periodizacao-biblioteca">
                            Minha Biblioteca de Treinos
                        </Link>{' '}
                        ou da{' '}
                        <Link href="#biblioteca-publica">Biblioteca Pública</Link>
                        .
                    </li>
                    <li>
                        <strong>Copiar de outro aluno:</strong> usa um treino
                        que você já montou para outro aluno, sem salvar na
                        biblioteca antes. Só aparecem alunos ainda vinculados a
                        você. As datas ficam em branco para você definir.
                    </li>
                    <li>
                        <strong>Periodização:</strong> fases com semanas de
                        ajuste, RPE e deload (veja o manual abaixo).
                    </li>
                </ul>
                <p className="mb-2">
                    Os dados vêm numa tela só e já preenchidos: nome sugerido,
                    objetivo (opcional), início hoje, atalhos de 4, 8 ou 12
                    semanas para o término, observações para o aluno e{' '}
                    <strong>Arquivar quando terminar</strong>, que tira o
                    treino do app do aluno sozinho depois da data final. Ao
                    criar, o app abre direto em{' '}
                    <strong>Treinos da semana</strong> para você adicionar os
                    treinos e exercícios (veja{' '}
                    <Link href="#montar-treino">Montar um treino passo a passo</Link>
                    ). O treino já nasce ativo: o aluno vê assim que você
                    adiciona os exercícios. Use{' '}
                    <strong>Visão do aluno</strong> para conferir como ele vai
                    ver.
                </p>
                <p className="mb-2">
                    O botão <strong>Treino do aluno</strong> no cartão dele
                    abre uma tela só, com o treino da semana corrente do{' '}
                    <GlossaryLink id="macrociclo">macrociclo</GlossaryLink>{' '}
                    ativo. Toque num exercício para abrir o mesmo cartão que
                    o aluno vê, com tudo dele num lugar só: séries e carga na
                    hora, <strong>+</strong> e <strong>×</strong> para
                    acrescentar ou tirar uma série,{' '}
                    <strong>Trocar exercício</strong> para escolher outro da
                    biblioteca mantendo séries e carga (a troca só grava
                    depois que você confirma) e, recolhido em{' '}
                    <strong>Editar tudo neste exercício</strong>, descanso,
                    RPE, técnica, vídeo e observações. Tudo salva sozinho. Na
                    lista, <strong>+ Exercício</strong> adiciona da
                    biblioteca (dá para marcar vários e montar um bi-set) e o{' '}
                    <strong>×</strong> exclui. O círculo ao lado da troca
                    marca o exercício como feito enquanto você acompanha o
                    aluno (vale só nessa tela e nessa sessão); o quadrado
                    acima da alça é outra coisa: seleciona exercícios para
                    juntar em bi-set pelo <strong>Agrupar como</strong>. Em{' '}
                    <strong>Treinos da semana</strong>,{' '}
                    <strong>+ Treino</strong> cria um novo e o{' '}
                    <strong>×</strong> no canto do cartão exclui. Toda
                    exclusão pede confirmação. Ao arrastar ou excluir um
                    treino, as letras acompanham a posição (o primeiro é
                    sempre A) e o histórico do aluno vai junto com cada
                    treino. Só quem
                    montou a série edita: o personal vinculado, ou o próprio
                    aluno quando ele mesmo montou o treino. No fim da sessão,{' '}
                    <strong>Finalizar treino</strong> registra no histórico
                    do aluno. Fases e semanas ficam em{' '}
                    <strong>Plano completo</strong>.
                </p>
                <p className="mb-2">
                    A ordem dos treinos e dos exercícios muda arrastando pela
                    alça <strong>⠿</strong> à esquerda de cada linha — na tela
                    do treino, na periodização e no editor. Um bi-set anda
                    inteiro, como um bloco. A nova ordem vai para o aluno na
                    hora; sem internet, ela não muda e o app avisa.
                </p>
                <p className="mb-2">
                    Pelo botão <strong>Treinos</strong> do cartão você vê
                    todos os treinos do aluno, em três abas:{' '}
                    <strong>Ativos</strong> (o que ele vê no app),{' '}
                    <strong>Arquivados</strong> (saíram do app dele, mas
                    continuam com você; dá para desarquivar) e{' '}
                    <strong>Lixeira</strong>. <strong>Excluir</strong> manda o
                    treino para a lixeira, onde ele fica 30 dias e pode ser
                    restaurado; depois disso é apagado de vez.
                </p>
                <p className="mb-0">
                    Na periodização, ao abrir o plano você organiza{' '}
                    <GlossaryLink id="mesociclo">mesociclos</GlossaryLink>,{' '}
                    <GlossaryLink id="microciclo-periodo">
                        microciclos
                    </GlossaryLink>{' '}
                    e os treinos. Um treino bom pode ir para a sua biblioteca
                    com <strong>Salvar na biblioteca</strong> — ele passa a
                    aparecer em{' '}
                    <Link href="#periodizacao-biblioteca">
                        Minha Biblioteca de Treinos
                    </Link>{' '}
                    para copiar para outros alunos.
                </p>
                <p className="mb-0">
                    Para tirar o máximo das semanas, veja o manual de{' '}
                    <Link href="#autorregulacao-rpe-rir">
                        Periodização + Autorregulação por RPE/RIR
                    </Link>{' '}
                    — como definir RPE alvo, ajustar carga e programar deloads.
                </p>
            </>
        ),
    },
    {
        id: 'exercicio-nao-substituivel',
        title: 'Exercício não-substituível',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> quando o
                    equipamento prescrito está indisponível, o aluno pode
                    pedir uma sugestão de troca por IA. Isso é ótimo na
                    maioria dos casos, mas alguns exercícios são{' '}
                    <strong>centrais do programa</strong> ou foram escolhidos
                    por um motivo técnico/de segurança específico (uma
                    restrição da anamnese, uma progressão que só faz sentido
                    naquele movimento) — trocá-los sem o seu aval pode
                    comprometer o plano. O toggle de{' '}
                    <GlossaryLink id="nao-substituivel">
                        não-substituível
                    </GlossaryLink>{' '}
                    te dá a palavra final sobre isso, exercício a exercício.
                </p>
                <p className="mb-2">
                    <strong>Passo a passo:</strong>
                </p>
                <ol className="mb-2 ps-3">
                    <li>
                        Abra a{' '}
                        <Link href="#periodizacao-aluno">
                            edição de treinos
                        </Link>{' '}
                        do aluno (ou de um{' '}
                        <Link href="#periodizacao-biblioteca">
                            ciclo reutilizável
                        </Link>
                        ) e ache o exercício desejado.
                    </li>
                    <li>
                        No campo de prescrição do exercício, defina{' '}
                        <strong>Nunca substituível</strong> (bloqueia a troca
                        sempre, mesmo que a regra automática de dor/restrição
                        liberaria),{' '}
                        <strong>Sempre substituível</strong> (libera mesmo
                        que a regra automática bloquearia) ou deixe{' '}
                        <strong>Sem restrição</strong> (padrão — segue a
                        regra automática da anamnese).
                    </li>
                    <li>
                        Salve o plano. O aluno passa a ver um selo de
                        bloqueio no card do exercício e não consegue abrir a
                        Substituição Inteligente para ele.
                    </li>
                </ol>
                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> use com
                    moderação — marcar tudo como não-substituível tira do
                    aluno a saída de emergência para quando o equipamento
                    realmente não está disponível na academia dele, e ele
                    pode acabar pulando a série em vez de adaptar. Reserve
                    para os exercícios em que a técnica ou a segurança
                    realmente não permitem alternativa equivalente.
                </p>
            </>
        ),
    },
    {
        id: 'autorregulacao-rpe-rir',
        title: 'Periodização + Autorregulação por RPE/RIR',
        body: (
            <>
                <p className="mb-3">
                    Este é o recurso avançado que diferencia o Venafit: unir a{' '}
                    <strong>periodização estruturada</strong> (macro → meso →
                    microciclos) com a{' '}
                    <strong>autorregulação por esforço percebido</strong>. Em
                    vez de uma planilha fixa, a carga do aluno se ajusta ao
                    estado real de recuperação dele, dia a dia — sem que você
                    precise refazer o plano toda semana. Este manual mostra
                    como usar tudo isso na prática.
                </p>

                <h3 className="h6 mt-3 mb-2">1. RPE e RIR: a mesma escala</h3>
                <p className="mb-2">
                    O <GlossaryLink id="rpe"><strong>RPE</strong></GlossaryLink>{' '}
                    (Rate of Perceived Exertion, ou Esforço Percebido) mede o
                    quão puxada foi uma série, de 1 a 10. O{' '}
                    <GlossaryLink id="rir"><strong>RIR</strong></GlossaryLink>{' '}
                    (Reps in Reserve, ou Repetições em Reserva) é a leitura
                    inversa: quantas repetições ainda dariam para fazer antes
                    de falhar. São a mesma régua — basta converter:
                </p>
                <div className="table-responsive mb-2">
                    <table className="table table-sm table-bordered align-middle mb-1">
                        <thead>
                            <tr>
                                <th>RPE</th>
                                <th>RIR</th>
                                <th>O que significa na série</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>10</td>
                                <td>0</td>
                                <td>Falha total — nenhuma rep sobrando</td>
                            </tr>
                            <tr>
                                <td>9</td>
                                <td>1</td>
                                <td>Sobrou 1 repetição</td>
                            </tr>
                            <tr>
                                <td>8</td>
                                <td>2</td>
                                <td>Sobraram 2 repetições (zona de hipertrofia)</td>
                            </tr>
                            <tr>
                                <td>7</td>
                                <td>3</td>
                                <td>Sobraram 3 (técnica/volume seguro)</td>
                            </tr>
                            <tr>
                                <td>5–6</td>
                                <td>4–5</td>
                                <td>Trabalho leve, deload ou aquecimento</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="mb-3 small text-muted">
                    Regra rápida: <strong>RIR = 10 − RPE</strong>. Explique isso
                    ao aluno uma vez — ele registra o RPE ao completar cada
                    série no app, e esse valor alimenta a autorregulação.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    2. A estrutura da periodização
                </h3>
                <p className="mb-2">
                    No{' '}
                    <Link href="#periodizacao-aluno">Treino do aluno</Link>{' '}
                    (ou nos seus{' '}
                    <Link href="#periodizacao-biblioteca">
                        ciclos reutilizáveis
                    </Link>
                    ), o plano é montado em três níveis:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <GlossaryLink id="macrociclo">
                            <strong>Macrociclo</strong>
                        </GlossaryLink>{' '}
                        — o plano inteiro (objetivo, datas, status
                        Rascunho/Ativo/Concluído).
                    </li>
                    <li>
                        <GlossaryLink id="mesociclo">
                            <strong>Mesociclos (Fases)</strong>
                        </GlossaryLink>{' '}
                        — blocos de 3 a 6 semanas, cada um com uma{' '}
                        <strong>fase</strong> e uma <strong>metodologia</strong>{' '}
                        (veja abaixo).
                    </li>
                    <li>
                        <GlossaryLink id="microciclo-periodo">
                            <strong>Microciclos</strong>
                        </GlossaryLink>{' '}
                        — cada semana da fase. É aqui que a autorregulação
                        vive: RPE alvo, ajustes de volume/intensidade e deload
                        são definidos por semana.
                    </li>
                    <li>
                        <strong>Treinos A/B/C/D</strong> — os treinos de cada
                        semana, com os exercícios, séries e repetições.
                    </li>
                </ul>
                <p className="mb-2">
                    Ao criar um mesociclo você escolhe a <strong>Fase</strong>{' '}
                    por dois modelos clássicos:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Clássica (Matveyev):</strong> Introdução, Base,
                        Preparação e Controle, Pré-competição, Competição.
                    </li>
                    <li>
                        <strong>Força / Bloco (Bompa/Fleck):</strong>{' '}
                        Acumulação, Transmutação, Realização, Hipertrofia,
                        Força, Potência, Manutenção, Deload.
                    </li>
                </ul>
                <p className="mb-3">
                    E a <strong>Metodologia</strong> de progressão: Linear,
                    Ondulada Diária (<GlossaryLink id="dup">DUP</GlossaryLink>),
                    Ondulada Semanal, Conjugada, Bloco ou Outra. Duração
                    recomendada: <strong>3–6 semanas por fase</strong> (4 é o
                    padrão).
                </p>

                <h3 className="h6 mt-3 mb-2">
                    3. Definindo a autorregulação no microciclo
                </h3>
                <p className="mb-2">
                    Ao configurar os treinos de um mesociclo, cada semana
                    (microciclo) tem estes campos — é o coração do recurso:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>RPE alvo (1–10):</strong> o esforço que você
                        espera daquela semana. Ex.: semana de acúmulo → RPE 7
                        (RIR 3); semana de choque/pico → RPE 9 (RIR 1).
                    </li>
                    <li>
                        <strong>Ajuste de volume %:</strong> aumenta ou reduz o
                        volume previsto da semana (ex.: +10% numa semana de
                        acúmulo, −40% num deload).
                    </li>
                    <li>
                        <strong>Ajuste de intensidade %:</strong> mesma ideia
                        para a carga/intensidade.
                    </li>
                    <li>
                        <GlossaryLink id="deload">
                            <strong>Deload:</strong>
                        </GlossaryLink>{' '}
                        marca a semana como recuperação (tipicamente RPE mais
                        baixo e volume reduzido).
                    </li>
                    <li>
                        <strong>Foco e Notas:</strong> a estratégia da semana em
                        texto livre — o aluno enxerga isso como orientação.
                    </li>
                </ul>
                <p className="mb-3 small text-muted">
                    Dica: o <strong>Status</strong> da semana (Pendente / Em
                    progresso / Concluído) é calculado automaticamente pelos
                    treinos que o aluno registra — você não precisa mexer nele.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    4. Como a carga se autorregula
                </h3>
                <p className="mb-2">
                    Antes de treinar, o aluno preenche o{' '}
                    <strong>Controle do Microciclo</strong> (prontidão, sono,
                    estresse, dor muscular, delta de VFC e o RPE do treino
                    anterior). O app compara esses dados com o{' '}
                    <strong>RPE alvo</strong> que você definiu e classifica o dia
                    em três zonas:
                </p>
                <div className="table-responsive mb-2">
                    <table className="table table-sm table-bordered align-middle mb-1">
                        <thead>
                            <tr>
                                <th>Zona</th>
                                <th>Sinal</th>
                                <th>Ajuste de carga</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <GlossaryLink id="supercompensacao">
                                        <strong>Supercompensação</strong>
                                    </GlossaryLink>
                                </td>
                                <td>Bem recuperado, RPE abaixo do alvo</td>
                                <td>Progride levemente carga/volume</td>
                            </tr>
                            <tr>
                                <td>
                                    <strong>Manutenção</strong>
                                </td>
                                <td>Dentro do esperado</td>
                                <td>Segue o plano previsto do microciclo</td>
                            </tr>
                            <tr>
                                <td>
                                    <strong>Fadiga</strong>
                                </td>
                                <td>Mal recuperado, RPE acima do alvo</td>
                                <td>Reduz a carga total para recuperar</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="mb-2">Os ajustes acontecem em dois tempos:</p>
                <ul className="mb-3 ps-3">
                    <li>
                        <GlossaryLink id="intrassessao-intersessao">
                            <strong>Intrassessão:</strong>
                        </GlossaryLink>{' '}
                        durante o treino (ex.: baixar 5% a 10% da carga se o
                        RPE estourar o alvo).
                    </li>
                    <li>
                        <GlossaryLink id="intrassessao-intersessao">
                            <strong>Intersessão:</strong>
                        </GlossaryLink>{' '}
                        para os próximos dias (ex.: cortar ~20% de volume
                        enquanto a fadiga persistir).
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">
                    5. Progressão por RIR ao longo da fase
                </h3>
                <p className="mb-2">
                    Uma forma robusta de periodizar é <strong>reduzir o RIR
                    (subir o RPE) semana a semana</strong> dentro do mesociclo,
                    fechando com um deload. Exemplo de uma fase de hipertrofia de
                    4 semanas:
                </p>
                <div className="table-responsive mb-3">
                    <table className="table table-sm table-bordered align-middle mb-1">
                        <thead>
                            <tr>
                                <th>Semana</th>
                                <th>RPE alvo</th>
                                <th>RIR</th>
                                <th>Estratégia</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>1 — Acúmulo</td>
                                <td>7</td>
                                <td>3</td>
                                <td>Volume alto, longe da falha</td>
                            </tr>
                            <tr>
                                <td>2</td>
                                <td>8</td>
                                <td>2</td>
                                <td>Mesmo volume, um pouco mais perto</td>
                            </tr>
                            <tr>
                                <td>3 — Pico</td>
                                <td>9</td>
                                <td>1</td>
                                <td>Intensidade máxima da fase</td>
                            </tr>
                            <tr>
                                <td>4 — Deload</td>
                                <td>5–6</td>
                                <td>4–5</td>
                                <td>Volume −40%, recuperar</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h3 className="h6 mt-3 mb-2">6. Gatilho de deload</h3>
                <p className="mb-3">
                    Se a fadiga se mantiver alta por vários dias e o rendimento
                    cair, o sistema pode sugerir um <strong>deload</strong> no
                    próximo microciclo, protegendo a recuperação e evitando
                    estagnação. Você pode antecipá-lo marcando a semana como
                    Deload manualmente.
                </p>

                <h3 className="h6 mt-3 mb-2">Passo a passo resumido</h3>
                <ol className="mb-2 ps-3">
                    <li>
                        No cartão do aluno, toque em{' '}
                        <strong>Treinos → + Criar treino</strong> e escolha{' '}
                        <strong>Periodização</strong> (ou copie um treino da
                        biblioteca).
                    </li>
                    <li>
                        Adicione mesociclos (fases) com fase, metodologia e
                        duração.
                    </li>
                    <li>
                        Em cada semana, defina <strong>RPE alvo</strong> e os
                        ajustes de volume/intensidade; marque deload quando fizer
                        sentido.
                    </li>
                    <li>
                        Monte os treinos A/B/C/D com os exercícios, séries e
                        repetições.
                    </li>
                    <li>
                        Oriente o aluno a preencher o Controle do Microciclo e
                        registrar o RPE de cada série — a autorregulação faz o
                        resto.
                    </li>
                    <li>
                        Acompanhe pela{' '}
                        <Link href="#evolucao-personal">Evolução</Link> e ajuste
                        os alvos nas próximas fases.
                    </li>
                </ol>
                <p className="mb-0 small text-muted">
                    Bom para lembrar: a autorregulação apoia a sua decisão, não
                    a substitui. Os alvos e ajustes finais são sempre seus.
                    Ciclos bem calibrados podem virar{' '}
                    <Link href="#periodizacao-biblioteca">
                        modelos reutilizáveis
                    </Link>{' '}
                    para aplicar em outros alunos.
                </p>
            </>
        ),
    },
    {
        id: 'progressao-carga',
        title: 'Sugestão de carga e progressão temporal',
        body: (
            <>
                <p className="mb-3">
                    Além do ajuste reativo por RPE (explicado em{' '}
                    <Link href="#autorregulacao-rpe-rir">
                        Periodização + Autorregulação por RPE/RIR
                    </Link>
                    ), a sugestão de carga que aparece no card do treino do
                    aluno leva em conta{' '}
                    <strong>há quanto tempo e com que consistência</strong> ele
                    vem performando naquela carga — não só a última sessão
                    isolada. Essas duas camadas adicionais são calibradas por
                    literatura de treinamento resistido; esta página explica
                    de onde vêm os números e onde eles são uma estimativa de
                    engenharia, não uma citação literal.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    1.{' '}
                    <GlossaryLink id="regra-2-for-2">
                        Regra &quot;2-for-2&quot;
                    </GlossaryLink>
                    : aumento só após confirmação
                </h3>
                <p className="mb-2">
                    Um aumento de carga só é sugerido depois que o aluno bate a
                    meta de RPE (e, quando a prescrição tem uma faixa de
                    repetições definida, também as reps — princípio de{' '}
                    <GlossaryLink id="dupla-progressao">
                        <strong>dupla progressão</strong>
                    </GlossaryLink>
                    ) em <strong>N sessões consecutivas</strong> do mesmo exercício
                    — não a cada sessão isolada. O padrão é N = 2, o valor da
                    regra original. Reduções de carga continuam imediatas
                    (critério de segurança): a autorregulação nunca espera
                    confirmação para proteger o aluno.
                </p>
                <p className="mb-3 small text-muted">
                    Configurável em{' '}
                    <strong>
                        Autorregulação → Progressão temporal → Sessões
                        consecutivas para liberar aumento
                    </strong>
                    . Definir como 1 restaura o comportamento reativo
                    imediato (comportamento anterior a esta funcionalidade).
                </p>

                <h3 className="h6 mt-3 mb-2">
                    2. Teto de progressão por semana
                </h3>
                <p className="mb-2">
                    Mesmo com a regra 2-for-2 liberada, a carga de trabalho
                    sugerida não sobe mais que um percentual definido dentro
                    de uma janela móvel de <strong>7 dias corridos</strong> —
                    evita que múltiplos eventos de progressão na mesma semana
                    (por exemplo, o aluno treinando o mesmo exercício 3x) somem
                    um salto de carga fora de controle.
                </p>
                <p className="mb-3 small text-muted">
                    Configurável em{' '}
                    <strong>
                        Autorregulação → Progressão temporal → Teto de
                        progressão por semana
                    </strong>
                    . Padrão: 5% / 7 dias.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    3. De onde vêm esses números (e onde não há consenso)
                </h3>
                <p className="mb-2">
                    A literatura-âncora sobre progressão de carga (ACSM, NSCA)
                    não expressa a taxa em &quot;% por semana&quot; — ela
                    gateia por <strong>desempenho</strong> (ex.: 2 sessões
                    consecutivas dentro da meta), não por calendário. Isso é
                    importante para calibrar as expectativas:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Regra &quot;2-for-2&quot; e faixa de 2–10% por
                        evento de progressão:</strong> ACSM, position stand
                        &quot;Progression Models in Resistance Training for
                        Healthy Adults&quot; (2009) — quando o aluno completa
                        1–2 repetições a mais que o alvo em duas sessões
                        consecutivas, aumenta-se a carga em 2–10% (menor para
                        exercícios isoladores, maior para compostos). A NSCA
                        (Essentials of Strength Training and Conditioning)
                        descreve essencialmente a mesma regra.
                    </li>
                    <li>
                        <strong>Progressão proporcional ao RIR:</strong> Helms,
                        Morgan &amp; Valdez, &quot;The Muscle and Strength
                        Pyramid&quot; — ajustar a carga em ~4% para cada
                        repetição de RIR fora do alvo (reativo por sessão,
                        proporcional ao desvio).
                    </li>
                    <li>
                        <strong>Frequência de deload:</strong> pesquisa
                        transversal com atletas competitivos publicada em
                        Sports Medicine – Open (&quot;Deloading Practices in
                        Strength and Physique Sports&quot;) reporta deload a
                        cada 5,6 ± 2,3 semanas, durando 6,4 ± 1,7 dias —
                        compatível com a heurística comum de 4–6 semanas. No
                        Venafit o deload é reativo (por sinais de fadiga
                        acumulada), não calendarizado por padrão.
                    </li>
                    <li>
                        <strong>Dupla progressão:</strong> princípio
                        estabelecido na literatura de treinamento (NSCA/
                        Baechle &amp; Earle) — progredir repetições dentro da
                        faixa prescrita até o topo, só então subir carga.
                    </li>
                </ul>
                <p className="mb-0 small text-muted">
                    <strong>O teto de progressão semanal (5%/7 dias) é uma
                    tradução de engenharia</strong>, não um número citado
                    literalmente por essas fontes: convertemos a faixa de
                    evento (2–10% por progressão, tipicamente liberada a cada
                    2–3 sessões numa frequência de treino comum) para uma
                    janela de calendário. Fontes com identificador estável
                    para consulta:{' '}
                    <ExternalLink href="https://pubmed.ncbi.nlm.nih.gov/19204579/">
                        ACSM 2009 (PubMed 19204579)
                    </ExternalLink>{' '}
                    e{' '}
                    <ExternalLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7810043/">
                        revisão sistemática de autorregulação (PMC7810043)
                    </ExternalLink>
                    . As demais (NSCA Essentials, Helms/Muscle and Strength
                    Pyramid, o estudo de deload) são citadas por título/autor
                    por não terem um identificador único e estável que
                    pudéssemos confirmar para linkar diretamente.
                </p>
            </>
        ),
    },
    {
        id: 'plano-alimentar-personal',
        title: 'Plano Alimentar do aluno',
        pro: true,
        body: (
            <p className="mb-0">
                Pelo cartão do aluno em <strong>Plano Alimentar</strong>{' '}
                você monta e acompanha as refeições do aluno — inclusive
                anexando um PDF do plano. Este recurso é do{' '}
                <Link href="#plano-pro">plano PRO</Link>: os alunos vinculados a
                um personal PRO passam a enxergar o plano alimentar no app
                deles. Se você voltar ao plano gratuito, você e o aluno
                continuam vendo o último plano enviado, mas enviar uma nova
                versão (ou liberar a edição para o aluno) volta a pedir o PRO.
            </p>
        ),
    },
    {
        id: 'evolucao-personal',
        title: 'Evolução do aluno',
        body: (
            <p className="mb-0">
                Pelo cartão do aluno em <strong>Evolução</strong> você
                registra a avaliação física (peso, % de gordura,
                circunferências, testes de força e cardio) e acompanha tudo
                no gráfico e na comparação antes × depois — isso é gratuito.
                Enviar <strong>fotos</strong> na avaliação é do{' '}
                <Link href="#plano-pro">plano PRO</Link>; as fotos que o
                próprio aluno envia aparecem para você em qualquer plano. O
                aluno vê as avaliações que você registra, mas não pode
                editá-las nem excluí-las.
            </p>
        ),
    },
    {
        id: 'resultados-personal',
        title: 'Resultados dos alunos no mural',
        body: (
            <>
                <p className="mb-2">
                    O aluno pode publicar o antes e depois dele no{' '}
                    <Link href="/resultados">mural de resultados</Link>, a partir
                    das fotos da Evolução, e marcar você. Quando a publicação é
                    aprovada pela equipe, você recebe um aviso e decide em{' '}
                    <Link href="/personal/resultados">Resultados dos alunos</Link>:
                </p>
                <ul className="mb-2">
                    <li>
                        <strong>Aceitar:</strong> seu nome aparece na publicação
                        (“Acompanhado por…”) e o resultado entra na sua vitrine.
                    </li>
                    <li>
                        <strong>Recusar:</strong> a publicação continua no mural,
                        sem o seu nome.
                    </li>
                </ul>
                <p className="mb-0">
                    A diferença para as fotos de resultado que você sobe na
                    vitrine: aqui a autorização do aluno fica registrada no
                    termo do mural, e ele pode tirar a publicação do ar quando
                    quiser.
                </p>
            </>
        ),
    },
    {
        id: 'evolucao-carga-personal',
        title: 'Evolução de carga do aluno',
        body: (
            <>
                <p className="mb-2">
                    A aba <strong>Cargas</strong> da Evolução mostra, para cada
                    exercício, o histórico cronológico do aluno: maior carga,{' '}
                    <GlossaryLink id="1rm-estimado">1RM estimado</GlossaryLink>,{' '}
                    <GlossaryLink id="volume-de-treino">volume</GlossaryLink>,{' '}
                    <GlossaryLink id="recorde-pessoal">recordes</GlossaryLink> e
                    a variação em 30 dias. O mesmo exercício fica no mesmo
                    histórico entre ciclos diferentes — o vínculo com a
                    biblioteca é o que garante isso, então prefira adicionar
                    exercícios pela biblioteca.
                </p>
                <p className="mb-2">
                    No gráfico aparecem a carga que você prescreveu (linha
                    tracejada), as semanas de{' '}
                    <GlossaryLink id="deload">deload</GlossaryLink>, a troca de
                    fase e as datas das avaliações físicas — e, no supino,
                    agachamento e terra, o 1RM testado na avaliação ao lado do
                    estimado. Ordene por <strong>Parados há mais tempo</strong>{' '}
                    para achar o que não sobe há semanas. Um valor digitado
                    errado (400 no lugar de 40) é marcado como fora do padrão e
                    não conta como recorde.
                </p>
                <p className="mb-0">
                    <strong>Comparar</strong> dois períodos é gratuito.
                    Comparar vários exercícios no mesmo gráfico, cruzar a carga
                    com o intervalo entre duas avaliações físicas e gerar o{' '}
                    <strong>relatório</strong> para enviar ao aluno são do{' '}
                    <Link href="#plano-pro">plano PRO</Link>. No{' '}
                    <strong>Acompanhar</strong>, cada exercício mostra a última
                    carga do aluno e o atalho para o histórico, e ao concluir o
                    treino no atendimento o app avisa se ele bateu recorde.
                </p>
            </>
        ),
    },
    {
        id: 'agenda',
        title: 'Agenda e presença',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Agenda</strong> você marca sessões{' '}
                    <strong>presenciais</strong>, <strong>online</strong>{' '}
                    (com link de reunião), de <strong>consultoria</strong> ou
                    de <strong>avaliação física</strong>. Filtre por período
                    e, em cada sessão, registre a situação:{' '}
                    <strong>Confirmar</strong>, <strong>Presente</strong>,{' '}
                    <strong>Faltou</strong> ou <strong>Cancelar</strong>.
                </p>
                <p className="mb-0">
                    Você define a <strong>antecedência mínima</strong> para um
                    cancelamento não descontar a sessão do plano do aluno.
                    Cancelamentos feitos dentro desse prazo usam o{' '}
                    <strong>Antecipado</strong> e não pesam para o aluno.
                    Quando o aluno solicita um horário, a sessão aparece
                    marcada como <strong>(solicitado pelo aluno)</strong>. A
                    Agenda é um recurso do{' '}
                    <Link href="#plano-pro">plano PRO</Link>. Para limitar os
                    horários que o aluno pode escolher, veja{' '}
                    <Link href="#disponibilidade">Disponibilidade</Link>.
                </p>
                <p className="mb-0 mt-2">
                    <strong>Se você voltar ao plano gratuito</strong> (fim do
                    teste grátis ou da assinatura), a Agenda abre em modo
                    limitado: você continua vendo e cancelando os horários já
                    marcados e respondendo os pedidos dos alunos, mas não marca
                    nada novo nem mexe na disponibilidade. As aulas fixas ficam
                    pausadas, e o aluno vê o aviso. Nada é apagado: tudo volta
                    a valer quando você assinar o PRO de novo.
                </p>
            </>
        ),
    },
    {
        id: 'disponibilidade',
        title: 'Disponibilidade: horários que o aluno pode escolher',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    Na aba <strong>Disponibilidade</strong> da Agenda você
                    define quais horários o aluno pode escolher ao solicitar
                    um agendamento, em vez de ele digitar qualquer data e
                    hora livremente. Isso funciona em três camadas:
                </p>
                <ul className="mb-2 pl-4">
                    <li className="mb-1">
                        <strong>Grade semanal (geral):</strong> os dias e
                        horários em que você atende normalmente — por
                        exemplo, segunda a sexta das 6h às 11h e das 14h às
                        20h. Configure também a duração de cada atendimento,
                        o intervalo entre eles, a antecedência mínima para
                        solicitar, até quantos dias no futuro o aluno pode
                        marcar e quantos alunos cabem no mesmo horário
                        (use mais de um para treino em dupla ou turma).
                    </li>
                    <li className="mb-1">
                        <strong>Exceção de data (pontual):</strong> muda a
                        grade normal de um dia específico — marcar um feriado
                        como fechado, ou abrir um horário diferente naquele
                        dia.
                    </li>
                    <li className="mb-1">
                        <strong>Bloqueio (pontual):</strong> reserva um
                        intervalo de tempo específico, como uma consulta
                        médica ou uma viagem de vários dias, sem mexer na
                        grade semanal.
                    </li>
                </ul>
                <p className="mb-0">
                    Enquanto você não ativa o interruptor{' '}
                    <strong>“Deixar o aluno escolher o horário na minha
                    grade”</strong>, o aluno continua digitando a data e hora
                    livremente, como sempre funcionou. Você também pode
                    encaixar agendamentos manualmente fora da grade a
                    qualquer momento — só o aluno é limitado aos horários
                    livres.
                </p>
            </>
        ),
    },
    {
        id: 'recorrencias',
        title: 'Recorrências e remarcações',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    Na aba <strong>Recorrências</strong> você cria horários
                    fixos (por exemplo, seg/qua/sex às 8h) com data-limite
                    opcional, em vez de marcar sessão por sessão.
                </p>
                <p className="mb-0">
                    Uma <strong>Exceção</strong> remaneja um dia específico
                    daquela recorrência (novo dia/horário ou cancelamento
                    pontual). Quando o aluno pede uma remarcação, ela chega
                    como <strong>Pendente</strong> e você{' '}
                    <strong>Aceita</strong> ou <strong>Rejeita</strong>.
                </p>
            </>
        ),
    },
    {
        id: 'desafios',
        title: 'Desafios: por que existem e qual usar',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que esta área existe:</strong> todo personal
                    vive dois problemas ao mesmo tempo, e eles quase nunca são
                    técnicos. O primeiro é <strong>encher a agenda</strong> —
                    falar com quem ainda não é seu aluno sem depender de sorte
                    no Instagram. O segundo, mais caro, é{' '}
                    <strong>segurar quem já entrou</strong>: a maioria dos
                    alunos não cancela porque o treino era ruim, cancela porque
                    parou de ir, e quando percebe que parou já se envergonha de
                    voltar. A área de <strong>Desafios</strong> é a única do app
                    que ataca os dois — com o mesmo mecanismo simples: um prazo,
                    um placar e um motivo concreto para aparecer hoje.
                </p>
                <p className="mb-2">
                    <strong>Por que isso importa mais do que parece:</strong> a
                    constância do aluno não é só o resultado dele, é o{' '}
                    <em>insumo</em> do seu trabalho no Venafit. Sem registro de
                    treino não há{' '}
                    <Link href="#progressao-carga">progressão de carga</Link>,
                    a <Link href="#retencao">régua de retenção</Link> não tem o
                    que medir, o{' '}
                    <Link href="#feedback-personal">feedback</Link> fica no
                    achismo e a{' '}
                    <Link href="#evolucao-personal">evolução</Link> vira uma
                    linha vazia. O desafio é o que faz o aluno{' '}
                    <strong>registrar</strong> — e registrar com foto. Ele
                    devolve dado para todo o resto do sistema, além de devolver
                    ânimo para quem estava sumindo.
                </p>

                <h3 className="h6 mt-3 mb-2">Os dois tipos, lado a lado</h3>
                <p className="mb-2">
                    A tela <strong>Desafios</strong> (menu do personal) tem duas
                    abas, e elas são features diferentes, com públicos
                    diferentes:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Captação de Leads</strong> — um{' '}
                        <GlossaryLink id="desafio-de-captacao">
                            desafio de captação
                        </GlossaryLink>{' '}
                        com link público. Quem participa{' '}
                        <strong>ainda não é seu aluno</strong> e nem precisa ter
                        conta no Venafit. Objetivo: transformar audiência em
                        lead e lead em aluno. Ver{' '}
                        <Link href="#desafios-captacao">
                            Desafio de captação
                        </Link>
                        .
                    </li>
                    <li>
                        <GlossaryLink id="desafio-entre-alunos">
                            <strong>Entre Alunos</strong>
                        </GlossaryLink>{' '}
                        — um mural de constância entre os alunos{' '}
                        <strong>que já são seus</strong>, pontuado por dias
                        seguidos de treino registrado com foto. Objetivo:
                        aderência, retenção e prova social. Ver{' '}
                        <Link href="#desafios-entre-alunos">
                            Desafio entre alunos
                        </Link>
                        .
                    </li>
                </ul>
                <p className="mb-2">
                    Usar os dois em sequência é o fluxo que rende mais: um
                    desafio público traz gente nova, você converte os
                    interessados em alunos e, no mês seguinte, coloca essas
                    mesmas pessoas num desafio entre alunos para que o primeiro
                    mês não vire o único.
                </p>

                <h3 className="h6 mt-3 mb-2">O que custa</h3>
                <p className="mb-2">
                    O desafio de captação e o desafio entre alunos{' '}
                    <strong>individual</strong> são gratuitos, sem limite de
                    quantos você cria. Só o pacote{' '}
                    <GlossaryLink id="desafio-multi-personal">
                        multi-personal
                    </GlossaryLink>{' '}
                    — convidar outro profissional e as modalidades que reúnem
                    carteiras — exige{' '}
                    <Link href="#plano-pro">plano PRO</Link>, e{' '}
                    <strong>só de quem organiza</strong>: o colega convidado
                    entra mesmo no plano gratuito. Baralhos de pose{' '}
                    <em>próprios</em> também são PRO; os baralhos da plataforma
                    ficam disponíveis para todo mundo.
                </p>

                <p className="mb-0 small text-muted">
                    <strong>O que o desafio não é:</strong> ele não cria nem
                    altera plano de treino. O treino de cada aluno continua
                    vindo da{' '}
                    <Link href="#periodizacao-aluno">periodização</Link>, e o
                    &ldquo;treino geral do desafio&rdquo; (quando você preenche)
                    é material de leitura, não prescrição. Trate o desafio como
                    a camada de motivação em cima do programa — não como
                    substituto dele.
                </p>
            </>
        ),
    },
    {
        id: 'desafios-captacao',
        title: 'Desafio de captação (link público)',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> convencer alguém a
                    assinar acompanhamento sem ter nenhuma experiência com você
                    é caro. Um desafio gratuito de duas ou três semanas inverte
                    a ordem: a pessoa <strong>experimenta primeiro</strong>, e
                    você termina o período com o nome, o e-mail e o telefone de
                    quem levantou a mão — mais a lembrança recente de ter
                    treinado com você.
                </p>
                <p className="mb-2">
                    <strong>Passo a passo:</strong>
                </p>
                <ol className="mb-2 ps-3">
                    <li>
                        Em <strong>Desafios → Captação de Leads</strong>, toque
                        em <strong>+ Novo desafio</strong> e preencha nome,
                        descrição, datas de início e fim e, se quiser, um{' '}
                        <strong>limite de participantes</strong> (deixe em
                        branco para ilimitado).
                    </li>
                    <li>
                        Copie o <strong>link público</strong> gerado e divulgue
                        onde a sua audiência está — story, bio, grupo, WhatsApp.
                        O botão <strong>Compartilhar</strong> monta uma imagem do
                        desafio com a marca do app, e a legenda já sai com o link
                        de inscrição.
                    </li>
                    <li>
                        O interessado abre o link e se inscreve com{' '}
                        <strong>nome, e-mail e telefone</strong>. Ele{' '}
                        <strong>não precisa ter conta</strong> no Venafit, e o
                        mesmo e-mail nunca entra duas vezes — reenviar o link
                        para a mesma pessoa não duplica ninguém.
                    </li>
                    <li>
                        Você recebe uma <strong>notificação</strong> a cada
                        inscrição e vê a lista completa dentro do card do
                        desafio.
                    </li>
                    <li>
                        Ao final (ou durante), use{' '}
                        <strong>Converter em aluno</strong> no participante que
                        fechou com você: ele entra direto na sua carteira, sem
                        você ter que{' '}
                        <Link href="#convidar-alunos">pré-cadastrar</Link> de
                        novo, e o participante fica marcado como convertido.
                    </li>
                </ol>
                <p className="mb-2">
                    As inscrições fecham sozinhas quando a data final passa ou
                    quando o limite de participantes é atingido. Excluir o
                    desafio apaga a campanha e a lista — exporte ou converta
                    antes de excluir.
                </p>
                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> prometa no anúncio
                    exatamente o que o desafio entrega (período, formato,
                    frequência) e converta <em>durante</em>, não depois — o
                    melhor momento para falar de mensalidade é a semana em que a
                    pessoa está empolgada, não a segunda-feira seguinte ao fim.
                    Um limite de participantes baixo também ajuda: cria urgência
                    real e protege a sua agenda.
                </p>
            </>
        ),
    },
    {
        id: 'desafios-entre-alunos',
        title: 'Desafio entre alunos: o mural de constância',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> cobrança individual
                    cansa os dois lados. O mural troca a cobrança por{' '}
                    <strong>companhia</strong>: o aluno vê que outras pessoas
                    treinaram hoje, vê a própria sequência crescendo e ganha um
                    custo simbólico para quebrá-la. É a mesma lógica que faz
                    aula coletiva ter presença melhor que treino solo — só que
                    assíncrona, e sem você precisar mandar mensagem para
                    ninguém.
                </p>

                <h3 className="h6 mt-3 mb-2">1. Criar e convidar</h3>
                <ol className="mb-2 ps-3">
                    <li>
                        Em <strong>Desafios → Entre Alunos</strong>, crie o
                        desafio com nome, descrição, <strong>início</strong> e{' '}
                        <strong>fim</strong> (o fim precisa ser depois do
                        início) e a{' '}
                        <Link href="#desafios-modalidades">modalidade</Link>.
                        Para começar rápido, toque num{' '}
                        <strong>modelo pronto</strong> (&ldquo;30 dias, 12
                        treinos&rdquo; e, na época, os de fim de ano e de
                        janeiro): ele preenche nome, regras e datas e marca
                        todos os alunos ativos. Dá para ajustar antes de criar.
                    </li>
                    <li>
                        Marque os alunos a convidar. Só aparecem alunos com{' '}
                        <strong>vínculo ativo</strong> com você. O desafio já
                        nasce ativo — não existe rascunho: o convite sai na
                        hora.
                    </li>
                    <li>
                        Cada aluno recebe uma notificação e decide na tela dele.
                        Enquanto não responde, fica como{' '}
                        <strong>Convite pendente</strong>; ao aceitar (com
                        consentimento explícito), vira{' '}
                        <strong>Participando</strong> e entra no mural.
                    </li>
                    <li>
                        Depois, <strong>Convidar mais alunos</strong> acrescenta
                        gente a qualquer momento — quem entra no meio começa com
                        sequência zero, o que é justo e costuma acirrar a
                        disputa.
                    </li>
                </ol>
                <p className="mb-2">
                    Reenviar o convite em lote <strong>não</strong> reverte quem
                    recusou ou saiu: essas decisões são do titular dos dados e
                    exigem um convite novo e explícito. Recusa de aluno{' '}
                    <strong>não gera aviso</strong> — de propósito, para não
                    constranger quem preferiu ficar de fora.
                </p>
                <p className="mb-2">
                    O teto é de <strong>300 participantes ativos</strong> por
                    desafio (somando todas as equipes, no caso multi-personal).
                    Um lote que estouraria o teto não convida ninguém pela
                    metade: ele é recusado inteiro.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    2. Como a pontuação funciona (e por que assim)
                </h3>
                <p className="mb-2">
                    A unidade é o{' '}
                    <GlossaryLink id="dia-qualificante">
                        dia qualificante
                    </GlossaryLink>
                    : um dia do calendário, dentro da janela do desafio, em que
                    o aluno <strong>concluiu um treino</strong> e{' '}
                    <strong>anexou foto no check-in</strong>. Treino pulado não
                    conta; treino concluído sem foto não conta; dois treinos no
                    mesmo dia contam como um. A mecânica é{' '}
                    <em>manteve foto</em>, não <em>fez volume</em> — quem quer
                    medir volume tem a{' '}
                    <Link href="#evolucao-personal">evolução</Link> para isso.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        Vale o horário do <strong>aparelho do aluno</strong> no
                        momento da conclusão, não o do servidor. Um treino feito
                        às 22h sem sinal e sincronizado no dia seguinte conta no
                        dia certo — falha de rede não pode custar a sequência
                        dele.
                    </li>
                    <li>
                        <GlossaryLink id="streak-atual">
                            Streak atual
                        </GlossaryLink>{' '}
                        tem folga para o dia corrente: só zera quando nem hoje
                        nem ontem tiveram registro. Sem essa folga, todo mundo
                        perderia a sequência à meia-noite por não ter treinado{' '}
                        <em>ainda</em>.
                    </li>
                    <li>
                        O critério oficial da classificação é a{' '}
                        <GlossaryLink id="streak-recorde">
                            streak recorde
                        </GlossaryLink>
                        , que não cai quando a sequência atual quebra. Depois
                        dela entram streak atual, total de dias e, por último,
                        quem aceitou o convite primeiro.
                    </li>
                    <li>
                        Tudo é <strong>calculado na hora da leitura</strong> —
                        nada de pontuação congelada. Por isso aceitar ou recusar
                        uma foto na conferência muda o ranking na mesma hora.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">3. O que você vê e controla</h3>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Ver mural</strong> abre o ranking com foto mais
                        recente, sequência atual e recorde de cada participante,
                        além do quadro de equipes ou da barra de meta, conforme
                        a modalidade.
                    </li>
                    <li>
                        <strong>Meus alunos neste desafio</strong> lista os{' '}
                        <em>seus</em> participantes com o status de cada um
                        (Participando, Convite pendente, Recusou, Saiu).
                    </li>
                    <li>
                        <strong>Remover</strong> tira um aluno do mural na hora.
                        Você só consegue remover alunos{' '}
                        <strong>da sua própria carteira</strong> — nem o
                        organizador mexe em aluno alheio.
                    </li>
                    <li>
                        <strong>Encerrar desafio</strong> congela a janela:
                        ninguém pontua mais, mas o resultado continua visível. É
                        o passo que libera registrar a entrega do{' '}
                        <Link href="#desafios-extras">prêmio</Link>.
                    </li>
                    <li>
                        <strong>Excluir</strong> apaga o desafio e não pode ser
                        desfeito. Para um desafio que terminou, prefira{' '}
                        <em>encerrar</em> — o histórico tem valor para o aluno.
                    </li>
                    <li>
                        <strong>Compartilhar</strong> gera um card do desafio
                        para as suas redes.
                    </li>
                </ul>
                <p className="mb-2">
                    O aluno pode <strong>sair a qualquer momento</strong>, e
                    isso não é um bug a ser contornado: o consentimento dele é
                    revogável por lei e por decisão de produto. Quando alguém
                    sai, some do mural na hora — você recebe o aviso e o lugar
                    dele simplesmente deixa de existir.
                </p>

                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> 21 a 30 dias é a
                    janela que funciona — curta o bastante para não cansar,
                    longa o bastante para virar hábito. Convide o grupo inteiro,
                    não só os assíduos: o mural existe para os intermitentes.
                    Combine com a{' '}
                    <GlossaryLink id="janela-de-registro">
                        janela de registro
                    </GlossaryLink>{' '}
                    (ver{' '}
                    <Link href="#janela-de-registro-personal">
                        Janela de registro
                    </Link>
                    ) para que &ldquo;registrar no dia&rdquo; seja um hábito só,
                    e não dois. E anuncie o desafio por{' '}
                    <Link href="#minha-pagina">sua página</Link> ou pelo grupo
                    antes do primeiro dia: desafio que começa sem aviso começa
                    com metade da adesão.
                </p>
            </>
        ),
    },
    {
        id: 'desafios-modalidades',
        title: 'Modalidades e desafio multi-personal',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> um desafio só entre os
                    seus alunos tem um limite natural de energia — todo mundo já
                    se conhece, e o número de participantes é o tamanho da sua
                    carteira. Reunir carteiras resolve os dois: dá escala ao
                    mural e cria um evento que nenhum dos profissionais
                    conseguiria sozinho. É também uma parceria comercial barata:
                    dois personais dividem divulgação e prêmio, e cada um aparece
                    para a audiência do outro.
                </p>
                <p className="mb-2">
                    Convidar outro profissional e entrar em qualquer modalidade
                    que reúna carteiras exige{' '}
                    <Link href="#plano-pro">plano PRO</Link> —{' '}
                    <strong>só do organizador</strong>. O colega convidado
                    participa mesmo no plano gratuito, de propósito: cobrar do
                    convidado mataria o efeito de rede e criaria a situação
                    constrangedora de convidar alguém que não consegue aceitar.
                </p>

                <h3 className="h6 mt-3 mb-2">1. As quatro modalidades</h3>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Individual</strong> — ranking dos seus alunos,
                        um a um. É o formato de sempre, gratuito, e continua
                        sendo o melhor para carteira pequena.
                    </li>
                    <li>
                        <GlossaryLink id="individual-entre-carteiras">
                            <strong>Individual entre carteiras</strong>
                        </GlossaryLink>{' '}
                        — um ranking único somando os alunos de todos os
                        personais convidados, sem quadro de equipes. Quem disputa
                        é o aluno; o personal dele é só uma etiqueta ao lado do
                        nome. Use quando o objetivo é volume de gente no mural,
                        e não rivalidade entre profissionais.
                    </li>
                    <li>
                        <strong>Equipes (personal x personal)</strong> — cada
                        personal é uma equipe formada pelos alunos que ele
                        inscreveu, com o mural individual continuando por baixo.
                        É o formato mais &ldquo;evento&rdquo;, e o que mais
                        engaja quando as duas audiências se conhecem.
                    </li>
                    <li>
                        <GlossaryLink id="meta-colaborativa">
                            <strong>Colaborativo</strong>
                        </GlossaryLink>{' '}
                        — sem disputa e sem vencedor: todos somam dias rumo a uma
                        meta única do grupo. É a escolha certa para turmas com
                        muita gente iniciante, em que um ranking exporia sempre
                        as mesmas pessoas no fim da lista.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">
                    2. A janela de configuração (leia antes de criar)
                </h3>
                <p className="mb-2">
                    Modalidade, meta colaborativa e antifraude só podem ser
                    definidos <strong>até o fim do dia de início</strong> do
                    desafio. Depois disso o botão some. A razão é simples: mudar
                    a regra com o jogo rodando invalida os dias que os alunos já
                    registraram sob a regra anterior, e é o tipo de coisa que
                    nenhuma explicação conserta. Grupo, prêmio e convites de
                    aluno continuam editáveis durante o desafio — o que trava é
                    só a regra do jogo.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    3. Convidar outro personal e formar equipes
                </h3>
                <ol className="mb-2 ps-3">
                    <li>
                        No card do desafio, use{' '}
                        <strong>Convidar outro personal</strong> e busque o
                        profissional. Ele recebe notificação e{' '}
                        <strong>aceita ou recusa</strong> — recusa{' '}
                        <em>gera</em> aviso para você (é decisão comercial entre
                        profissionais, e você precisa saber para convidar
                        outro).
                    </li>
                    <li>
                        Depois de aceitar, cada personal convida os{' '}
                        <strong>próprios</strong> alunos. A equipe de um aluno é
                        congelada no convite: se ele é aluno de dois personais do
                        mesmo desafio, conta uma vez só, na equipe de{' '}
                        <strong>quem convidou primeiro</strong>.
                    </li>
                    <li>
                        <strong>Renomear minha equipe</strong> troca o rótulo
                        que aparece no quadro (sem nome, vale o nome do
                        personal). Cada um renomeia a própria equipe.
                    </li>
                    <li>
                        O organizador pode <strong>remover</strong> um personal;
                        um membro pode <strong>sair</strong>. Nos dois casos os
                        alunos daquela equipe saem do mural na mesma operação — a
                        exposição de dado precisa cessar junto.
                    </li>
                </ol>
                <p className="mb-2">
                    Limite de <strong>8 personais</strong> por desafio. Uma
                    modalidade multi-personal com um personal só não está fazendo
                    nada — o app avisa isso no card em vez de deixar você achar
                    que o mural quebrou.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    4. O consentimento muda — e você precisa saber disso antes
                </h3>
                <p className="mb-2">
                    Quando um desafio que já estava rodando passa a reunir
                    carteiras, quem enxerga os dados do aluno muda: entram alunos
                    de outros personais e profissionais sem nenhum contrato com
                    ele. O consentimento antigo não cobre esse escopo, então{' '}
                    <strong>todo aluno precisa reconfirmar</strong>.
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        Antes de o convite ao colega surtir efeito, o app te
                        mostra <strong>quantos alunos</strong> sairão
                        temporariamente do mural. Confirme sabendo o número —
                        sem isso você veria doze alunos sumirem e reportaria
                        como bug.
                    </li>
                    <li>
                        O aluno que ainda não reconfirmou continua inscrito, mas
                        fica <strong>fora do mural</strong>: não expõe e não
                        enxerga. A sequência dele{' '}
                        <strong>não é perdida</strong> e volta intacta na
                        confirmação.
                    </li>
                    <li>
                        Os outros personais do desafio veem apenas o que está no
                        mural — nome, avatar, foto de check-in e sequência.{' '}
                        <strong>Nunca</strong> treino, avaliação, anamnese,
                        telefone ou e-mail dos alunos alheios.
                    </li>
                </ul>
                <p className="mb-2">
                    Converter um desafio já em andamento para multi-personal é,
                    por isso, a operação mais delicada da área. Quando puder,
                    prefira já criá-lo multi-personal.
                </p>

                <h3 className="h6 mt-3 mb-2">
                    5. Como o quadro de equipes pontua
                </h3>
                <p className="mb-2">
                    Comparar equipes de tamanhos diferentes é o problema central
                    da modalidade. Média simples premiaria quem convidou só os
                    três alunos mais assíduos; soma bruta premiaria mecanicamente
                    a maior carteira. Por isso cada equipe recebe{' '}
                    <strong>dois números, sempre exibidos juntos</strong>:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Taxa bruta</strong> — o percentual direto de
                        dias da janela em que um aluno típico daquela equipe
                        registrou treino com foto. É o número local, que você
                        confere de cabeça.
                    </li>
                    <li>
                        <GlossaryLink id="taxa-ajustada-equipe">
                            <strong>Taxa ajustada</strong>
                        </GlossaryLink>{' '}
                        — a que <em>classifica</em>. Ela mistura a taxa da equipe
                        com a média do desafio, dando mais peso ao número próprio
                        quanto mais alunos a equipe tiver. Uma equipe de 5 confia
                        metade no número dela; uma de 30, quase inteiramente.
                    </li>
                </ul>
                <p className="mb-2">
                    Efeito colateral assumido: como a média do desafio entra na
                    conta, o score de uma equipe se move quando{' '}
                    <em>outra</em> equipe treina. É o preço de comparar times
                    desiguais com honestidade — e é por isso que a taxa bruta
                    aparece do lado. Equipe com menos de{' '}
                    <strong>3 alunos ativos</strong> aparece no quadro mas fica{' '}
                    <strong>fora de classificação</strong>: esconder pareceria
                    bug e tiraria de você a chance de perceber que falta um aluno
                    para entrar na disputa. O quadro é sempre{' '}
                    <strong>parcial</strong> até o desafio encerrar.
                </p>

                <h3 className="h6 mt-3 mb-2">6. A meta do modo colaborativo</h3>
                <ul className="mb-2 ps-3">
                    <li>
                        A meta é o total de{' '}
                        <strong>dias qualificantes somados pelo grupo</strong>.
                        O app sugere um número (cerca de metade dos dias da
                        janela por participante previsto), mas quem decide é
                        você — e ele <strong>não se move sozinho</strong> quando
                        entra mais aluno, justamente para não virar trivial ou
                        impossível sem ninguém ter decidido nada.
                    </li>
                    <li>
                        A meta é <strong>imutável depois do início</strong>, pela
                        mesma razão da modalidade.
                    </li>
                    <li>
                        A barra mostra o percentual, os dias restantes e, a
                        partir do <strong>terceiro dia</strong>, uma projeção de
                        onde o grupo chega no ritmo atual (antes disso a
                        projeção oscilaria demais para significar algo).
                    </li>
                    <li>
                        Ao bater a meta, <strong>todo mundo é notificado uma
                        única vez</strong> e o desafio <em>continua</em> até a
                        data final — o excedente aparece como &ldquo;dias além da
                        meta&rdquo;.
                    </li>
                    <li>
                        Não bater a meta <strong>não gera nada</strong>: nem
                        notificação, nem marca negativa, nem penalidade. O app só
                        registra o percentual alcançado. Transformar o fim da
                        janela em cobrança destruiria o ponto da modalidade.
                    </li>
                    <li>
                        Abaixo da barra aparece a{' '}
                        <strong>contribuição por equipe</strong> — contribuição,
                        não colocação. Não há vencedor no colaborativo.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">
                    7. Transferir a titularidade
                </h3>
                <p className="mb-2">
                    Só o organizador encerra, exclui, convida profissionais e
                    muda a regra do jogo. Se quem conduz o evento passa a ser
                    outro (ou você vai se ausentar), ofereça a titularidade: a
                    troca acontece em <strong>duas etapas</strong> — você oferece
                    e o colega precisa <strong>aceitar</strong>. Enquanto ele não
                    responde, nada muda, e você pode cancelar a oferta. Depois de
                    aceita, você <strong>continua no desafio</strong> como
                    participante, com os seus alunos — só deixa de poder encerrar
                    e excluir.
                </p>

                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> combine com o colega{' '}
                    <em>antes</em> quem organiza, qual a modalidade e quem banca
                    o prêmio — a modalidade não pode ser trocada depois do
                    primeiro dia. Para uma primeira parceria, o{' '}
                    <strong>colaborativo</strong> costuma ser mais seguro que o
                    de equipes: ninguém sai perdedor, e a comparação entre as
                    carteiras não vira assunto.
                </p>
            </>
        ),
    },
    {
        id: 'desafios-antifraude',
        title: 'Antifraude: pose do dia e conferência de fotos',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> a pontuação do desafio
                    é &ldquo;dias seguidos com foto&rdquo;, e foto, sozinha, não
                    prova nada — o envio aceita qualquer imagem da galeria. Basta
                    um aluno reciclar fotos para o mural virar piada e os que
                    treinaram de verdade perderem o interesse. Esta é a camada
                    que mantém o placar críível, e ela foi desenhada para custar
                    <strong> segundos por dia</strong> da sua rotina, não
                    minutos.
                </p>
                <p className="mb-2">
                    São <strong>duas camadas independentes</strong>: a{' '}
                    <strong>conferência</strong> (você olha as fotos e aceita ou
                    não) e a{' '}
                    <GlossaryLink id="pose-do-dia">pose do dia</GlossaryLink>{' '}
                    (o app sorteia uma pose e gera um código por aluno). Dá para
                    usar só a conferência, sem pose nenhuma.
                </p>

                <h3 className="h6 mt-3 mb-2">1. Ligar e configurar</h3>
                <p className="mb-2">
                    No card do desafio, abra{' '}
                    <strong>Antifraude, prêmio, conteúdo e grupo</strong> → aba{' '}
                    <strong>Antifraude</strong>. Lá você define:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Conferir as fotos deste desafio</strong> — liga a
                        fila de conferência.
                    </li>
                    <li>
                        <strong>Baralho de poses</strong> — escolha um baralho da
                        plataforma (disponível a todos) ou um baralho{' '}
                        <em>seu</em> (recurso{' '}
                        <Link href="#plano-pro">PRO</Link>). A opção{' '}
                        <strong>Sem pose</strong> mantém só a conferência.
                    </li>
                    <li>
                        <strong>Quando o dia passa a contar</strong> —{' '}
                        <em>Assim que a foto chega</em> (a recusa tira depois) ou{' '}
                        <em>Só depois de eu aceitar</em>.
                    </li>
                    <li>
                        <strong>Aceitar sozinho depois de (horas)</strong> — a
                        folga da política estrita, padrão 72h, máximo 336h (duas
                        semanas). Ela existe por um motivo importante: sem ela,
                        uma viagem sua congelaria o jogo de todos os alunos ao
                        mesmo tempo. A política pune fraude, não a ausência do
                        professor.
                    </li>
                </ul>
                <p className="mb-2">
                    Tudo isso só pode ser mudado{' '}
                    <strong>até o fim do dia de início</strong> — mesma janela da
                    modalidade, e pela mesma razão. Desligar o antifraude depois{' '}
                    <strong>não desfaz</strong> as recusas já feitas: aquela
                    decisão foi sua, olhando cada foto, e apagá-la em massa seria
                    pior.
                </p>

                <h3 className="h6 mt-3 mb-2">2. Como a pose funciona</h3>
                <ul className="mb-2 ps-3">
                    <li>
                        O sorteio é <strong>por dia</strong> e igual para o
                        desafio inteiro — você confere todos contra a{' '}
                        <em>mesma</em> carta.
                    </li>
                    <li>
                        O <strong>código do dia</strong> (quatro caracteres) é{' '}
                        <strong>diferente para cada aluno</strong>. É o que
                        fecha o conluio: a foto de um não serve para o outro.
                    </li>
                    <li>
                        O app estampa código e data na própria imagem no momento
                        da captura. Isso não é prova criptográfica — qualquer um
                        edita imagem. Serve para a foto reciclada ficar{' '}
                        <strong>visível em meio segundo</strong> para quem
                        confere.
                    </li>
                    <li>
                        A pose de <strong>dias futuros nunca é revelada</strong>.
                        É o que impede o aluno de fotografar as quinze poses no
                        domingo.
                    </li>
                    <li>
                        A mesma carta sempre vale para o mesmo dia, então
                        qualquer discussão de &ldquo;qual era a pose de
                        terça?&rdquo; tem resposta única.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">3. A fila de conferência</h3>
                <p className="mb-2">
                    O botão <strong>Conferir fotos</strong> aparece no card
                    quando o antifraude está ligado — para o organizador{' '}
                    <em>e</em> para os personais membros, cada um vendo{' '}
                    <strong>apenas os próprios alunos</strong>. Na fila você tem:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        A <strong>pose esperada ao lado da foto enviada</strong>:
                        conferir é olhar, não investigar.
                    </li>
                    <li>
                        <strong>Sinais automáticos</strong> como avisos — parece
                        repetida, relógio do aparelho fora de hora, registro
                        tardio, sem data de captura, data da foto não bate,
                        treino sem exercícios, sem pose (registrado offline).
                        Eles são <strong>avisos, nunca veredito</strong>: nada é
                        recusado automaticamente, a decisão é sempre sua.
                    </li>
                    <li>
                        <strong>Aceitar em lote</strong> tudo o que não tem
                        nenhum sinal — é o que faz a rotina caber em quem tem
                        vinte alunos.
                    </li>
                    <li>
                        Ao recusar, escolha o motivo (pose não confere, foto
                        parece repetida, código não aparece, não dá para
                        identificar o aluno, foto fora do contexto do treino,
                        outro) e, se quiser, escreva uma observação. O aluno vê
                        esse motivo.
                    </li>
                </ul>
                <p className="mb-2">
                    Recusar <strong>parte a sequência do aluno em duas</strong>,
                    e isso é intencional. Como a pontuação é calculada na
                    leitura, o mural reflete a sua decisão imediatamente.
                </p>

                <h3 className="h6 mt-3 mb-2">4. O lado do aluno</h3>
                <p className="mb-2">
                    O aluno vê um bloco <strong>Fotos não aceitas</strong> com a
                    data e o motivo de cada uma, e um botão{' '}
                    <strong>Discordo</strong>. Discordar{' '}
                    <strong>não reverte nada</strong>: marca a discordância e põe
                    o caso no topo da sua fila, para abrir conversa. A ideia é
                    que ninguém perca dias sem entender por quê — sem isso, a
                    feature vira sensação de perseguição e o aluno abandona o
                    desafio, que é o pior resultado possível.
                </p>
                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> comece por{' '}
                    <em>Assim que a foto chega</em> — é o modo que não frustra
                    ninguém, e a recusa continua disponível. Guarde a política
                    estrita para desafios com prêmio de valor real. Confira em
                    lote uma vez por dia, no mesmo horário, e use a observação ao
                    recusar: uma linha de explicação evita a maior parte das
                    discordâncias. E não trate &ldquo;sem pose&rdquo; como
                    fraude: quase sempre é o aluno que registrou offline, o que o
                    app já permite de propósito.
                </p>
            </>
        ),
    },
    {
        id: 'desafios-extras',
        title: 'Prêmio e conteúdo exclusivo do desafio',
        body: (
            <>
                <p className="mb-2">
                    <strong>Por que isso existe:</strong> o mural dá ao aluno um
                    motivo para <em>continuar</em>; o prêmio e o material
                    exclusivo dão um motivo para <em>entrar</em> — e, no caso do
                    consentimento, para aceitar expor a própria foto. Os dois
                    ficam no card do desafio →{' '}
                    <strong>Antifraude, prêmio, conteúdo e grupo</strong>, ao
                    lado do{' '}
                    <Link href="#grupo-do-desafio">grupo e das redes</Link>.
                </p>

                <h3 className="h6 mt-3 mb-2">1. Prêmio</h3>
                <ul className="mb-2 ps-3">
                    <li>
                        O prêmio é sempre <strong>por mérito</strong> — a
                        classificação do mural. O app{' '}
                        <strong>não sorteia</strong>, e essa ausência é
                        deliberada e jurídica: distribuição gratuita de prêmio
                        mediante sorte é promoção comercial e depende de
                        autorização prévia. Não há, e não deve passar a haver,
                        caminho de sorteio nesta área.
                    </li>
                    <li>
                        Quem promete e entrega é <strong>você</strong>. A
                        plataforma registra, exibe no convite e no mural, e{' '}
                        <strong>cobra a entrega</strong> quando o desafio
                        termina.
                    </li>
                    <li>
                        Escolha quantas colocações ganham: só o campeão ou até o
                        pódio (máximo 3). No modo colaborativo o prêmio é do{' '}
                        <strong>grupo inteiro</strong>.
                    </li>
                    <li>
                        Antes do início, edição livre. Depois do início, só{' '}
                        <strong>para melhor</strong>: dá para aumentar o número
                        de premiados e corrigir o texto, nunca reduzir nem apagar.
                        Aumentar no meio do jogo é festa; diminuir é quebra de
                        promessa com quem já está competindo.
                    </li>
                    <li>
                        A entrega é registrada <strong>depois de encerrar</strong>{' '}
                        o desafio (premiar com o jogo rodando premiaria uma
                        classificação que ainda vai mudar), com um campo de
                        observação de como foi entregue. Depois de registrada, o
                        prêmio congela.
                    </li>
                    <li>
                        Desafio encerrado com prêmio prometido e sem entrega
                        registrada fica <strong>destacado na sua lista</strong>.
                        Prêmio prometido e não entregue faz mais mal à retenção
                        do que nunca ter havido prêmio.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">2. Conteúdo exclusivo</h3>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Treino geral do desafio</strong> — uma lista de
                        exercícios (séries, reps, descanso, observações) igual
                        para todos os participantes. É{' '}
                        <strong>leitura, não prescrição</strong>: não vira
                        registro de treino, não entra na periodização de ninguém
                        e não tem carga por aluno. Os exercícios se vinculam à{' '}
                        <Link href="#exercicios">biblioteca</Link> para herdar
                        nome e mídia, em vez de virarem links soltos que
                        dessincronizam.
                    </li>
                    <li>
                        <strong>Guia alimentar</strong> — material{' '}
                        <strong>educativo</strong> de apoio (hábitos, hidratação,
                        lista de alimentos), com título, texto e um PDF ou imagem
                        opcional. É <strong>um só para o desafio inteiro</strong>,
                        e nunca por aluno: conteúdo individualizado é justamente
                        o que caracterizaria prescrição dietética, ato privativo
                        de nutricionista. A tela do aluno exibe um aviso fixo e
                        não editável de que não substitui consulta — e este bloco
                        não se mistura com o{' '}
                        <Link href="#plano-alimentar-personal">
                            plano alimentar
                        </Link>
                        , que é individual.
                    </li>
                    <li>
                        Quem só foi convidado vê que existe material exclusivo,
                        mas <strong>bloqueado</strong>. É o gancho do convite.
                    </li>
                </ul>

                <h3 className="h6 mt-3 mb-2">3. E o grupo do desafio</h3>
                <p className="mb-2">
                    O terceiro gancho — o link do grupo de WhatsApp/Telegram e o
                    seu Instagram — tem seção própria, com as regras de quais
                    endereços são aceitos e o que o aluno enxerga antes de
                    entrar: ver{' '}
                    <Link href="#grupo-do-desafio">
                        Grupo e redes do desafio
                    </Link>
                    . Diferente do prêmio, esses links podem ser trocados a
                    qualquer momento, inclusive com o desafio em andamento.
                </p>

                <p className="mb-0 small text-muted">
                    <strong>Para aproveitar melhor:</strong> prêmio pequeno e
                    certo vale mais que prêmio grande e vago — uma sessão extra,
                    uma avaliação, um mês de acompanhamento. Deixe o prêmio e o
                    grupo prontos <em>antes</em> de convidar: os dois aparecem no
                    convite e mudam a taxa de aceite. E use o grupo para publicar
                    a pose do dia e o mural — é o que transforma um placar em
                    evento.
                </p>
            </>
        ),
    },
    {
        id: 'grupo-do-desafio',
        title: 'Grupo e redes do desafio (WhatsApp e Instagram)',
        body: (
            <>
                <p className="mb-2">
                    No desafio <strong>entre alunos</strong>, abra{' '}
                    <strong>Antifraude, prêmio, conteúdo e grupo</strong> e vá
                    até a aba <strong>Grupo</strong>. Ali você cola até três
                    links: o convite do grupo de WhatsApp ou Telegram e o seu
                    Instagram (perfil ou convite de grupo). Eles aparecem na
                    tela do desafio de quem já aceitou participar — o convidado
                    que ainda não aceitou não vê.
                </p>
                <p className="mb-2">
                    Só aceitamos endereços em https de{' '}
                    <code>chat.whatsapp.com</code>, <code>t.me</code>,{' '}
                    <code>instagram.com</code> e <code>ig.me</code>. É uma
                    restrição de segurança: esse link é exibido aos seus alunos
                    com a credibilidade do app, e um endereço qualquer ali
                    viraria porta de golpe.
                </p>
                <p className="mb-0">
                    A Venafit não modera esses grupos, e quem sai do desafio
                    continua dentro do grupo — remover é trabalho manual seu.
                    Os links ficam visíveis no card do desafio para você
                    conferir se ainda funcionam (convite de grupo expira).
                </p>
            </>
        ),
    },
    {
        id: 'personalizacao',
        title: 'Personalização (sua marca)',
        pro: true,
        body: (
            <p className="mb-0">
                Na aba <strong>Personalização</strong> você aplica a sua
                identidade no app dos alunos: <strong>logo</strong>,{' '}
                <strong>cores</strong> primária e secundária e uma{' '}
                <strong>mensagem de boas-vindas</strong>. Há uma
                pré-visualização em tempo real. É um recurso do{' '}
                <Link href="#plano-pro">plano PRO</Link> — no gratuito, os
                alunos veem o visual padrão Venafit.
            </p>
        ),
    },
    {
        id: 'minha-pagina',
        title: 'Minha Página (vitrine)',
        pro: true,
        body: (
            <>
                <p className="mb-2">
                    <strong>Minha Página</strong> é a sua vitrine: a tela que
                    os seus alunos vinculados veem ao entrar no app. Nela você
                    apresenta sua foto, bio, especialidades, resultados,
                    números (alunos, anos de experiência, avaliação) e links
                    de Instagram, YouTube e WhatsApp.
                </p>
                <p className="mb-0">
                    As cores vêm de paletas prontas, escolhidas na aba{' '}
                    <Link href="#personalizacao">Personalização</Link>. É um
                    recurso do <Link href="#plano-pro">plano PRO</Link> — no
                    gratuito, o aluno entra direto na lista de treinos.
                </p>
            </>
        ),
    },
    {
        id: 'interessados',
        title: 'Interessados e página pública',
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Interessados</strong> você publica a sua{' '}
                    <strong>página pública</strong>, um endereço como{' '}
                    <code>/p/seu-nome</code> para pôr na bio do Instagram. Ela
                    mostra sua foto e apresentação, um botão{' '}
                    <strong>Quero treinar com você</strong>, o seu WhatsApp e
                    o desafio que estiver aberto. Quem preenche o formulário
                    autoriza o seu contato e aparece na hora na sua{' '}
                    <strong>caixa de interessados</strong>, com aviso no
                    celular.
                </p>
                <p className="mb-2">
                    Na caixa, <strong>Chamar no WhatsApp</strong> abre a
                    conversa com uma mensagem pronta que cita o objetivo da
                    pessoa, e o interessado passa de <em>Novo</em> para{' '}
                    <em>Contatado</em>. Depois, mova pelas etapas: avaliação
                    marcada, proposta, fechou ou perdeu (com o motivo, para
                    você saber o que mais te faz perder aluno). Quem ficar um
                    dia como novo gera um lembrete. Inscrições nos seus{' '}
                    <Link href="#desafios">desafios</Link> também entram aqui,
                    e você pode anotar à mão quem chegou por fora.
                </p>
                <p className="mb-2">
                    Quando um aluno seu compartilha um card de treino, a
                    legenda leva para a sua página com o código dele: se
                    alguém pedir contato por ali, a caixa mostra{' '}
                    <em>Indicação de</em> e o nome do aluno.
                </p>
                <p className="mb-0">
                    A página existe em todos os planos. No grátis ela leva o
                    selo &ldquo;Feito com Venafit&rdquo; e a caixa mostra os 3
                    pedidos mais recentes; com o Plus, a página usa a sua{' '}
                    <Link href="#minha-pagina">vitrine</Link> completa, sai sem
                    o selo e a caixa mostra todos. Interessados sem conversa
                    há 6 meses são apagados.
                </p>
            </>
        ),
    },
    {
        id: 'anuncios',
        title: 'Meus Anúncios',
        pro: true,
        body: (
            <p className="mb-0">
                Na aba <strong>Meus Anúncios</strong> você divulga o seu
                trabalho para os seus alunos dentro do app. Disponível no{' '}
                <Link href="#plano-pro">plano PRO</Link> — e, como assinante
                PRO, nem você nem seus alunos veem anúncios de terceiros.
            </p>
        ),
    },
    {
        id: 'conta',
        title: 'Minha Conta e privacidade',
        body: (
            <>
                <p className="mb-2">
                    Em <strong>Minha Conta</strong> você corrige os dados do
                    seu cadastro — nome, e-mail e telefone. O CPF fica
                    visível, mas não é editável por aqui.
                </p>
                <p className="mb-0">
                    Na mesma tela você baixa uma cópia de todos os seus dados
                    (perfil, alunos, histórico e assinatura) ou pede a
                    exclusão definitiva da conta, que apaga ou anonimiza seus
                    dados de forma irreversível. Os detalhes estão na{' '}
                    <Link href="/politica-privacidade">
                        Política de Privacidade
                    </Link>
                    .
                </p>
            </>
        ),
    },
    {
        id: 'plano-pro',
        title: 'Planos do personal — Gratuito, Plus e PRO',
        body: (
            <>
                <p className="mb-2">
                    São três planos. O <strong>Gratuito</strong> atende até 3
                    alunos. O <strong>Plus</strong> tira esse limite e entrega a
                    gestão do seu negócio. O <strong>PRO</strong> acrescenta o
                    que usa inteligência artificial, vídeo próprio e agenda.
                </p>

                <p className="mb-1 fw-semibold">O Plus desbloqueia:</p>
                <ul className="mb-2 ps-3">
                    <li>
                        <strong>Alunos ilimitados</strong> (o plano gratuito
                        vai até 3).
                    </li>
                    <li>
                        O <Link href="#financeiro-personal">financeiro</Link>{' '}
                        completo: mensalidade automática, painel com o que entra
                        e quem deve, lembretes e avisos para os alunos, bloqueio
                        de inadimplentes e exportação para o Carnê-Leão, além da
                        lista completa do painel de{' '}
                        <Link href="#retencao">retenção</Link> (a partir de
                        27/11/2026; até lá, liberados para todos).
                    </li>
                    <li>
                        <Link href="#personalizacao">Sua marca</Link> (logo,
                        cores e boas-vindas) e a sua{' '}
                        <Link href="#minha-pagina">vitrine</Link> no app dos
                        alunos.
                    </li>
                    <li>
                        <strong>Sem anúncios</strong> para você e para os seus
                        alunos.
                    </li>
                    <li>
                        Vídeo por <strong>link</strong> (YouTube e Vimeo) nos
                        seus exercícios.
                    </li>
                </ul>

                <p className="mb-1 fw-semibold">
                    O PRO tem tudo isso e mais:
                </p>
                <ul className="mb-2 ps-3">
                    <li>
                        <Link href="#plano-alimentar-personal">
                            Plano alimentar
                        </Link>{' '}
                        para os alunos vinculados a você.
                    </li>
                    <li>
                        Upload de{' '}
                        <Link href="#exercicios">
                            vídeos e mídia própria
                        </Link>{' '}
                        nos seus exercícios (sem depender de link).
                    </li>
                    <li>
                        <Link href="#substituicao-ia">
                            Substituição Inteligente de Exercícios
                        </Link>{' '}
                        para os seus alunos, com uma cota mensal de sugestões da
                        IA somada entre todos eles.
                    </li>
                    <li>
                        Importação de treino por <strong>PDF</strong> e{' '}
                        <Link href="#relatorio-acompanhamento">
                            relatórios de acompanhamento
                        </Link>{' '}
                        com IA.
                    </li>
                    <li>
                        <Link href="#agenda">Agenda e controle de presença</Link>
                        , com recorrências e remarcações.
                    </li>
                    <li>
                        <Link href="#plano-alimentar-personal">
                            Plano alimentar
                        </Link>{' '}
                        para os alunos vinculados a você.
                    </li>
                    <li>
                        Fotos nas avaliações físicas e a evolução de carga com
                        relatório para o aluno.
                    </li>
                    <li>
                        <Link href="#periodizacao-biblioteca">
                            Ciclos de treino privados
                        </Link>{' '}
                        (fora da biblioteca pública).
                    </li>
                    <li>
                        <Link href="#anuncios">Meus Anúncios</Link> para
                        divulgar o seu trabalho.
                    </li>
                    <li>
                        Seu logo e seu nome junto com a marca do Venafit na
                        imagem que os alunos compartilham nas redes.
                    </li>
                </ul>
                <p className="mb-2">
                    O <strong>Plus</strong> é mensal. O <strong>PRO</strong> tem{' '}
                    <strong>Mensal</strong>, <strong>Semestral</strong> e{' '}
                    <strong>Anual</strong>. Os valores atualizados e a
                    comparação lado a lado aparecem na tela de{' '}
                    <Link href="/pagamento?produto=pro">assinatura</Link>.
                </p>
                <p className="mb-2">
                    <strong>Mudar de plano:</strong> para subir do Plus ao PRO,
                    assine o PRO na tela de assinatura. Para descer do PRO ao
                    Plus, use <em>Cancelar assinatura</em> em Minha conta: antes
                    de cancelar aparece a opção de ficar no Plus. A troca não
                    pede o cartão de novo, o PRO vale até o fim do período já
                    pago e só a partir daí a cobrança passa a ser a do Plus.
                    Assinatura feita pelo Google Play se troca e se cancela pela
                    Play Store.
                </p>
                <p className="mb-2">
                    <strong>Cancelar:</strong> vale igual para o PRO e o Plus. As
                    cobranças param na hora, o plano continua até o fim do período
                    já pago e, depois, a conta volta ao gratuito. Se você tinha
                    escolhido descer para o Plus e cancela antes da troca, a troca
                    também é desfeita.
                </p>
                <p className="mb-2">
                    <strong>Cartão ou PIX:</strong> no cartão, a assinatura renova
                    sozinha a cada ciclo até você cancelar. O PIX paga um período (1
                    mês; no PRO, também 6 ou 12 meses) e não renova: avisamos 3 dias
                    antes do fim, e o botão Renovar em Minha conta gera um PIX novo.
                    Renovar antes da data soma ao período que você já tem. Sem renovar,
                    a conta volta ao plano gratuito na data.
                </p>
                <p className="mb-2">
                    <strong>Teste grátis:</strong> no app Android, as assinaturas
                    (PRO e Plus) pelo Google Play começam com 1 mês grátis para quem
                    nunca assinou nada no Venafit. Depois do mês, a assinatura
                    renova sozinha no ciclo escolhido. Cancele pelo Google Play
                    antes do fim e nada é cobrado: a conta volta ao plano que ela
                    paga — o gratuito, ou
                    o Plus se você tiver assinado o Plus. O que você configurou
                    (marca, vitrine, vídeos) fica guardado e volta a valer quando
                    assinar.
                </p>
                <p className="mb-2">
                    <strong>Mais de 3 alunos ao voltar ao gratuito:</strong> no
                    fim do teste ou da assinatura, o painel pede que você
                    escolha os 3 alunos que continuam (a escolha é definitiva).
                    Os demais ficam <strong>em espera por 2 meses</strong>:
                    continuam treinando o plano atual e você ainda vê os dados
                    deles, mas não altera nada. Se você assinar o Plus ou o PRO
                    nesse prazo, todos voltam ao normal (os dois têm alunos
                    ilimitados); senão, os alunos em espera
                    são desvinculados, e o treino que você montou para eles
                    fica bloqueado (o aluno pode comprá-lo para mantê-lo).
                    Se você não escolher, ficam os 3
                    vínculos mais antigos. Os alunos em espera são avisados
                    por notificação, e uma semana antes do fim do prazo você
                    e eles recebem um lembrete.
                </p>
                <p className="mb-0 text-muted small">
                    Observação: os seus alunos não têm plano PRO. Eles
                    acompanham a evolução gratuitamente. Com você no plano
                    gratuito, eles podem comprar planos de treino avulsos
                    (estilo famosos), e o plano que você montou continua valendo;
                    com o PRO, a loja não aparece para os seus alunos. O{' '}
                    <strong>Aluno Plus</strong> é só para quem treina sem
                    personal.
                </p>
            </>
        ),
    },
];

/* ──────────────────────────────────────────────────────────────────────── */

/** Central que contém a seção, quando ela existe em só uma das duas. As que
 * existem nas duas (ex.: "conta") e o glossário não decidem nada. */
function audienceOfSection(id: string): Audience | null {
    if (!id) return null;
    const inStudent =
        id === 'autorregulacao' || studentSections.some((s) => s.id === id);
    const inPersonal = personalSections.some((s) => s.id === id);
    if (inStudent && !inPersonal) return 'student';
    if (inPersonal && !inStudent) return 'personal';
    return null;
}

function ProBadge() {
    return (
        <span className="badge bg-warning text-dark ms-2 align-middle">
            PRO
        </span>
    );
}

export default function AjudaClient() {
    const [audience, setAudience] = useState<Audience>('student');

    /** Âncora do link que precisa de rolagem depois que a central certa
     * renderizar: o navegador já tentou rolar ANTES, quando a seção ainda não
     * existia no DOM. */
    const pendingScroll = useRef<string | null>(null);

    // Define a central inicial pela âncora do link (ex.: o "?" do editor do
    // aluno aponta para uma seção que só existe na central do aluno, e um
    // personal testando a tela cairia na dele) e, sem âncora conhecida, pelo
    // papel salvo. Qualquer um pode alternar depois.
    useEffect(() => {
        const fromHash = () => {
            const id = decodeURIComponent(window.location.hash.slice(1));
            const owner = audienceOfSection(id);
            if (owner) {
                // Só quando a central muda: na mesma, a seção já está no DOM
                // e o próprio navegador rola até ela.
                setAudience((prev) => {
                    if (prev !== owner) pendingScroll.current = id;
                    return owner;
                });
            }
            return owner;
        };

        if (!fromHash()) {
            try {
                const stored = localStorage.getItem('user');
                if (stored) {
                    const role = JSON.parse(stored)?.role;
                    if (role === 'personal') setAudience('personal');
                }
            } catch {
                /* sem papel salvo — mantém a central do aluno */
            }
        }

        window.addEventListener('hashchange', fromHash);
        return () => window.removeEventListener('hashchange', fromHash);
    }, []);

    useEffect(() => {
        const id = pendingScroll.current;
        if (!id) return;
        pendingScroll.current = null;
        document.getElementById(id)?.scrollIntoView();
    }, [audience]);

    const isPersonal = audience === 'personal';
    const sections = isPersonal ? personalSections : studentSections;

    const glossarioTocItem = {
        id: 'glossario',
        title: (
            <>
                <FiBookOpen /> Glossário
            </>
        ),
        pro: false,
    };
    const tocSections = isPersonal
        ? [
              ...sections.map((s) => ({ id: s.id, title: s.title as React.ReactNode, pro: s.pro })),
              glossarioTocItem,
          ]
        : [
              { id: 'autorregulacao', title: 'Controle do Microciclo' as React.ReactNode, pro: false },
              ...sections.map((s) => ({ id: s.id, title: s.title as React.ReactNode, pro: s.pro })),
              glossarioTocItem,
          ];

    return (
        <div className="container py-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h1 className="h4 mb-0">Central de Ajuda</h1>
                <div className="d-flex gap-2">
                    <Link
                        href="#glossario"
                        className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
                    >
                        <FiBookOpen /> Glossário
                    </Link>
                    <Link
                        href={isPersonal ? '/personal' : '/meus-treinos'}
                        className="btn btn-outline-secondary btn-sm"
                    >
                        Voltar
                    </Link>
                </div>
            </div>

            {/* Seletor de público */}
            <div
                className="btn-group mb-3"
                role="group"
                aria-label="Escolher central de ajuda"
            >
                <button
                    type="button"
                    className={`btn btn-sm ${
                        !isPersonal ? 'btn-secondary' : 'btn-outline-secondary'
                    }`}
                    aria-pressed={!isPersonal}
                    onClick={() => setAudience('student')}
                >
                    Sou Aluno
                </button>
                <button
                    type="button"
                    className={`btn btn-sm ${
                        isPersonal ? 'btn-secondary' : 'btn-outline-secondary'
                    }`}
                    aria-pressed={isPersonal}
                    onClick={() => setAudience('personal')}
                >
                    Sou Personal
                </button>
            </div>

            <p className="text-muted mb-4">
                {isPersonal
                    ? 'Guia rápido de tudo que você gerencia como personal no Venafit. Toque em um tópico para ir direto até ele.'
                    : 'Aqui você encontra uma explicação rápida de cada funcionalidade do Venafit. Toque em um tópico para ir direto até ele.'}
            </p>

            <nav className="mb-4" aria-label="Índice da Central de Ajuda">
                <div className="d-flex flex-wrap gap-2">
                    {tocSections.map((s) => (
                        <a
                            key={s.id}
                            href={`#${s.id}`}
                            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
                        >
                            {s.title}
                            {s.pro && <ProBadge />}
                        </a>
                    ))}
                </div>
            </nav>

            {/* Central do Aluno tem o bloco especial de autorregulação */}
            {!isPersonal && (
                <section id="autorregulacao" className="card mb-3">
                    <div className="card-body">
                        <h2 className="h6">
                            Controle do Microciclo (Autorregulação)
                        </h2>
                        <p className="mb-2">
                            {
                                microcycleHelpTopics.find(
                                    (t) => t.id === 'autorregulacao',
                                )?.long
                            }
                        </p>
                        <p className="mb-3">
                            Os campos abaixo são preenchidos por você antes de
                            treinar:
                        </p>
                        <div className="row g-3">
                            {microcycleHelpTopics
                                .filter((t) => t.id !== 'autorregulacao')
                                .map((topic) => (
                                    <div
                                        className="col-12 col-md-6"
                                        key={topic.id}
                                        id={topic.id}
                                    >
                                        <div className="h-100 p-3 rounded border">
                                            <h3 className="h6 mb-1">
                                                {topic.label}
                                            </h3>
                                            <p className="small mb-0">
                                                {topic.long}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                        </div>
                        <div className="mt-3">
                            <Link
                                href="/meus-treinos/autorregulacao"
                                className="btn btn-outline-secondary btn-sm"
                            >
                                Ver explicação completa das zonas e do deload
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {sections.map((section) => (
                <section
                    id={section.id}
                    key={section.id}
                    className="card mb-3"
                >
                    <div className="card-body">
                        <h2 className="h6">
                            {section.title}
                            {section.pro && <ProBadge />}
                        </h2>
                        {section.body}
                    </div>
                </section>
            ))}

            <section id="glossario" className="card mb-3">
                <div className="card-body">
                    <h2 className="h6 d-flex align-items-center gap-2">
                        <FiBookOpen /> Glossário
                    </h2>
                    <p className="text-muted small mb-3">
                        Explicação rápida dos termos técnicos usados nesta
                        Central de Ajuda, de RPE e periodização a recursos do
                        app.
                    </p>
                    <div className="row g-3">
                        {getSortedGlossaryTerms().map((term) => (
                            <div
                                className="col-12 col-md-6"
                                key={term.id}
                                id={`glossario-${term.id}`}
                            >
                                <div className="h-100 p-3 rounded border">
                                    <h3 className="h6 mb-1">{term.term}</h3>
                                    <p className="small mb-0">{term.long}</p>
                                    {term.seeAlso &&
                                        (term.seeAlso.audience === audience ? (
                                            <Link
                                                href={`#${term.seeAlso.id}`}
                                                className="small d-inline-block mt-2"
                                            >
                                                Ver seção completa:{' '}
                                                {term.seeAlso.label} →
                                            </Link>
                                        ) : (
                                            <p className="text-muted small mt-2 mb-0">
                                                Detalhado na Central do{' '}
                                                {term.seeAlso.audience ===
                                                'personal'
                                                    ? 'Personal'
                                                    : 'Aluno'}
                                                : “{term.seeAlso.label}”.
                                            </p>
                                        ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <div className="text-muted small mt-4">
                {isPersonal
                    ? 'Não encontrou o que precisava? Fale com o suporte pelo app.'
                    : 'Não encontrou o que precisava? Fale com seu personal trainer pelo app ou entre em contato pelo suporte.'}
            </div>
        </div>
    );
}
