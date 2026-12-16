# Cifra Sync · Estudo 27

## Novidades da versão 27

- **Nova aba Exercícios** (entre Braço e Hoje): lista por nível (1 a 3) e tipo, na ordem de estudo; botões “Continuar” e “Próximo não feito”; progresso “X de Y feitos”.
- Ao abrir um exercício: dica de como estudar, metrônomo próprio (BPM ±5, lembrado por exercício), tablatura, **Marcar como feito** e Anterior/Próximo.
- A aba **Tablaturas** passa a mostrar só os seus arquivos (botão “Meus arquivos”); os exercícios saíram de lá.

## Novidades da versão 26

- **233 exercícios originais novos** em Tablaturas → Meus arquivos / exercícios (242 no total): guitarra 114, violão 81, cavaquinho 47.
- Separados por **nível (1 a 3)** e tipo: cromático, pentatônica (5 desenhos em vários tons), pentatônica maior, blues, escala maior, sequências, ligados, troca de cordas, notas naturais, arpejos, dedilhados (p-i-m-a, baixo alternado…), power chords e bends/slides/vibrato. No cavaquinho: escalas na posição e arpejos de pagode.
- A lista agrupa por nível e tipo, e a busca entende palavras soltas: “nível 1 pentatônica”, “dedilhado”, “n2 ligados”.
- Quem já usava o app recebe só os exercícios novos; marcações feitas nos antigos são preservadas.
- Os exercícios são gerados por regra em `tools/gerar-exercicios.cjs` (reaproveita as escalas da aba Braço) e conferidos em `tests/exercises.test.cjs`: todos são lidos pelo app e as escalas só usam notas da própria escala.

## Mudança da versão 25

- **Tablaturas abre em Meus arquivos / exercícios.** O Songsterr passou a bloquear as buscas feitas pelo app (“Quick check… unusual traffic”). O leitor continua disponível no botão **Songsterr (não oficial)**, e o app lembra a última escolha.
- **Abrir no Songsterr ↗**: abre a busca da música no site oficial, no navegador. O app não lê essa página.

## Correção da versão 24

- **Tablaturas → Buscar**: quando a fonte (Songsterr via Jina Reader) devolve uma página em vez dos dados, o app tenta de novo em outro formato e, se ainda não vier, mostra o que aconteceu no lugar de “JSON Parse error”.

## Novidades da versão 23

- **Afinador** (Braço → Afinador): usa o microfone do aparelho e mostra a nota, o desvio em cents e se a corda está baixa ou alta. Reconhece a corda sozinho ou afina a corda escolhida. Afinações padrão, meio tom abaixo e Drop D (guitarra e violão) e D G B D / D G B E (cavaquinho), com Lá de referência ajustável e botão “Ouvir a nota”. O som é analisado só no aparelho: nada é gravado nem enviado.
- **Treino de ouvido** (Braço → Ouvido): quatro níveis — igual ou diferente, maior ou menor, maior/menor/7 e acordes com sétima (7, 7M, m7) —, com placar, sequência e recorde por nível.
- **Variações**: no dicionário de acordes e no pop-up que abre ao tocar num acorde da cifra, a lista de acordes que podem substituir o escolhido, com a sensação de cada um (ex.: G → Gadd9, G7M, Em, G/B; G7 → G9, C♯7, A♭º7). ✓ marca as que ficam no tom da música aberta. Tocar numa variação mostra o diagrama e toca o som.
- **Ouvir o acorde**: botão ▶ no dicionário, em cada posição e no pop-up do acorde (som de violão sintetizado no próprio aparelho).
- **Capotraste**: toque no nome do tom (ou mude o tom com −/+) para ver sugestões como “Capo 3 · G” para tocar em B♭. Ao escolher, os acordes são reescritos nos desenhos fáceis, a barra mostra “G · capo 3” e a música continua soando no mesmo tom. “Tirar capotraste” desfaz.
- **Pastas**: no editor (lápis) há o campo Pasta; na Biblioteca aparecem as pastas e “Sem pasta” para filtrar. Pasta e capotraste entram no backup.

## Novidades da versão 22

- **Repetir trecho (A–B)**: botão A–B na barra do player; marque o começo e o fim de um trecho da música do Spotify, ajuste ±1 s e o app volta ao ponto A sozinho, contando as repetições. O trecho aparece na barra de progresso.
- **Aba Hoje**: a sessão do dia pelo plano da JV (semanas 1–5, aula e páginas), cronômetro por item que marca como feito ao terminar, estudo livre, minutos do dia e da semana e sequência de dias (fim de semana não quebra). Atalhos para o metrônomo e o CAGED.

## Novidades da versão 21

- **Escalas**: pentatônicas, blues, maior, menor natural, modos e menor harmônica em qualquer tom; braço todo ou por desenho (2 notas por corda nas pentatônicas, 3 nas de 7 notas), graus ou notas, e "tocar junto" com o metrônomo subindo e descendo o desenho.
- **Metrônomo**: compassos 2/4, 3/4, 4/4 e 6/8, subdivisões, acento, tap tempo, cronômetro com parada automática e treinador de velocidade (sobe X BPM a cada N compassos até um limite).

## Novidades da versão 20

- **Acordes**: dicionário com busca (D/F#, Bm7, F#m7(b5)…), tônica e tipo em botões, notas com função (T, 3, 5, 7…) e todas as posições do instrumento escolhido.
- **Campo harmônico**: roda do ciclo das quintas que gira para o tom escolhido, com maiores, relativas menores e diminutos; campo em tríades ou com 7ª; cores de repouso, preparação e tensão; toque num acorde para ver como montar.

## Novidades da versão 19

- CAGED: casas que pertencem a dois desenhos vizinhos aparecem com as duas cores, e a explicação orienta a estudar um desenho por vez.

## Novidades da versão 18

- A aba **Braço** segue o instrumento escolhido: cavaquinho com 4 cordas (D G B D ou D G B E), violão e guitarra com 6.
- Novo modo **CAGED** (guitarra/violão): veja os 5 desenhos de qualquer acorde maior (C A G E D) ou menor (Am, Em, Dm, como na apostila da JV), com T/3/5 nas bolinhas, e dois jogos — **Qual é o desenho?** e **Monte o desenho** (toque nas casas e confira), com pontuação e recorde.


## Novidades da versão 17

- Nova aba **Braço**: mapa das notas em todas as casas (até a 12ª ou as 22), com Dó Ré Mi ou C D E, ♯ ou ♭, afinação, canhoto e opção de mostrar as tônicas dos acordes da música aberta.
- **Modo treino** com metrônomo: o app sorteia uma nota e você a encontra em cada corda no tempo (1 a 4 batidas por corda, 6ª→1ª ou 1ª→6ª). Guarda o seu melhor andamento por nota.
- **Manter a tela ligada** com o app aberto (Menu → Exibição). Usa a Screen Wake Lock do navegador; no app da tela de início do iPhone exige iOS 18.4 ou mais novo.


Ambiente pessoal de estudo de guitarra/violão que identifica a faixa em reprodução no Spotify, abre os acordes da biblioteca local e acompanha o tempo da música.

## Acompanhamento automático na versão 16

Em **Tablaturas → Songsterr**, a rolagem e o destaque começam automaticamente pelo tempo atual do Spotify. Não é necessário apertar um botão no instante da troca. Abrir a aba no meio da faixa vai diretamente ao compasso estimado daquele momento; pausa, retomada e retorno de reprodução continuam pelo relógio do Spotify.

A linha de tempo usa durações das notas/pausas, fórmulas de compasso, mudanças de andamento e repetições simples da fonte, ajustadas à duração da gravação. Sem andamento disponível, usa a distribuição relativa das durações. Navegação especial não interpretada recebe uma estimativa linear limitada. A tablatura pode ser de outro arranjo: isso **não garante sincronismo exato com o áudio**. Não há reconhecimento de notas pelo microfone.

Use **Adiantar 0,5 s** se a tela estiver atrasada e **Atrasar 0,5 s** se estiver adiantada. **Automático** remove as correções e retorna à estimativa inicial. Desmarcar **Seguir** permite ler livremente. **Este compasso começa agora** continua como correção opcional; uma segunda marcação ajusta a velocidade, e a letra abaixo dos compassos é reposicionada junto. Os ajustes ficam somente na sessão e são limpos ao trocar a gravação/pista.

O botão de demonstração **Testar Nirvana** foi removido. Juntos, Cifras, arquivos locais, dados pessoais e conexão Spotify permanecem iguais. Não é necessário outro login ou nova configuração.

## Tablaturas Songsterr na versão 15

A barra principal fica **Juntos / Cifras / Tablaturas**. **Letra da música** e **Diagramas de acordes** continuam em **Menu → Leituras de estudo**. Juntos e Cifras mantêm seus leitores, diagramas, buscas e marcações anteriores.

Na aba **Tablaturas**, **Songsterr** abre o leitor que foi validado no laboratório. Usa a conexão Spotify do próprio Cifra Sync, seus controles de reprodução e sua letra/LRC atual; não exige outro Client ID, Redirect URI ou login. A busca parte de artista e título base, prefere a versão correspondente e recomenda uma guitarra com notas. Outras versões e instrumentos ficam disponíveis. A consulta de metadados passa pelo Jina Reader, e as notas são lidas diretamente da fonte. Nenhum token ou segredo segue para essas fontes.

Toque em **Este compasso começa agora** ao ouvir a entrada correspondente. Uma segunda marcação ajusta a velocidade média. A frase atual e a próxima acompanham os tempos da letra; após marcar, os trechos aparecem abaixo dos compassos em posições **estimadas**. As marcações do Songsterr são temporárias e separadas das marcações salvas das cifras; trocar de gravação/pista ou recarregar exige novo ajuste. Não é sincronização exata de cada nota, e arranjos/repetições podem variar.

**Meus arquivos / exercícios** preserva a biblioteca anterior: importação, exportação, nove exercícios e marcações locais continuam disponíveis. Para cavaquinho, use essa biblioteca; uma pista de guitarra/baixo do Songsterr não é convertida para cavaquinho. A fonte usa sua própria afinação.

O leitor Songsterr é carregado somente ao entrar nessa opção. Ao sair dela, novas consultas são interrompidas. Uma falha da fonte mostra o aviso no leitor e permite continuar nos arquivos locais, em Juntos ou em Cifras. Ele não altera o banco pessoal, não registra outro service worker e não faz outra consulta/login Spotify. Letra é compartilhada pelo próprio aplicativo, respeitando suas preferências e arquivos importados. A interface continua gratuita e estática no GitHub Pages. Consultas Songsterr exigem internet; suas transcrições não são persistidas ou exportadas.

O laboratório separado permanece em `lab/songsterr/`. A versão 14 está preservada no histórico Git para retorno do código, sem necessidade de apagar dados do navegador. Não limpe os dados do site para atualizar: reabra o app e confira **Menu → versão 15**.

## Remover catálogo na versão 14

Em **Menu → Biblioteca offline**, o botão **Remover catálogo importado** fica junto da importação. Após confirmar, remove apenas os registros de catálogo sem alterações e preserva cifras pessoais, letras, tablaturas, marcações e configurações. Registros de catálogo com marcações ou transposição são mantidos como pessoais. A biblioteca inicial não é reinstalada automaticamente após a remoção. É possível importar o banco novamente. A busca online continua disponível quando habilitada; o ganho de espaço depende do navegador e o catálogo deixa de estar disponível offline.

## Ajuste de rolagem na versão 13
Nas abas Cifra e Juntos, toque em **Ajustar rolagem** e depois na frase que está ouvindo. A reprodução continua, a posição é salva na cifra deste aparelho e o acompanhamento segue dali. Se precisar, repita em outro trecho. Os pontos substituem a estimativa por letra; o intervalo entre eles continua estimado. Use Desfazer ou apague as marcações pelo menu.

## Mais espaço na leitura na versão 12

As informações de origem, versão e busca ficam recolhidas em **Menu → Informações da música**. A barra de diagramas passou de 96 para 108 px nas telas comuns, com posições um pouco maiores e mais espaço restante para a cifra. Em paisagem baixa, a barra continua compacta.

## Correção de cifras ao vivo na versão 11

“Sujeito - Ao Vivo”, de Gusttavo Lima, pode usar a cifra geral “Sujeito” do Cifra Club. A importação aceita somente o sufixo explícito Ao Vivo/Live quando artista e título-base correspondem e a página não especifica outra versão. O leitor mostra **Cifra geral: confira o arranjo da versão ao vivo**. Remix, acústico, outra composição ou outro artista continuam rejeitados nesse fallback. A validação de LRC e tempos por gravação permanece estrita; nenhuma marcação de outra gravação é reaproveitada por essa alteração.

Links oficiais em cifraclub.com, cifraclub.com.br e suas versões www são normalizados para a mesma origem HTTPS. Falhas antigas da validação anterior são consultadas novamente uma vez; cifras pessoais e a preferência de não recriar uma cifra removida são preservadas.

## Tablatura e instrumentos na versão 10

Nova aba **Tablatura**, com biblioteca local por **guitarra, violão e cavaquinho**, busca, importação TXT/TAB/JSON/ZIP, exportação separada e inclusão no backup principal. Começa com **nove exercícios originais** (três por instrumento), não com um acervo de músicas comerciais. O banco cresce com as suas importações e os blocos de tablatura das cifras consultadas. Os 430 mil registros anteriores são cifras/estruturas de acordes, não tablaturas.

O seletor de instrumento aparece acima dos leitores. Guitarra e violão usam seis cordas; cavaquinho usa quatro, em D G B D (grave → agudo). Os diagramas de cavaquinho são formas de estudo calculadas a partir das notas do acorde, sem indicação automática dos dedos. Afinações alternativas e capotraste precisam ser conferidos na transcrição. A tablatura informa também os nomes das cordas extraídos das suas próprias linhas.

**Aprender a ler tablatura** explica casas, corda solta, notas simultâneas, hammer-on, pull-off, slide, bend e vibrato. Abrir o guia interrompe a rolagem para permitir a leitura. Os exercícios são de técnica, cordas, dedilhado e baixo/resposta, úteis no começo do estudo de rock, pagode e sertanejo; não são arranjos de músicas específicas.

A consulta ao Cifra Club é individual e não oficial, por meio do Jina Reader, sem envio de autorização do Spotify. Blocos encontrados em cifras já salvas são reaproveitados. Ao abrir Tablatura sem uma versão da faixa, o app consulta a página se a busca automática estiver habilitada; **Buscar tablatura da faixa** permite tentar manualmente. Uma tentativa sem resultado não se repete automaticamente por seis horas. A disponibilidade depende da página e do serviço; nem toda cifra contém solo ou tablatura. Uma versão de seis cordas não é convertida em cavaquinho.

O acompanhamento por trecho é **estimado** pela estrutura da cifra ou duração da faixa. **Marcar início agora** grava o início de um trecho para a gravação em reprodução. Isso não fornece o tempo exato de cada nota nem reconhece notas do áudio. Transpor os acordes não muda os números das casas. Exercícios sem faixa vinculada ficam em leitura livre.

A faixa de acordes foi compactada para 96 px (78 px em paisagem baixa), com o nome do acorde menor. Diagramas ausentes mostram somente **Não encontrado**, sem aumentar a altura. A mesma faixa permanece em Cifras e Juntos.

Mantida a estrutura gratuita no GitHub Pages, sem servidor adicional ou chave paga. O banco existente é preservado na atualização. Backup principal e exportação de tablaturas preservam as marcações pessoais; a restauração explícita prevalece sobre o cache sem marcações, inclusive durante extração simultânea.

## Rolagem e diagramas na versão 9

Mantém a estrutura estática da versão 8 no GitHub Pages, sem servidor adicional, assinatura ou chave de API paga. A consulta individual de cifras/letras continua dependendo da disponibilidade dos serviços públicos já usados.

**Cifras** e **Juntos** mostram a mesma barra superior de diagramas, fixa acima da área de leitura. Um único acorde fica em destaque; tocar no diagrama abre as posições alternativas. A barra acompanha pausa, avanço, retorno e transposição.

A rolagem de Cifras recalcula a altura das linhas ao entrar na aba e após mudanças de tamanho/fonte. As duas abas compartilham as correspondências entre a cifra e as frases do LRC. Sem correspondência, a estrutura da cifra fornece uma aproximação da posição.

O destaque informa **Marcação salva**, **Estimado pela frase** ou **Estimado pela estrutura**. Frases com LRC permitem estimar as trocas pelas colunas dos acordes, mas não fornecem tempos exatos de cada acorde. As marcações pessoais por ocorrência têm prioridade; as demais trocas continuam como guia estimado. Sem reprodução vinculada, os diagramas permanecem disponíveis para consulta.

## Cifra com letra da versão 8

O app consulta individualmente a cifra pública correspondente à faixa e salva uma nova versão no aparelho, com letra e acordes nas posições fornecidas pela página. A consulta usa Cifra Club por meio do Jina Reader, sem enviar autorização do Spotify ou cookies. Não há download em massa nem letras de terceiros no repositório.

A opção **Buscar cifra com letra automaticamente** fica em **Menu → Estudo e letras**. Cifras pessoais são preservadas. Quando você já tem uma cifra pessoal só com acordes, o botão **Buscar cifra com letra**, na aba **Juntos**, cria outra versão sem apagar a anterior.

Na primeira consulta é necessária internet. Depois de salva, a cifra é lida do IndexedDB e entra no backup pessoal. A disponibilidade depende das páginas e do serviço externo. Título, artista e tipo de versão são conferidos; uma página de outra música não é vinculada à faixa. Se não for possível consultar, a letra e os acordes que já estavam no aparelho continuam disponíveis.

A aba Juntos prioriza as linhas da própria cifra, preservando os acordes sobre as palavras. O texto com LRC pode ter quebras de linha diferentes: o leitor encontra correspondências de uma ou mais frases e destaca o grupo correspondente. Na versão 9, linhas sem correspondência usam o guia estrutural, identificado como estimativa. Os quadros vazios de acorde atual/próximo foram removidos quando não existem marcações de trocas.

O alinhamento visual da cifra e o acompanhamento por frases não fornecem o instante exato de cada acorde dentro de uma frase. As marcações por acorde da versão 7 continuam disponíveis para esse ajuste.

## Leitura conjunta e marcações

A aba **Juntos** exibe a letra inteira e os diagramas dos acordes. O destaque usa marcações salvas ou um guia identificado como estimativa. O quadro adicional de acorde atual/próximo aparece quando há marcações pessoais.

Cifras pessoais com acordes sobre as palavras mantêm suas colunas. Quando o texto corresponde à letra com LRC, a frase acompanha o Spotify. Tempos de frase não informam o instante de cada troca dentro dela.

**Sincronizar trocas** registra os acordes com um toque no instante em que você os ouve. Você pode selecionar a ocorrência, desfazer e retomar. As marcações ficam no aparelho e no backup pessoal; transpor preserva os tempos. Outro ID de gravação, duração incompatível ou mudança na sequência de acordes impede o uso automático das marcações antigas.

Os **430.324 registros não são 430.324 cifras completas**. O banco contém acordes/estrutura, sem letras e sem tempos de troca. Para acompanhar cada acorde com precisão sem marcação pessoal, ainda é necessária uma fonte com tempos por acorde para a gravação exata. Essa fonte não integra esta versão. O guia automático da versão 9 é uma estimativa claramente identificada na interface.

A seleção inicial foi ampliada com as 293 entradas aproveitáveis de Red Hot Chili Peppers, Nirvana e No Doubt identificadas na fonte. **Scar Tissue** e **Smells Like Teen Spirit** foram acrescentadas como **guias simplificados da harmonia principal**, sem letra embutida, tempos ou arranjo integral. Elas não devem ser confundidas com cifras completas.

A seleção inicial se atualiza ao abrir o app e preserva as edições pessoais. O arquivo grande de importação continua sendo o mesmo.

## Recursos da biblioteca

- Biblioteca em **IndexedDB**, com migração automática das cifras que estavam no `localStorage`.
- **430.324 registros** de acordes no arquivo de importação completa. Cerca de 40 MiB de download; o espaço ocupado no navegador é maior.
- Seleção inicial de **1.224 registros**, carregada automaticamente na primeira abertura.
- Busca por ID do Spotify e por artista/título. O botão **Importar banco completo** carrega o acervo no aparelho uma única vez.
- **828 tipos de acordes e 3.283 posições** em diagramas de guitarra: dedos, casas, cordas soltas e pestanas, com posições alternativas.
- Aba **Letra**, consulta individual ao LRCLIB e cache local. Quando a resposta traz LRC, a linha acompanha os tempos do Spotify; o trecho atual também pode aparecer sobre a cifra.
- Importação de **TXT, ChordPro, JSON nativo, JSONL, JSONL.gz, ZIP de cifras e LRC**, com o processamento de bases grandes em um worker.
- A preparação de uma playlist procura as cifras no banco local e pode listar também faixas sem letra importada.

## Instalar a atualização no GitHub Pages

Mantenha o mesmo endereço, Client ID e Redirect URI já configurados. Atualize os arquivos do aplicativo e inclua as novas pastas `assets`, `catalog` e `vendor`. A pasta `catalog` publica apenas o manifesto e a seleção inicial. O banco completo é um arquivo separado, importado no aparelho.

Não apague os dados do site no iPhone: a atualização migra as cifras existentes. O login do Spotify continua apenas no aparelho; não há token nem segredo no repositório.

Abra a versão atualizada e confira **Menu → Cifra Sync · versão 23**. Se ainda aparecer a versão anterior, feche as abas e o app instalado e abra novamente. As versões dos arquivos e do service worker foram atualizadas.

## Preparar o estudo

1. A seleção inicial é atualizada automaticamente. Dê play no Spotify e abra **Juntos** para ler a letra inteira. Cifras pessoais alinhadas e trocas com tempos salvos aparecem na mesma leitura.
2. Baixe o arquivo **Cifra_Sync_Biblioteca_430mil.jsonl.gz** entregue junto da atualização. Escolha **Menu → Importar banco completo** e selecione esse arquivo. Não precisa extrair. É uma importação única; depois, a busca usa os dados do aparelho.
3. Mantenha o aplicativo aberto durante a importação. A tela continua funcionando e é possível interromper; os lotes já gravados permanecem. Reserve espaço livre: no teste, a base ocupou aproximadamente 550 MB, além da interface e dos seus arquivos. O uso real varia por navegador.
4. Na aba **Acordes**, toque em um diagrama para mudar de posição. Também é possível tocar num acorde da cifra.
5. Na aba **Letra**, uma letra com LRC acompanha o tempo recebido do Spotify. Toque em uma linha com tempos para voltar a esse trecho.
6. Para fazer uma seleção de playlist, use a função de playlist existente no menu. A disponibilidade da playlist depende do acesso liberado pelo Spotify para o seu app.

## Letras e acordes são fontes diferentes

O catálogo distribuído contém **acordes e divisões de estrutura**, sem letras, áudio, tablaturas de solos ou tempos por acorde. As letras **não estão embutidas no repositório**. A consulta ao LRCLIB é feita apenas para a faixa selecionada/reproduzida; não há download em massa de letras.

A consulta envia título, artista, álbum e duração ao LRCLIB; nunca envia o token do Spotify. Pode ser desativada no menu. O serviço é externo e a cobertura varia. Uma resposta que não corresponde a título, artista, tipo de versão e duração é descartada. Falha de rede ou falta de letra não impede a leitura dos acordes.

Arquivos TXT/ChordPro **com letra e acordes já alinhados** mantêm esse alinhamento na aba Cifra. Uma letra obtida separadamente não informa onde cada acorde deve cair sobre as palavras: o aplicativo mostra as duas informações sem inventar esse alinhamento. A aba Letra e o trecho sobre a cifra podem usar os tempos do LRC; a rolagem dos acordes sem marcações continua aproximada. Para os acordes acompanharem um arranjo exatamente, use **Ajustar rolagem** e salve as entradas de cada trecho.

## Importar seus arquivos

- TXT: nomeie como `Artista - Música.txt`.
- ChordPro: `.cho`, `.chopro`, `.chordpro`, `.crd` ou `.pro`; pode conter várias músicas com `{new_song}`.
- ZIP: reúne TXT/ChordPro e backups JSON. Arquivos auxiliares são ignorados; SQLite não é carregado. Para bases grandes, prefira JSONL.gz.
- LRC: use `Artista - Música.lrc` ou os metadados `[ar:Artista]` e `[ti:Música]`. O arquivo fica vinculado à chave artista/título e, quando corresponder à faixa atual, ao ID dela. LRC importado tem prioridade sobre a consulta externa.
- JSONL.gz: um objeto de música por linha, com `id`, `title`, `artist`, `sheet`, `trackIds` e, quando possível, `key`. O formato é lido em fluxo, sem descompactar o arquivo inteiro na memória.

Importações gravam lotes no banco; se uma operação for interrompida ou encontrar erro, os lotes já concluídos permanecem salvos. Uma nova importação reutiliza IDs e não cria cópias ilimitadas. O espaço disponível depende do navegador/aparelho. Não limpe os dados do site sem exportar suas cifras pessoais.

## Cobertura e precisão

- 430.324 registros; 61.333 já têm título e artista. Os demais são consultáveis pelo ID do Spotify e ganham nomes quando reconhecidos na reprodução ou em uma playlist.
- Os gêneros da fonte incluem outros estilos além de pop/rock. A identificação e a qualidade musical das transcrições de terceiros não foram revisadas uma a uma.
- Um ID pode corresponder a uma gravação específica. Outra edição, apresentação ao vivo, acústica, remix ou versão regional pode não ter o mesmo arranjo. O app dá preferência ao ID exato e evita associar tipos de versão diferentes no fallback por nome.
- Algumas grafias incomuns da fonte são sinalizadas para revisão; não há diagrama inventado para um acorde ausente do dicionário.
- Os diagramas são **formas em afinação padrão E A D G B e**, para acompanhamento. Não representam automaticamente capotraste, afinações alternativas ou a digitação de um riff original.
- “My Sacrifice”, do Creed, foi incluída como **acompanhamento simplificado**. Ela não é uma transcrição do riff nem possui tempos de acordes inventados.

## Dados pessoais, backup e funcionamento offline

As cifras, marcações e letras consultadas/importadas ficam no IndexedDB do aparelho. Configurações, fila e autorização do Spotify continuam no armazenamento local. A migração guarda uma cópia do estado anterior no próprio banco antes de reduzir o `localStorage`.

**Exportar minhas cifras e marcações** exporta as cifras pessoais, incluindo entradas do catálogo que você editou, transpôs ou marcou. Não reexporta os 430 mil registros públicos nem os tokens. O arquivo do catálogo pode ser importado novamente sem multiplicar os mesmos IDs. O cache separado de letras não faz parte desse backup: preserve seus arquivos LRC e TXT/ChordPro; as letras do serviço podem ser consultadas novamente.

A interface, os diagramas e as cifras importadas funcionam offline após a instalação do service worker. O reconhecimento e os controles do Spotify precisam de internet; a consulta de uma letra ainda não salva também precisa. Safari e o app da tela inicial podem manter áreas de armazenamento diferentes: faça a importação no ambiente em que você vai estudar.

## Desenvolvimento

Sem etapa de compilação. Sirva a pasta por HTTPS ou, para testar, `python -m http.server 8000 --bind 127.0.0.1`. Cadastre o Redirect URI local no Spotify se precisar testar autenticação. Não coloque um client secret neste app público.

Arquivos novos: `storage.js`, `study-core.js`, `playalong-core.js`, `chart-source.js`, `together.js`, `study.js`, `catalog.js`, `import-worker.js`, `assets/`, `catalog/` e `vendor/`. Versão 23: `tuner-core.js`, `ear-core.js`, `sound.js` e `practice.js`; testes em `tests/practice.test.cjs`. Veja `THIRD_PARTY_NOTICES.md` para as fontes e licenças e `VALIDACAO.md` para o escopo dos testes.

