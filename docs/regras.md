# Regras do app

Referência única das regras em vigor. O código correspondente fica em `src/domain`, com testes ao
lado: `groups.ts`, `access.ts` e `permissions.ts` (grupos e acessos), `events.ts` (presença),
`places.ts` (menu e tela Comunidade), `money.ts` (valores), `payments.ts` (pagamentos), `registration.ts` (cadastro), `stays.ts` (até quando alguém fica em um grupo), `entry.ts`, `entry-form.ts` e `entry-ways.ts` (Acolhimento).

## Fase atual

- Sem banco de dados e sem login. Tudo fica guardado no navegador de cada aparelho.
- “Modo de teste” troca a pessoa que está usando o app (“Ver como”) e recomeça o exemplo.
- Os encontros de exemplo ficam sempre perto de hoje. Os criados no app mantêm a data escolhida.
- Pessoas, telefones e links do exemplo são inventados.

## Menu

- Não há barra no topo. O menu de baixo tem de 2 a 4 itens e nunca rola para o lado.
- **Comunidade** fica sempre. Os outros, de 1 a 3, a comunidade escolhe e ordena em
  “Configurar a comunidade”, na aba Recursos: Encontros, Aniversariantes, Links úteis e Acolhimento.
  O menu é o mesmo para todos, e uma comunidade nova começa com Encontros.
- O primeiro do menu abre o app. Ele é sempre algo que todos veem.
- Acolhimento só aparece para a equipe que cuida dele; para os outros, o menu tem um item a menos.
- O que está ligado e não está no menu fica como um cartão na tela Comunidade, sem repetir.
- Um recurso desligado sai dos dois lugares e volta para onde estava ao ser ligado de novo.
- Links úteis só aparece quando há algum link. Sem nenhum, quem configura a comunidade encontra o cartão
  na tela Comunidade, para adicionar o primeiro.
- Se nada do que todos veem estiver ligado, o app abre na Comunidade. Sem nenhum recurso para mostrar,
  o menu some.
- Mudar o menu não quebra links já enviados: o endereço antigo leva ao lugar atual.

## Tela Comunidade

- A ordem segue o uso: primeiro os cartões do que se olha toda semana, depois os grupos. O que se usa de
  vez em quando fica no alto sem ocupar espaço: tocar no nome da comunidade abre “Toda a comunidade”, e
  tocar na própria foto abre o perfil.
- O cartão de Acolhimento diz quantos pedidos esperam a equipe.
- Os grupos de que a pessoa participa vêm primeiro. A busca e os filtros abrem na lupa; fechar a busca
  mostra todos de novo.
- “Toda a comunidade” mostra a apresentação, os responsáveis e o WhatsApp para todos. Funciona como a
  gaveta de um grupo: a engrenagem dentro dela é o único lugar de “Configurar a comunidade”.
- Dentro dela também ficam “Pessoas” (para quem cadastra pessoas) e “Administração geral” (só para
  quem já está nela).
- “Criar grupo” é o “+” ao lado do título “Grupos”, para quem gerencia grupos.
- Grupos, pessoas e configurações têm endereço próprio. Quem não pode ver a página recebe
  um aviso, sem saber se ela existe.
- Voltar com algo sem salvar pergunta antes de descartar.
- O número de pessoas no cartão de um grupo aparece só para quem administra aquele grupo.

## Grupos

- Existe um só tipo de grupo. Ele pode reunir pessoas, dar acessos, ou as duas coisas.
- **Visibilidade:** público (a comunidade encontra) ou privativo (só participantes e quem administra).
- **Participação:**
  - aberta: a pessoa entra e sai;
  - gerenciada: alguém autorizado inclui, e o participante pode sair;
  - toda a comunidade: automática;
  - participantes de outros grupos: automática.
- Dá para remover alguém de um grupo que recebe as pessoas de outros grupos. A pessoa fica de fora
  mesmo continuando nos grupos de origem, até alguém trazer de volta.
- Ao remover, o app avisa quando a participação é automática e de quais outros grupos a pessoa sai
  junto.
- **Responsáveis** são referências da vida real e sempre participam. Não ganham permissão no app.
- **Administradores** cuidam do grupo no app e não precisam participar.
- Um grupo novo já vem com a administração geral como administradora. Dá para mudar.
- Sair de um grupo tira os encontros dele da agenda, menos os que a pessoa já confirmou.
- **Até quando a pessoa fica**, em grupos de participação aberta ou gerenciada:
  - até sair ou alguém tirar;
  - até participar de um número de encontros: sai no dia seguinte ao último. Contam os encontros desde que
    entrou e, se houve chamada, só para quem veio;
  - por um tempo, contado em semanas ou meses desde o dia em que entrou.
- Ao fim do prazo, a pessoa pode ir sozinha para outro grupo (“Depois, vai para”). Um grupo não pode
  mandar de volta para quem o antecede. Quem administra ou é responsável pelo grupo não sai pelo prazo.
- Mudar o prazo avisa quando alguém sairia na hora.
- **Participantes veem uns aos outros:** desligado, a pessoa sabe que está no grupo, mas não vê quem mais
  está. Quem cuida do grupo continua vendo.
- **Separar nas listas de confirmados:** os nomes ficam à parte, e só quem cuida da presença ou do grupo os
  vê. Os outros veem quantos são; o nome de um grupo privativo só aparece para quem pode vê-lo.
- Arquivar tira o grupo das listas e suspende os acessos que ele dá. Dá para reativar.

## Acessos

- Acessos vêm sempre de grupos e se somam. Nenhum grupo tira o acesso dado por outro.
- Todo participante de um grupo recebe os acessos dele.
- Grupo com acessos é sempre gerenciado: ninguém entra sozinho.
- Só muda acessos, e os participantes de um grupo com acessos, quem gerencia grupos e acessos.
- Ninguém dá um acesso que não tem.
- **Administração geral** tem todos os acessos, e sempre precisa haver pelo menos uma pessoa. Só quem
  já está nela pode mudar.
- No cartão, todos os grupos são parecidos. O escudo e a lista do que o grupo pode ficam na gaveta dele,
  e só aparecem para quem gerencia grupos e acessos.

| Acesso                     | O que permite                                                             |
| -------------------------- | ------------------------------------------------------------------------- |
| Ver todos os encontros     | Acompanhar encontros de qualquer grupo, sem poder confirmar               |
| Criar e editar encontros   | Para qualquer grupo ou para todos (inclui ver todos)                      |
| Registrar presença         | Marcar, incluir e retirar pessoas em qualquer encontro (inclui ver todos) |
| Marcar pagamentos          | Pagamentos e contribuições de qualquer encontro (inclui ver todos)        |
| Gerenciar modelos          | Criar e editar os modelos de encontro                                     |
| Cuidar do acolhimento      | Conversas e pedidos de quem quer entrar                                   |
| Cadastrar pessoas          | Ver a lista completa, cadastrar, corrigir e desativar                     |
| Configurar a comunidade    | Nome, cores, recursos, responsáveis, WhatsApp e links                     |
| Gerenciar grupos e acessos | Criar e arquivar grupos, dar e tirar acessos                              |

## Agenda

- A pessoa vê os encontros dos grupos em que está, os que confirmou, os que organiza e os dos
  grupos que administra.
- Quem vê todos os encontros não pode confirmar nos que não são para ele. No lugar do botão
  aparece para qual grupo é.
- O encontro fica na agenda até o fim do dia. Depois vai para “Encontros passados”.
- Quem administra um grupo cria e edita encontros desse grupo. Com vários grupos no mesmo
  encontro, vale o primeiro escolhido.
- Organizar um encontro não dá permissão de editar.
- Cancelar mantém o encontro na agenda, com o motivo, e dá para reativar.
- Excluir só é possível se ninguém confirmou.

## Presença

- Confirma quem é convidado, enquanto houver vaga, prazo e confirmações abertas.
- Para cancelar, a pessoa toca em “Presença confirmada” e responde à pergunta.
- A pessoa pode cancelar até o encontro começar. Depois do prazo, a desistência fica registrada.
- Depois do início, só quem administra o encontro ou tem o acesso de registrar presença muda a lista.
- Quem registra a presença usa uma busca só: ela mostra quem está na lista e quem está fora, e quem está
  fora entra com um toque em “Incluir”.
- Incluir ou retirar alguém fica registrado, com o nome de quem mudou. Marcar “Veio” no próprio
  dia não gera registro; mudar depois do dia, sim.
- Cada pessoa da lista pode ter uma observação, em qualquer encontro. Só quem cuida da lista vê.
- Convidados ocupam vaga, contam no total e mostram quem os convidou.
- Quem está em um grupo separado nas listas entra no total. Para quem não cuida dele aparece “e mais 2 de
  Novatos”, sem nomes. Quem registra a presença vê os nomes, porque precisa deles.

## Valores

- Um encontro é gratuito, de contribuição voluntária ou tem um ou mais valores com nome.
- Um valor com “convidado” ou “visitante” no nome é sugerido para convidados e não aparece como
  opção para o próprio participante.
- O app só anota o que foi recebido. Não recebe dinheiro.
- O pagamento é de quem confirmou, junto com os convidados. Um toque anota o valor previsto e outro
  desfaz.
- A exceção aceita qualquer valor. Se for menos, quem anota diz se o resto fica para depois ou se
  ficou combinado assim; zero combinado aparece como “Isento”. Um toque nunca apaga uma exceção.
- “Recebido” soma o que entrou de verdade. “Falta receber” não conta o que foi combinado. Se um
  convidado entra depois, a diferença volta a faltar.
- Na contribuição voluntária dá para marcar quem contribuiu, com ou sem o valor. Nunca falta nada.
- A pessoa vê no próprio cartão quanto pagou e quanto falta.

## Como um encontro começa (presença, pagamento, convidados, quem vê os confirmados)

- Essas escolhas são de cada encontro. Grupos e comunidade não têm padrão para elas.
- Criado do zero, começa simples: sem chamada, sem pagamento, sem convidados e com os nomes dos confirmados
  à vista.
- Criado de um modelo, já vem como o modelo, com o grupo, o horário e o resto. Ao criar, dá para mudar tudo.
- Mudar um modelo nunca altera os encontros que já existem.
- A comunidade só liga ou desliga, para todos, os convidados e o controle de pagamento.
- Os organizadores sugeridos são os responsáveis do grupo. Com vários grupos, valem os do primeiro.

## Pessoas

- Um cadastro por telefone. “Este número também é WhatsApp” já vem marcado; desmarcado, o botão de
  contato passa a ser “Ligar”.
- A pessoa escolhe se mostra o aniversário (só dia e mês) e o botão de contato.
- O botão sempre aparece para quem procura um responsável ou organizador.
- Quem cadastra pessoas não altera o cadastro de quem tem mais acessos.
- Desativar tira a pessoa dos grupos e dos encontros que ainda não aconteceram. O histórico fica.
  Ao voltar, os grupos precisam ser escolhidos de novo.

- Quem foi cadastrado por outra pessoa vê o aviso “Complete seu cadastro” até salvar os próprios dados.

## Como alguém entra

O recurso **Acolhimento**, que é opcional, tem as **formas de entrar**. A comunidade cria quantas quiser, e
cada uma tem nome, link, perguntas, textos e regras próprios. O app não traz nenhuma fixa: se é a primeira
vez ou se a pessoa já participa é só uma pergunta, que cada comunidade faz se quiser.

Sem nenhuma delas, quem cadastra pessoas cria direto, e a pessoa completa o cadastro depois.

### Formas de entrar

- Alguém da equipe sempre aprova. Ninguém entra sozinho.
- **Ter uma conversa antes** é opcional em cada forma. Ligada, abre as opções da conversa: como se chama, o
  que esperar e quem vê as respostas.
- **Escolher o primeiro encontro** também é opcional, com ou sem conversa.
- **Diferenciar quem chega por este link** escolhe um grupo em que a pessoa entra ao ser aprovada. Sem isso,
  ela entra só na comunidade. Quem aprova não escolhe grupo: o app só informa qual é.
- O link aponta para qualquer grupo de participação aberta ou gerenciada. Até quando a pessoa fica e para
  onde vai depois são regras do grupo, não do link.
- Um grupo com acessos pode ser escolhido, por quem pode dar aqueles acessos. O app avisa quais são ao
  escolher o grupo, ao aprovar cada pessoa e ao dar acessos a um grupo que já recebe pessoas assim.
- Desligar uma forma fecha a página dela, e dá para ligar de novo. Remover é definitivo. Nos dois casos, os
  pedidos que já chegaram continuam com a equipe.
- O link geral mostra as formas ligadas, com os nomes que a comunidade deu. Com uma só, vai direto a ela. A
  equipe copia os links em “Links para divulgar”. O endereço não muda quando o nome muda.

### Formulários

- Nome e telefone são sempre pedidos. O perfil (apelido, aniversário, foto e o que mostrar) é opcional; sem
  ele, a pessoa completa depois de entrar. O resto quem monta é a comunidade: etapas, perguntas, ordem,
  obrigatórias e textos.
- Pergunta **reservada**: só a equipe vê a resposta, e a pessoa é avisada disso.
- A autorização nunca vem marcada, e o texto aceito fica guardado com o pedido. As opções do que
  mostrar no perfil começam desligadas.
- Mudar o formulário não muda o que já foi respondido.

### Conversa e datas

- A página mostra só encontros marcados como “Recebe quem está chegando” e, para cada um, as conversas
  antes dele. Sem nada disponível, avisa sozinha que ainda não há data.
- Um horário de conversa vale para todas as formas de entrar com conversa, ou só para uma.
- A conversa fecha ao lotar, ao começar ou à mão. Cancelar uma conversa pede nova data a quem estava
  nela.
- Decide quem conduz a conversa, ou a administração geral. Sem conversa marcada, qualquer pessoa da
  equipe decide.
- Com conversa, toda a equipe vê as respostas e anotações, ou só quem conduz, conforme a comunidade escolher.
- Liberar inclui a pessoa no encontro que escolheu.

### Pedidos

- A mesma equipe cuida de todos. Os pedidos ficam na mesma lista, e cada um diz por onde veio. Sem
  conversas, a aba delas some.
- Um telefone nunca fica em dois cadastros. Com telefone ou nome repetido, quem aprova é avisado e
  pode juntar ao cadastro que existe, sem perder o que já havia nele. Quem já estava na comunidade não entra
  no grupo de quem chega.
- “Agora não” guarda o pedido e dá para reabrir. Pedido no formulário errado passa para outra forma de
  entrar sem digitar de novo.
- O histórico guarda todos os pedidos. As respostas e anotações ficam para sempre, ou por 1 ano ou 90 dias
  depois da decisão.

## Comunidade

- Cada coisa é configurada no próprio lugar, pela engrenagem de lá, e só por quem configura a comunidade:

| Onde                    | O que se configura                                                           |
| ----------------------- | ---------------------------------------------------------------------------- |
| Configurar a comunidade | Nome, símbolo, cor, menu de baixo, recursos ligados, apresentação e contatos |
| Encontros               | Como a agenda se chama e se usa convidados e controle de pagamento           |
| Cada encontro ou modelo | Presença, pagamento, convidados e o que as pessoas veem dos confirmados      |
| Links úteis             | Os links                                                                     |
| Acolhimento             | Formas de entrar: link, conversa, grupo de quem chega, perguntas e textos    |
| Cada grupo              | Participação, até quando a pessoa fica, quem vê quem e acessos               |

- Em Recursos, a engrenagem ao lado de cada um é só um atalho para a configuração dele. Com algo sem
  salvar, o app pergunta e salva antes de abrir.
- As palavras para “encontro” e “conversa” vêm de uma lista ou são escritas em
  “Outro”. Ao escrever, o app sugere o plural e “o” ou “a”, e a comunidade corrige se precisar.
- Desligar um recurso só esconde. Ao ligar de novo, tudo volta.
- Encontros também pode ser desligado: somem a agenda, os acessos e as opções que dependem dela, e quem
  está chegando não escolhe o primeiro encontro.

## Para depois

Lista de espera, carona, arquivos nos formulários, avisos, pagamento no app, encontros que
se repetem, banco de dados e login.
