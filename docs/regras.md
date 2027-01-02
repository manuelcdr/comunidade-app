# Regras do app

Referência única das regras em vigor. O código correspondente fica em `src/domain`, com testes ao
lado: `groups.ts`, `access.ts` e `permissions.ts` (grupos e acessos), `events.ts` (presença),
`places.ts` (menu e tela Comunidade), `money.ts` (valores), `payments.ts` (pagamentos), `registration.ts` (cadastro), `entry.ts`, `entry-form.ts` e `newcomers.ts`
(Acolhimento).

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
| Ver recém-chegados         | Ver o nome dos recém-chegados que confirmaram                             |
| Cuidar do acolhimento      | Conversas e pedidos de quem quer entrar (inclui ver recém-chegados)       |
| Cadastrar pessoas          | Ver a lista completa, cadastrar, corrigir e desativar                     |
| Configurar a comunidade    | Nome, cores, recursos, padrões, responsáveis, WhatsApp e links            |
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
- Recém-chegados entram no total. Para quem não tem acesso, aparece “e mais 2 recém-chegados”, sem
  nomes. Quem registra a presença vê os nomes, porque precisa deles.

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

## Padrões (presença, pagamento, convidados, quem vê os confirmados)

- Comunidade preenche o grupo novo, que preenche o encontro novo. Em cada nível dá para mudar.
- Mudar um padrão nunca altera o que já existe.
- Com vários grupos, vale o primeiro. As escolhas de um modelo valem mais que o padrão do grupo.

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

São três caminhos. Os dois primeiros são as formas de entrar do recurso **Acolhimento**, que é opcional.
Cada uma liga e desliga sozinha e tem a sua página, o seu formulário e as suas regras.

| Caminho                   | Para quem                                 | O que acontece                                                      |
| ------------------------- | ----------------------------------------- | ------------------------------------------------------------------- |
| **Primeira vez**          | Quem está chegando pela primeira vez      | Responde, escolhe datas, conversa, é liberado e completa o cadastro |
| **Já participo**          | Quem já participa e ainda não está no app | Preenche o perfil, escolhe o que mostrar e alguém aprova            |
| Cadastro feito por alguém | Qualquer pessoa                           | Quem cadastra pessoas cria direto; a pessoa completa depois         |

O link geral pergunta “É sua primeira vez?”. Com uma só das formas ligada, vai direto a ela. A equipe copia os
links em “Links para divulgar”.

### Formulários

- Nome e telefone são sempre pedidos. O resto quem monta é a comunidade: etapas, perguntas, ordem,
  obrigatórias e textos. Quem configura a comunidade muda isso.
- Pergunta **reservada**: só a equipe vê a resposta, e a pessoa é avisada disso.
- A autorização nunca vem marcada, e o texto aceito fica guardado com o pedido. As opções do que
  mostrar no perfil começam desligadas.
- Mudar o formulário não muda o que já foi respondido.

### Primeira vez

- A conversa (ou entrevista, visita…) e a escolha do encontro são opcionais.
- A página mostra só encontros marcados como “Recebe recém-chegados” e, para cada um, as conversas
  antes dele. Sem nada disponível, avisa sozinha que ainda não há data.
- A conversa fecha ao lotar, ao começar ou à mão. Cancelar uma conversa pede nova data a quem estava
  nela.
- Decide quem conduz a conversa, ou a administração geral. Sem conversa marcada, qualquer pessoa da
  equipe decide.
- Toda a equipe vê as respostas e anotações, ou só quem conduz, conforme a comunidade escolher.
- Liberar inclui a pessoa no encontro que escolheu.

### Já participo

- É só uma aprovação, sem conversa. A pessoa entra com o perfil que preencheu.

### Nas duas

- A mesma equipe cuida das duas. Os pedidos ficam na mesma lista, e cada um diz por onde veio. Sem
  conversas, a aba delas some.
- Desligar uma forma de entrar fecha a página dela. Os pedidos que já chegaram continuam com a equipe.
- Um telefone nunca fica em dois cadastros. Com telefone ou nome repetido, quem aprova é avisado e
  pode juntar ao cadastro que existe, sem perder o que já havia nele.
- Ao liberar ou aprovar, a pessoa entra só na comunidade. Os grupos são escolhidos depois, em cada
  grupo.
- “Agora não” guarda o pedido e dá para reabrir. Pedido no formulário errado passa para o outro sem
  digitar de novo.
- O histórico guarda todos os pedidos, inclusive de quem já participa. As respostas e anotações ficam
  para sempre, ou por 1 ano ou 90 dias depois da decisão.

### Quem está chegando

- Diferenciar quem está chegando é opcional e faz parte do Acolhimento. A comunidade escolhe como chama
  essas pessoas.
- Cada forma de entrar diz se a pessoa começa como recém-chegada: em “Primeira vez” já vem ligado, em
  “Já participo”, desligado. Quem cadastra pessoas também pode marcar e desmarcar.
- Nas listas de confirmados, só a equipe e quem cuida da presença veem os nomes. Os outros veem quantos são.
- Deixa de ser recém-chegada no dia seguinte ao primeiro encontro. A comunidade pode pedir mais
  encontros ou preferir desmarcar à mão. Quem confirmou e não veio não conta.
- Sem o Acolhimento, a pessoa está dentro ou fora: somem a marca no cadastro, o filtro em Pessoas, a
  separação nas listas e o acesso de ver os nomes. As marcas ficam guardadas e voltam com ele. Como os
  nomes passam a aparecer, o app avisa antes de desligar.

## Comunidade

- Cada coisa é configurada no próprio lugar, pela engrenagem de lá, e só por quem configura a comunidade:

| Onde                    | O que se configura                                                                |
| ----------------------- | --------------------------------------------------------------------------------- |
| Configurar a comunidade | Nome, símbolo, cor, menu de baixo, recursos ligados, apresentação e contatos      |
| Encontros               | Como a agenda se chama, convidados, controle de pagamento e como os novos começam |
| Links úteis             | Os links                                                                          |
| Acolhimento             | Formas de entrar, perguntas, conversa, e como tratar quem está chegando           |

- Em Recursos, a engrenagem ao lado de cada um é só um atalho para a configuração dele. Com algo sem
  salvar, o app pergunta e salva antes de abrir.
- As palavras para “encontro”, “recém-chegado” e “conversa” vêm de uma lista ou são escritas em
  “Outro”. Ao escrever, o app sugere o plural e “o” ou “a”, e a comunidade corrige se precisar.
- Desligar um recurso só esconde. Ao ligar de novo, tudo volta.
- Encontros também pode ser desligado: somem a agenda, os acessos e as opções que dependem dela, e quem
  está chegando não escolhe o primeiro encontro.

## Para depois

Lista de espera, carona, arquivos nos formulários, avisos, pagamento no app, encontros que
se repetem, banco de dados e login.
