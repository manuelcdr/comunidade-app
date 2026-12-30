import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  MessageCircle,
  Pencil,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminMenu } from "@/components/AdminMenu";
import { EventCard, type EventChange } from "@/components/EventCard";
import { EventFormSheet } from "@/components/EventFormSheet";
import { ControlsFields } from "@/components/ControlsFields";
import { PersonAvatar } from "@/components/PersonAvatar";
import { FilterChips } from "@/components/PeopleSheet";
import { OptionCard, SwitchRow } from "@/components/sheet-parts";
import { COMMUNITY, defaultControls, type GroupId } from "@/data/community";
import { appStore, useApp } from "@/lib/app-store";
import { ui } from "@/lib/ui-store";
import { GroupCard } from "@/components/GroupCard";
import { GroupSheet } from "@/components/GroupSheet";
import { AppHeader } from "@/components/AppHeader";
import luciaPhoto from "@/assets/participant-lucia.jpg";

export const Route = createFileRoute("/design-system")({
  head: () => ({
    meta: [
      { title: "Design System · Comunidade Vila Serena" },
      {
        name: "description",
        content:
          "Catálogo visual de cores, tipografia, espaçamentos e componentes do app de encontros.",
      },
      { property: "og:title", content: "Design System · Comunidade Vila Serena" },
      {
        property: "og:description",
        content: "Identidade visual e componentes nomeados do app de encontros comunitários.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DesignSystemPage,
});

const principles = [
  [
    "Acolhedor e legível para todas as idades",
    "Textos grandes, contraste confortável, alvos de toque de no mínimo 44px e linguagem simples.",
  ],
  [
    "O membro em primeiro lugar",
    "A tela mostra primeiro o que o participante precisa fazer. Ferramentas de gestão ficam discretas.",
  ],
  [
    "Uma ação, um lugar",
    "Situações parecidas usam o mesmo recurso: confirmar/cancelar presença e participar/sair do grupo seguem o mesmo padrão.",
  ],
  [
    "Sem surpresas no layout",
    "Expandir, confirmar ou abrir menus nunca faz a tela pular nem perder a posição.",
  ],
  [
    "Conversa acontece no WhatsApp",
    "O botão verde do WhatsApp é sempre a última ação de uma gaveta de pessoa ou grupo.",
  ],
  [
    "Privacidade por padrão",
    "Nomes e quantidades de confirmados só aparecem para quem tem autorização.",
  ],
] as const;

const sections = [
  ["principios", "Princípios"],
  ["admin", "Ações administrativas"],
  ["cores", "Cores"],
  ["tipografia", "Tipografia"],
  ["espacamentos", "Espaçamentos"],
  ["cantos", "Cantos"],
  ["botoes", "Botões e estados"],
  ["movimento", "Movimento"],
  ["pessoas", "Pessoas"],
  ["formularios", "Formulários"],
  ["escolhas", "Escolhas"],
  ["cards", "Cards"],
  ["grupos", "Grupos"],
  ["gavetas", "Gavetas"],
] as const;

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-border/70 pt-8">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      {intro && <p className="mt-1 text-sm text-muted-foreground">{intro}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function AccordionDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="tap-target flex h-11 w-full items-center justify-between rounded-xl px-1 text-sm font-bold text-foreground"
      >
        <span className="flex items-center gap-2">
          <Users className="h-5 w-5 text-muted-foreground" /> Confirmados · 5
        </span>
        <ChevronDown
          className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 px-1 pb-1 text-sm text-muted-foreground duration-200">
          O conteúdo surge deslizando suavemente e empurra o restante para baixo, sem sobrepor.
        </div>
      )}
    </div>
  );
}

function InlineConfirmDemo() {
  const [asking, setAsking] = useState(false);
  const [confirmed, setConfirmed] = useState(true);
  if (!confirmed) {
    return (
      <Button
        onClick={() => setConfirmed(true)}
        className="tap-target h-11 w-full rounded-xl text-base font-bold"
      >
        Confirmar presença
      </Button>
    );
  }
  return (
    <div className="space-y-1">
      <div className="flex h-11 items-center justify-center gap-2 rounded-xl bg-accent/15 text-sm font-bold text-accent">
        <CheckCircle2 className="h-5 w-5" /> Presença confirmada
      </div>
      {!asking ? (
        <Button
          variant="ghost"
          onClick={() => setAsking(true)}
          className="tap-target h-10 w-full rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          Cancelar minha presença
        </Button>
      ) : (
        <div className="animate-in fade-in slide-in-from-top-1 mt-1 pt-1 duration-200">
          <p className="text-center text-sm font-semibold text-foreground">
            Quer mesmo cancelar sua presença?
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <Button
              variant="ghost"
              onClick={() => setAsking(false)}
              className="tap-target h-11 rounded-xl bg-secondary px-3 text-sm font-bold text-secondary-foreground hover:bg-secondary/80 active:scale-[0.98]"
            >
              Manter presença
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setAsking(false);
                setConfirmed(false);
              }}
              className="tap-target h-11 rounded-xl bg-destructive/12 px-3 text-sm font-bold text-destructive active:scale-[0.98]"
            >
              Sim, cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Ficha técnica: nome oficial + identificador + uso + regra. */
function Spec({
  name,
  code,
  use,
  rule,
  children,
}: {
  name: string;
  code: string;
  use: string;
  rule?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-base font-extrabold">{name}</h3>
        <code className="rounded-md bg-secondary px-1.5 py-0.5 text-xs font-bold text-secondary-foreground">
          {code}
        </code>
      </div>
      {children && <div className="mt-4">{children}</div>}
      <p className="mt-3 text-sm text-muted-foreground">
        <span className="font-bold text-foreground/80">Uso: </span>
        {use}
      </p>
      {rule && (
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="font-bold text-foreground/80">Regra: </span>
          {rule}
        </p>
      )}
    </div>
  );
}

const colors = [
  ["Creme de fundo", "background", "bg-background", "Fundo de todas as telas"],
  ["Superfície do card", "card", "bg-card", "Cards, gavetas e campos"],
  ["Texto principal", "foreground", "bg-foreground", "Títulos e textos"],
  ["Texto suave", "muted-foreground", "bg-muted-foreground", "Descrições e apoio"],
  ["Terracota", "primary", "bg-primary", "Ação principal, seleção, foco"],
  ["Areia", "secondary", "bg-secondary", "Ações secundárias, avatares sem foto"],
  ["Sage", "accent", "bg-accent", "Presença confirmada, WhatsApp"],
  ["Vermelho suave", "destructive", "bg-destructive", "Cancelamentos"],
  ["Borda", "border", "bg-border", "Divisórias e contornos"],
] as const;

const groupColors = [
  ["Jovens", "grp-jovens", "bg-grp-jovens"],
  ["Coral", "grp-coral", "bg-grp-coral"],
  ["Acolhimento", "grp-acolhimento", "bg-grp-acolhimento"],
  ["Oração", "grp-oracao", "bg-grp-oracao"],
  ["Convivência", "grp-convivencia", "bg-grp-convivencia"],
] as const;

const typeScale = [
  ["Título da página", "H1", "font-display text-2xl font-semibold", "Próximos encontros"],
  ["Título de data / seção", "H2", "font-display text-xl font-semibold", "Terça, 29 de setembro"],
  ["Nome da comunidade", "Marca", "font-display text-lg font-semibold", "Comunidade Vila Serena"],
  ["Título do card", "H3", "text-lg font-extrabold", "Oficina de pão caseiro"],
  ["Horário do card", "Hora", "text-base font-extrabold", "19h30"],
  ["Botão", "Ação", "text-base font-bold", "Confirmar presença"],
  ["Texto corrido", "Corpo", "text-sm", "Traga avental e um pote para levar o pão."],
  ["Legenda", "Legenda", "text-xs text-muted-foreground", "Jardim Primavera · Olá, Mariana"],
] as const;

const spacing = [
  ["Espaçamento XS", "space-1 · 4px", 4, "Entre ícone e texto pequeno"],
  ["Espaçamento S", "space-2 · 8px", 8, "Entre título e descrição; dentro de chips"],
  ["Espaçamento M", "space-3 · 12px", 12, "Respiro do cabeçalho (vertical); entre ícone e nome"],
  ["Espaçamento L", "space-4 · 16px", 16, "Entre cards; margem lateral da tela; topo do conteúdo"],
  ["Espaçamento XL", "space-5 · 20px", 20, "Recuo interno lateral dos cards"],
  ["Espaçamento 2XL", "space-6 · 24px", 24, "Entre dias da timeline"],
  [
    "Respiro inferior",
    "pb-36 · 144px",
    144,
    "Folga final para o menu flutuante não cobrir o último card",
  ],
] as const;

const layoutRules = [
  ["Cabeçalho do app", "AppHeader", "px-4 py-3 (16 × 12px), fixo no topo, fundo creme translúcido"],
  ["Largura do conteúdo", "max-w-xl", "Máx. 576px, centralizado; margem lateral 16px"],
  ["Título → descrição", "mt-1", "4px"],
  ["Descrição → primeira data", "mt-4", "16px"],
  ["Data → primeiro card", "mt-1.5 + py-2", "≈ 14px"],
  ["Entre cards do mesmo dia", "space-y-4", "16px"],
  ["Entre dias", "mt-6", "24px"],
  ["Recuo interno do card", "px-5 pt-4", "20px laterais, 16px topo"],
] as const;

const radii = [
  ["Canto XS", "rounded-md · 6px", "rounded-md", "Etiquetas de código, checkbox"],
  ["Canto M", "rounded-xl · 12px", "rounded-xl", "Botões, faixas de estado, campos"],
  ["Canto L", "rounded-2xl · 16px", "rounded-2xl", "Cards de encontro, foto do perfil, logo"],
  ["Canto XL", "rounded-t-3xl · 24px", "rounded-3xl", "Topo das gavetas"],
  ["Canto redondo", "rounded-full", "rounded-full", "Avatares, chips, menu inferior"],
] as const;

function DesignSystemPage() {
  const { events, groups, people, ready, settings } = useApp();
  const [controls, setControls] = useState({ ...defaultControls, guests: true });
  const [option, setOption] = useState<"a" | "b">("a");
  const [several, setSeveral] = useState(true);
  const [filter, setFilter] = useState<"all" | "powered">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [group, setGroup] = useState<GroupId | null>(null);
  const [checked, setChecked] = useState(true);
  const [unchecked, setUnchecked] = useState(false);
  const lucia = people.find((p) => p.photo) ?? people[0]!;
  const noPhoto = people.find((p) => !p.photo) ?? people[0]!;
  const samples = ready
    ? [events.find((e) => e.cover), events.find((e) => !e.cover && e.capacity)].filter(
        (e) => e !== undefined,
      )
    : [];
  const changeSample = (id: string) => (change: EventChange) => appStore.changeEvent(id, change);
  const powered = Object.values(groups).find((g) => g.accesses.length > 0);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-3">
          <Button asChild variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full">
            <Link to="/" aria-label="Voltar para Encontros">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold leading-tight">Design System</p>
            <p className="text-xs text-muted-foreground">Identidade e componentes do app</p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl space-y-10 px-4 pb-24 pt-4">
        <div>
          <h1 className="font-display text-2xl font-semibold leading-tight">Guia visual</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Use os nomes em negrito para pedir ajustes ou novas telas. Ex.: “use o Espaçamento L
            entre os blocos” ou “card com Canto L”.
          </p>
          <nav aria-label="Seções" className="mt-4 flex flex-wrap gap-2">
            {sections.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="tap-target inline-flex items-center rounded-full bg-secondary px-4 text-sm font-bold text-secondary-foreground hover:bg-secondary/80"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <Section
          id="principios"
          title="Princípios de design"
          intro="Decisões que orientam toda nova tela. Este guia não é só um catálogo: explica por que fazemos assim."
        >
          {principles.map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-border/80 bg-card p-4">
              <h3 className="text-base font-extrabold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </Section>

        <Section
          id="admin"
          title="Ações administrativas"
          intro="Quem administra encontra suas ferramentas sempre no mesmo lugar, sem atrapalhar quem só participa."
        >
          <Spec
            name="Engrenagem administrativa"
            code="AdminMenu"
            use="Canto superior direito de cards de encontro, perfil de grupo e perfil de pessoa."
            rule="Só aparece para quem tem permissão. Botão discreto (ghost, 44×44px, ícone 20px, cor suave), nunca desloca nem empurra outros elementos. Ver a engrenagem significa: aqui há algo para administrar."
          >
            <div className="relative rounded-2xl border border-border/80 bg-background p-4 pr-14">
              <div className="absolute right-2 top-2">
                <AdminMenu
                  label="Exemplo de gestão"
                  items={[
                    { label: "Editar encontro", icon: Pencil, onSelect: () => {} },
                    { label: "Copiar encontro", icon: Copy, onSelect: () => {} },
                    { label: "Presença", icon: Users, onSelect: () => {} },
                  ]}
                />
              </div>
              <p className="font-display text-lg font-semibold">Ensaio do coral</p>
              <p className="text-sm text-muted-foreground">Toque na engrenagem para ver o menu.</p>
            </div>
          </Spec>
          <Spec
            name="Menu contextual"
            code="AdminMenu · itens"
            use="Lista curta de ações que abre sobreposta, próxima da engrenagem."
            rule="Não desloca a tela. Fecha ao escolher, tocar fora ou Esc. Um menu aberto por vez. Itens com ícone 16px, texto 14px, altura mínima 44px. Ação sem volta fica por último, em vermelho. Opções sem permissão ficam ocultas; sem nenhuma opção, a engrenagem some."
          />
          <Spec
            name="Separação entre participar e administrar"
            code="regra"
            use="Ações de membro (confirmar presença, participar, WhatsApp) ficam visíveis no corpo; gestão fica só na engrenagem."
            rule="Ser responsável ou organizador de um encontro não dá permissão de editar."
          />
          <Spec
            name="Escudo de acessos"
            code="GroupIcon · shield"
            use="Marca os grupos que dão acessos aos participantes, com a frase “Dá acesso a…” no card."
            rule="Só quem administra grupos e acessos vê o escudo e a frase. Para as outras pessoas, o grupo é igual a qualquer outro."
          >
            {powered && (
              <GroupCard group={powered} seeAccesses onOpen={() => setGroup(powered.id)} />
            )}
          </Spec>
        </Section>

        <Section
          id="cores"
          title="Cores"
          intro="Paleta quente e acolhedora. Cada cor tem uma função — não usar cores fora desta lista."
        >
          <div className="grid grid-cols-2 gap-3">
            {colors.map(([name, token, cls, use]) => (
              <div
                key={token}
                className="overflow-hidden rounded-2xl border border-border/80 bg-card"
              >
                <div className={`h-16 ${cls} border-b border-border/60`} />
                <div className="p-3">
                  <p className="text-sm font-extrabold">{name}</p>
                  <code className="text-xs text-muted-foreground">{token}</code>
                  <p className="mt-1 text-xs text-muted-foreground">{use}</p>
                </div>
              </div>
            ))}
          </div>
          <Spec
            name="Cores dos grupos"
            code="grp-*"
            use="Ícone e nome do grupo no card."
            rule="Nunca usar só a cor: sempre ícone + nome."
          >
            <div className="flex flex-wrap gap-3">
              {groupColors.map(([name, token, cls]) => (
                <div key={token} className="flex items-center gap-2">
                  <span className={`h-6 w-6 rounded-full ${cls}`} />
                  <span className="text-sm font-bold">{name}</span>
                </div>
              ))}
            </div>
          </Spec>
        </Section>

        <Section
          id="tipografia"
          title="Tipografia"
          intro="Fraunces para títulos (calor humano). Nunito Sans para leitura (clareza para todas as idades)."
        >
          <div className="divide-y divide-border/70 rounded-2xl border border-border/80 bg-card">
            {typeScale.map(([name, code, cls, sample]) => (
              <div key={code} className="p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    {name}
                  </span>
                  <code className="text-xs font-bold text-primary">{code}</code>
                </div>
                <p className={`mt-1 ${cls}`}>{sample}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="espacamentos"
          title="Espaçamentos"
          intro="Régua única de distâncias. Prefira sempre estes valores."
        >
          <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-4">
            {spacing.map(([name, code, px, use]) => (
              <div key={name}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-extrabold">{name}</span>
                  <code className="text-xs text-muted-foreground">{code}</code>
                </div>
                <div
                  className="mt-1 h-3 rounded-sm bg-primary/70"
                  style={{ width: `${Math.min(px, 144) * 1.6}px`, maxWidth: "100%" }}
                />
                <p className="mt-1 text-xs text-muted-foreground">{use}</p>
              </div>
            ))}
          </div>
          <Spec
            name="Medidas da tela"
            code="Layout"
            use="Distâncias oficiais da timeline, referência para as próximas telas."
          >
            <dl className="divide-y divide-border/70 text-sm">
              {layoutRules.map(([name, code, value]) => (
                <div key={name} className="flex flex-wrap justify-between gap-x-3 py-2">
                  <dt className="font-bold">
                    {name}{" "}
                    <code className="ml-1 text-xs font-normal text-muted-foreground">{code}</code>
                  </dt>
                  <dd className="text-muted-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </Spec>
          <Spec
            name="Área de toque"
            code="tap-target · 44px"
            use="Todo botão, linha clicável ou ícone tocável."
            rule="Mínimo de 44 × 44px, mesmo quando o ícone é menor."
          >
            <div className="flex items-center gap-4">
              <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-dashed border-primary/60">
                <Clock className="h-5 w-5" />
              </span>
              <span className="text-sm text-muted-foreground">
                Ícone de 20px dentro de área de 44px
              </span>
            </div>
          </Spec>
        </Section>

        <Section
          id="cantos"
          title="Cantos arredondados"
          intro="Quanto maior a superfície, mais arredondado o canto."
        >
          <div className="grid grid-cols-2 gap-3">
            {radii.map(([name, code, cls, use]) => (
              <div key={name} className="rounded-2xl border border-border/80 bg-card p-3">
                <div className={`h-16 w-full border-2 border-primary/70 bg-primary/10 ${cls}`} />
                <p className="mt-2 text-sm font-extrabold">{name}</p>
                <code className="text-xs text-muted-foreground">{code}</code>
                <p className="mt-1 text-xs text-muted-foreground">{use}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="botoes"
          title="Botões e estados"
          intro="Botões e faixas de estado têm a mesma largura e altura (44px) na área de ação do card."
        >
          <Spec
            name="Botão primário"
            code="PrimaryButton"
            use="A ação principal da tela ou do card."
            rule="Apenas um por bloco."
          >
            <div className="space-y-2">
              <Button className="tap-target h-11 w-full rounded-xl text-base font-bold">
                Confirmar presença
              </Button>
              <Button disabled className="tap-target h-11 w-full rounded-xl text-base font-bold">
                Desabilitado
              </Button>
            </div>
          </Spec>
          <Spec
            name="Botão secundário"
            code="SecondaryButton"
            use="Ações de apoio, como “Criar encontro” e “Cancelar”."
          >
            <Button
              variant="ghost"
              className="h-11 rounded-xl bg-secondary px-4 font-bold text-secondary-foreground hover:bg-secondary/80"
            >
              Criar encontro
            </Button>
          </Spec>
          <Spec
            name="Botão de texto"
            code="TextButton"
            use="Ações discretas e reversíveis."
            rule="Sem fundo; cor suave que escurece ao tocar."
          >
            <Button
              variant="ghost"
              className="tap-target h-10 w-full rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground"
            >
              Cancelar minha presença
            </Button>
          </Spec>
          <Spec
            name="Botão WhatsApp"
            code="WhatsAppButton"
            use="Única forma de contato com uma pessoa, dentro do perfil."
          >
            <Button className="tap-target h-12 w-full gap-2 rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90">
              <MessageCircle className="h-5 w-5" /> Conversar no WhatsApp
            </Button>
          </Spec>
          <Spec
            name="Faixas de estado"
            code="StatusBanner"
            use="Substituem o botão quando não há ação disponível."
            rule="Confirmado vence lotado/encerrado; cancelado vence tudo."
          >
            <div className="space-y-2">
              <div className="flex h-11 items-center justify-center gap-2 rounded-xl bg-accent/15 text-sm font-bold text-accent">
                <CheckCircle2 className="h-5 w-5" /> Presença confirmada
              </div>
              <div className="flex h-11 items-center justify-center gap-2 rounded-xl bg-secondary text-sm font-bold text-muted-foreground">
                <Users className="h-5 w-5" /> Encontro lotado
              </div>
              <div className="flex h-11 items-center justify-center gap-2 rounded-xl bg-secondary text-sm font-bold text-muted-foreground">
                <Clock className="h-5 w-5" /> Confirmações encerradas
              </div>
              <div className="flex h-11 items-center justify-center gap-2 rounded-xl bg-destructive/12 text-sm font-bold text-destructive">
                <XCircle className="h-5 w-5" /> Encontro cancelado
              </div>
            </div>
          </Spec>
        </Section>

        <Section
          id="movimento"
          title="Movimento e microinterações"
          intro="Animações curtas e suaves. Reutilize sempre estes padrões em situações parecidas."
        >
          <Spec
            name="Acordeom suave"
            code="AcordeomSuave"
            use="Abrir e fechar seções (Confirmados, Orientações, Contatos, Criar encontro)."
            rule="Seta gira 180°; conteúdo desliza em ~200ms; abrir uma seção não fecha as outras nem muda a posição da tela."
          >
            <AccordionDemo />
          </Spec>
          <Spec
            name="Confirmação inline"
            code="ConfirmacaoInline"
            use="Pedir confirmação de uma ação destrutiva no próprio card, como cancelar presença."
            rule="Sem caixa nem borda: surge abaixo com fade + leve deslize (200ms). Opção segura à esquerda (areia), destrutiva à direita (vermelho suave)."
          >
            <InlineConfirmDemo />
          </Spec>
        </Section>

        <Section id="pessoas" title="Pessoas">
          <Spec
            name="Avatar de lista"
            code="PersonAvatar"
            use="Listas, chips e cabeçalho. Toque abre o perfil."
            rule="Redondo, 40px; sem foto mostra iniciais em fundo areia."
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => ui.openPerson({ personId: lucia.personId })}
                aria-label="Abrir perfil de Lúcia"
              >
                <img src={luciaPhoto} alt="" className="h-10 w-10 rounded-full object-cover" />
              </button>
              <button
                onClick={() => ui.openPerson({ personId: noPhoto.personId })}
                aria-label="Abrir perfil de Rafael"
                className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-sm font-extrabold text-secondary-foreground"
              >
                RM
              </button>
            </div>
          </Spec>
          <Spec
            name="Foto do perfil"
            code="ProfilePhoto"
            use="Dentro da gaveta de perfil, para reconhecer a pessoa."
            rule="Quadrada, Canto L, ~160px, sem distorção."
          >
            <div className="flex gap-3">
              <img src={luciaPhoto} alt="" className="h-28 w-28 rounded-2xl object-cover" />
              <div className="grid h-28 w-28 place-items-center rounded-2xl bg-secondary font-display text-3xl font-semibold text-secondary-foreground">
                RM
              </div>
            </div>
          </Spec>
          <Spec
            name="Chip de organizador"
            code="OrganizerChip"
            use="Organizadores selecionados no formulário."
            rule="Compacto, quebra em linhas; “×” com área de toque confortável."
          >
            <div className="flex flex-wrap gap-2">
              {[lucia, noPhoto].map((p) => (
                <span
                  key={p.initials}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card py-1 pl-1 pr-1 text-sm font-bold"
                >
                  {p.photo ? (
                    <img src={luciaPhoto} alt="" className="h-6 w-6 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-[10px] font-extrabold">
                      {p.initials}
                    </span>
                  )}
                  {p.name.split(" ")[0]}
                  <button
                    aria-label={`Remover ${p.name}`}
                    className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </span>
              ))}
            </div>
          </Spec>
        </Section>

        <Section id="formularios" title="Formulários">
          <Spec
            name="Checkbox terracota"
            code="TerracottaCheckbox"
            use="Seleção de pessoas e opções múltiplas."
            rule="Desmarcado: fundo branco, borda terracota. Marcado: terracota com check branco."
          >
            <div className="flex gap-6">
              {[
                [unchecked, setUnchecked, "Desmarcado"],
                [checked, setChecked, "Marcado"],
              ].map(([value, set, label]) => (
                <button
                  key={label as string}
                  onClick={() => (set as (v: boolean) => void)(!(value as boolean))}
                  className="tap-target flex items-center gap-2 text-sm font-bold"
                  aria-pressed={value as boolean}
                >
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-md border-2 ${value ? "border-primary bg-primary text-primary-foreground" : "border-selection-border bg-selection-surface"}`}
                  >
                    {value && <Check className="h-4 w-4" strokeWidth={3} />}
                  </span>
                  {label as string}
                </button>
              ))}
            </div>
          </Spec>
          <Spec
            name="Campo de texto"
            code="TextField"
            use="Todos os campos do formulário."
            rule="Rótulo sempre visível acima; altura 44px; foco terracota."
          >
            <label className="block text-sm font-bold">
              Título
              <input
                defaultValue="Oficina de pão caseiro"
                className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3 text-base font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          </Spec>
        </Section>

        <Section
          id="escolhas"
          title="Escolhas"
          intro="Um padrão para cada tipo de escolha, igual em todos os formulários."
        >
          <Spec
            name="Cartão de opção"
            code="OptionCard"
            use="Escolher entre alternativas que precisam de explicação."
            rule="Círculo para uma só escolha, quadrado para várias. Título curto e uma frase de ajuda."
          >
            <div className="space-y-2" role="radiogroup" aria-label="Exemplo de escolha única">
              <OptionCard
                on={option === "a"}
                title="Aberta"
                help="Qualquer pessoa pode entrar ou sair."
                onSelect={() => setOption("a")}
              />
              <OptionCard
                on={option === "b"}
                title="Gerenciada"
                help="Quem administra escolhe os participantes."
                onSelect={() => setOption("b")}
              />
            </div>
            <div className="mt-3">
              <OptionCard
                multiple
                on={several}
                title="Ver todos os encontros"
                help="Exemplo de escolha múltipla."
                onSelect={() => setSeveral(!several)}
              />
            </div>
          </Spec>
          <Spec
            name="Ligar e desligar"
            code="SwitchRow"
            use="Recursos com só dois estados."
            rule="A linha inteira é tocável. O valor vem preenchido pelo nível acima e pode ser mudado."
          >
            <SwitchRow
              title="Convidados"
              help="Quem confirma pode levar alguém de fora."
              checked={controls.guests}
              onChange={(guests) => setControls({ ...controls, guests })}
            />
          </Spec>
          <Spec
            name="Controles do encontro"
            code="ControlsFields"
            use="O mesmo bloco na comunidade, no grupo e no encontro."
            rule="Comunidade preenche o grupo novo, que preenche o encontro novo. Mudar um padrão nunca altera o que já existe."
          >
            <ControlsFields value={controls} modules={settings.modules} onChange={setControls} />
          </Spec>
          <Spec
            name="Filtros"
            code="FilterChips"
            use="Reduzir uma lista por uma única característica."
            rule="Some quando não há o que filtrar."
          >
            <FilterChips
              label="Exemplo de filtros"
              options={[
                ["all", "Todos"],
                ["powered", "Com acessos"],
              ]}
              value={filter}
              onChange={setFilter}
            />
          </Spec>
          <Spec
            name="Avatar"
            code="PersonAvatar"
            use="Foto da pessoa ou suas iniciais."
            rule="O nome fica sempre ao lado: a foto sozinha não identifica ninguém."
          >
            <div className="flex items-center gap-3">
              <PersonAvatar person={lucia} />
              <PersonAvatar person={noPhoto} />
            </div>
          </Spec>
        </Section>

        <Section
          id="cards"
          title="Cards"
          intro="Componentes reais da timeline, com dados fictícios."
        >
          <Spec
            name="Card de encontro com capa"
            code="EventCard · cover"
            use="Encontros com imagem: capa na largura total, altura pela proporção da imagem."
          />
          {samples[0] && <EventCard event={samples[0]} onChange={changeSample(samples[0].id)} />}
          <Spec
            name="Card de encontro compacto"
            code="EventCard"
            use="Encontros sem capa não reservam espaço para imagem."
          />
          {samples[1] && <EventCard event={samples[1]} onChange={changeSample(samples[1].id)} />}
          <Spec
            name="Cancelar presença"
            code="ConfirmedButton"
            use="Tocar em “Presença confirmada” abre a pergunta no próprio card: manter ou cancelar."
            rule="Nada é cancelado no primeiro toque, e depois ainda dá para desfazer. O jeito de segurar o botão ficou só na comparação."
          >
            <Button
              asChild
              variant="ghost"
              className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
            >
              <Link to="/comparar">Abrir comparação</Link>
            </Button>
          </Spec>
        </Section>

        <Section
          id="grupos"
          title="Comunidade e grupos"
          intro="Componentes reais, compartilhados com a tela Comunidade."
        >
          <Spec
            name="Cabeçalho da comunidade"
            code="AppHeader"
            use="O mesmo cabeçalho em Encontros e Comunidade."
            rule="Preserva identidade, saudação e acesso pelo avatar."
          />
          <AppHeader />
          <Spec
            name="Card de grupo"
            code="GroupCard"
            use="Item da lista: ícone na cor do grupo, nome e “Você participa”."
            rule="Sem descrição nem ações; toda a área abre o perfil do grupo."
          />
          {groups["coral"] && (
            <GroupCard group={groups["coral"]} participates onOpen={(g) => setGroup(g.id)} />
          )}
          {groups["jovens"] && (
            <GroupCard group={groups["jovens"]} onOpen={(g) => setGroup(g.id)} />
          )}
          <Spec
            name="Toda a comunidade"
            code="GroupCard · comunidade"
            use="Apresentação geral, separada da busca por grupos."
            rule="Não oferece entrada ou saída."
          />
          <GroupCard group={groups[COMMUNITY]!} onOpen={(g) => setGroup(g.id)} />
          <Spec
            name="Apresentação do grupo"
            code="GroupSheet"
            use="Perfil do grupo com Pessoas e Gerenciar grupo na mesma gaveta. Toque nos cards acima."
            rule="Voltar retorna ao perfil; cada formulário salva sozinho e pede confirmação antes de descartar."
          />
        </Section>

        <Section
          id="gavetas"
          title="Gavetas"
          intro="Painéis que sobem da base da tela, sempre com fundo escurecido."
        >
          <Spec
            name="Gaveta curta"
            code="BottomSheetShort"
            use="Perfil de pessoa e conteúdos breves."
            rule="Altura automática pelo conteúdo."
          >
            <Button
              variant="ghost"
              onClick={() => ui.openPerson({ personId: lucia.personId })}
              className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
            >
              Abrir exemplo
            </Button>
          </Spec>
          <Spec
            name="Gaveta longa"
            code="BottomSheetTall"
            use="Formulários (criar/editar encontro)."
            rule="Estágio único de 94% da tela; rolagem interna; Cancelar e Salvar fixos na base."
          >
            <Button
              variant="ghost"
              onClick={() => setFormOpen(true)}
              className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
            >
              Abrir exemplo
            </Button>
          </Spec>
        </Section>
      </main>

      <GroupSheet groupId={group} onClose={() => setGroup(null)} onOpenGroup={setGroup} />
      {formOpen && <EventFormSheet onClose={() => setFormOpen(false)} onSave={() => {}} />}
    </div>
  );
}
