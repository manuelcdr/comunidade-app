# Regras do app

Referência única das regras em vigor. O código correspondente fica em `src/domain`, com testes ao
lado: `groups.ts`, `access.ts` e `permissions.ts` (grupos e acessos), `events.ts` (presença),
`money.ts` (valores) e `registration.ts` (cadastro).

## Fase atual

- Sem banco de dados e sem login. Tudo fica guardado no navegador de cada aparelho.
- “Modo de teste” troca a pessoa que está usando o app (“Ver como”) e recomeça o exemplo.
- Os encontros de exemplo ficam sempre perto de hoje. Os criados no app mantêm a data escolhida.
- Pessoas, telefones e links do exemplo são inventados.

## Grupos

- Existe um só tipo de grupo. Ele pode reunir pessoas, dar acessos, ou as duas coisas.
- **Visibilidade:** público (a comunidade encontra) ou privativo (só participantes e quem administra).
- **Participação:**
  - aberta: a pessoa entra e sai;
  - gerenciada: alguém autorizado inclui, e o participante pode sair;
  - toda a comunidade: automática;
  - participantes de outros grupos: automática.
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
- **Administração geral** são os administradores de “Toda a comunidade”. Têm todos os acessos, e
  sempre precisa haver pelo menos uma pessoa.
- O escudo e a lista de acessos só aparecem para quem gerencia grupos e acessos.

| Acesso                     | O que permite                                                             |
| -------------------------- | ------------------------------------------------------------------------- |
| Ver todos os encontros     | Acompanhar encontros de qualquer grupo, sem poder confirmar               |
| Criar e editar encontros   | Para qualquer grupo ou para todos (inclui ver todos)                      |
| Fazer chamada              | Marcar, incluir e retirar pessoas em qualquer encontro (inclui ver todos) |
| Marcar pagamentos          | Em qualquer encontro com valor (inclui ver todos)                         |
| Gerenciar modelos          | Criar e editar os modelos de encontro                                     |
| Ver novatos                | Ver o nome dos novatos que confirmaram                                    |
| Cadastrar pessoas          | Ver a lista completa, cadastrar, corrigir e desativar                     |
| Configurar a comunidade    | Nome, cores, recursos, padrões e links                                    |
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
- Depois do início, só quem administra o encontro ou tem o acesso de chamada muda a lista.
- Incluir ou retirar alguém fica registrado, com o nome de quem mudou. Marcar “Veio” no próprio
  dia não gera registro; mudar depois do dia, sim.
- Convidados ocupam vaga, contam no total e mostram quem os convidou.
- Novatos entram no total. Para quem não tem acesso, aparece “e mais 2 novatos”, sem nomes. Quem
  faz a chamada vê os nomes, porque precisa deles.

## Valores

- Um encontro é gratuito, de contribuição voluntária ou tem um ou mais valores com nome.
- Um valor com “convidado” ou “visitante” no nome é sugerido para convidados e não aparece como
  opção para o próprio participante.
- O app só marca quem pagou. Não recebe dinheiro.

## Padrões (chamada, pagamento, convidados, quem vê os confirmados)

- Comunidade preenche o grupo novo, que preenche o encontro novo. Em cada nível dá para mudar.
- Mudar um padrão nunca altera o que já existe.
- Com vários grupos, vale o primeiro. As escolhas de um modelo valem mais que o padrão do grupo.

## Pessoas

- Um cadastro por WhatsApp.
- A pessoa escolhe se mostra o aniversário (só dia e mês) e o botão do WhatsApp.
- O botão sempre aparece para quem procura um responsável ou organizador.
- Quem cadastra pessoas não altera o cadastro de quem tem mais acessos.
- Desativar tira a pessoa dos grupos e dos encontros que ainda não aconteceram. O histórico fica.
  Ao voltar, os grupos precisam ser escolhidos de novo.

## Comunidade

- Cada comunidade escolhe nome, símbolo, cor, a palavra usada para “encontro” e os recursos ligados.
- Desligar um recurso só esconde. Ao ligar de novo, tudo volta.

## Para depois

Lista de espera, carona, acolhida de novatos e entrevistas, avisos, pagamento no app, encontros que
se repetem, banco de dados e login.
