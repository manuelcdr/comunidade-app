# Arquitetura

Como o código está organizado e onde cada coisa nova deve entrar. As regras do produto estão em
[regras.md](regras.md); o que vem depois, em [roteiro.md](roteiro.md).

## Camadas

Cada camada só conhece as de baixo. O `bun run lint` recusa um import que desrespeite isso.

| Pasta            | O que guarda                                                                | Pode usar                          |
| ---------------- | --------------------------------------------------------------------------- | ---------------------------------- |
| `src/routes`     | Endereços: título da página e qual tela mostrar                             | `features`, `lib`                  |
| `src/features`   | Telas, uma pasta por assunto                                                | tudo abaixo, menos o estado direto |
| `src/store`      | Estado do app, cópia no navegador e as ações que mudam os dados             | `domain`, `example`, `lib`         |
| `src/symbols`    | Catálogo de ícones e emojis, e as peças que os mostram                      | `domain`, `lib`, `components`      |
| `src/components` | Peças que servem a qualquer assunto (`ui/` é a base do shadcn)              | `domain`, `lib`                    |
| `src/lib`        | Ajudas do navegador e da aparência (imagens, cores, tema)                   | `domain`                           |
| `src/example`    | A comunidade inventada, usada enquanto não há banco                         | `domain`                           |
| `src/domain`     | Tipos e regras. Funções puras, sem tela e sem navegador, com testes ao lado | só `domain`                        |

Fora das camadas: `src/ssr` (página de erro do servidor).

## Assuntos (`src/features`)

- `events`: agenda, cartão (`card/`), formulário (`form/`), lista de presença (`presence/`), modelos.
- `groups`: cartão e perfil do grupo, pessoas (`people/`) e gerenciamento (`manage/`).
- `people`: perfil, cadastro, listas, seletor de pessoas, aniversariantes.
- `community`: página Comunidade, links e configuração do que é de toda a comunidade (`settings/`, um
  arquivo por aba).
- `entry`: Acolhimento: as duas formas de entrar (`ways.ts`), páginas públicas (`public/`), área da
  equipe (`team/`) e configuração (`setup/`).
- `places`: o que é comum às telas dos recursos: nome, ícone, endereço e a moldura de cada uma.
- `shell`: o que fica em volta de todas as páginas.
- `demo`: modo de teste e comparação. Sai quando houver login.
- `design-system`: guia visual, montado com os componentes de verdade.

Um assunto pode usar peças de outro (o cartão do encontro usa o avatar da pessoa), desde que não se
forme um círculo entre arquivos.

## Como os dados andam

1. A tela lê o estado com `useApp()` e pergunta o que a pessoa pode fazer com `useRules()` e as
   funções de `domain/permissions.ts`.
2. Para mudar algo, chama uma ação de `store/actions` (`eventActions`, `presenceActions`,
   `groupActions`…).
3. A ação aplica uma regra de `domain` sobre a versão mais recente e salva tudo de uma vez.

O que está aberto por cima das páginas (perfil, modo de teste) fica em `store/ui-store.ts` e nunca é
guardado.

## Onde colocar

| Quero…                         | Onde                                                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Mudar uma regra                | `domain`, com um teste ao lado, e atualizar `docs/regras.md`                                                           |
| Criar uma permissão            | `domain/access.ts`, `domain/permissions.ts` e o texto em `features/groups/access-texts.ts`                             |
| Guardar um dado novo           | tipo em `domain/types.ts`, exemplo em `example`, ação em `store/actions`                                               |
| Criar uma página               | tela em `features`, a partir de `InnerPage` ou `FormPage`; rota em `routes` e endereço em `pages`, no `vite.config.ts` |
| Criar uma gaveta               | na pasta do assunto, a partir de `ContentSheet` ou, com endereço, `PlaceSheet`                                         |
| Usar uma peça em dois assuntos | sem estado: `components`; se fala de pessoas, grupos ou encontros: na pasta desse assunto                              |
| Ligar e desligar um recurso    | `ModuleKey` em `domain/types.ts` e a chave na configuração do recurso de que ele faz parte                             |

### Um recurso novo com tela própria

O menu, a tela Comunidade e a configuração não precisam mudar: leem tudo destes lugares, e o TypeScript
acusa o que faltar.

1. A chave em `PlaceKey` (`domain/types.ts`) e em `placeKeys` (`domain/places.ts`), com a regra de quem
   vê, se não for para todos.
2. O nome do endereço em `placeNames` (`lib/page-path.ts`).
3. Ícone, nome, para que serve e a linha do cartão (e quantos esperam a equipe, se for o caso) em
   `features/places/places.ts`.
4. A tela, dentro de `PlaceGate` (quem pode abrir) e `PlaceFrame` (página principal no menu, página com
   seta quando aberta pela Comunidade).
5. As duas rotas, `/nome` e `/comunidade/nome`, com os endereços em `pages`, no `vite.config.ts`.
6. Ligado ou não no exemplo (`example/settings.ts`).
7. Se houver o que configurar, uma `FormPage` do próprio recurso, aberta pela engrenagem da tela dele, e o
   endereço dela em `settings`, no `places.ts`: é o atalho que aparece em Recursos. “Configurar a
   comunidade” só tem o que é de todos.

Só um dos dois endereços vale de cada vez, conforme o menu: `rightAddress` leva do outro para ele, e `/`
leva ao primeiro do menu.

Um arquivo que passa de umas 250 linhas ou cuida de duas coisas costuma pedir divisão.

## Página ou gaveta

O resumo de um lugar abre em gaveta: um grupo, “Toda a comunidade”, os aniversariantes da semana, os links úteis, alguém.
O que pede espaço ocupa a tela toda: listas longas, configurações, formulários, Acolhimento. Nunca
uma gaveta em cima de outra; a confirmação (`Confirm`) é a única que pode aparecer por cima.

- `PlaceSheet` é a gaveta com endereço próprio, sobre a Comunidade. Quem as abre é `CommunityArea`, a
  partir do endereço (`sheetOf`, em `lib/page-path.ts`).
- O link de uma gaveta para uma página leva `state: { grewFrom }`: a gaveta cresce até virar a página e, na
  volta, encolhe e continua aberta. Sem isso, a página só desliza para o lado.
- Toda gaveta fecha no X, arrastando para baixo, tocando fora ou com o “voltar” do celular
  (`useCloseOnBack`). Só marque `data-vaul-no-drag` onde arrastar perderia o que foi escrito.
- `InnerPage` traz a seta de voltar, o título e o rodapé fixo; `FormPage`, também o salvar e a pergunta
  antes de perder o que não foi salvo. Ficam em `features/shell`.
- `PageGate` abre a página só para quem pode ver, e volta sozinho se a pessoa deixar de poder.
- Escolher pessoas (`PeoplePicker`) ocupa a própria página, como um passo do formulário.

`FormSheet`, a gaveta alta, fica só para poucas perguntas rápidas: confirmar presença com convidados, mudar
as datas de um pedido.

## Teclado do celular

`lib/typing.ts` avisa os estilos quando o teclado toma a maior parte da tela, e vale para todas as
janelas. Use `typing:hidden` no que não ajuda quem está escrevendo (título, abas) e `SheetFooter aside`
quando os botões não têm a ver com o campo, como em uma busca.

## Quando vier o banco de dados

- `store/actions` é o único lugar que muda dados: cada ação passa a gravar no banco.
- `store/browser-copy.ts`, `store/old-copies.ts`, `example` e `features/demo` deixam de ser usados pelo app.
- Os pedidos de entrada têm dados pessoais e respostas reservadas. O envio é a única escrita sem login:
  o banco deve aceitar o pedido novo e nunca devolver os que existem.
- As permissões hoje são conferidas só nas telas. O banco precisa conferir as mesmas regras de
  `domain/permissions.ts`, porque esconder um botão não protege os dados.

## Conferências

`bun run check` confere tipos, camadas e testes. O GitHub faz o mesmo a cada envio, e só publica a
prévia se tudo passar.
