import { Clock } from "lucide-react";
import { Section, Spec } from "@/features/design-system/Spec";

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
  ["Título da página", "H1", "font-display text-2xl font-semibold", "Comunidade"],
  ["Título de data / seção", "H2", "font-display text-xl font-semibold", "Terça, 29 de setembro"],
  ["Nome da comunidade", "Marca", "font-display text-lg font-semibold", "Comunidade Vila Serena"],
  ["Título do card", "H3", "text-lg font-extrabold", "Oficina de pão caseiro"],
  ["Horário do card", "Hora", "text-base font-extrabold", "19h30"],
  ["Botão", "Ação", "text-base font-bold", "Confirmar presença"],
  ["Texto corrido", "Corpo", "text-sm", "Traga avental e um pote para levar o pão."],
  ["Legenda", "Legenda", "text-xs text-muted-foreground", "Jardim Primavera"],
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
  [
    "Menu principal",
    "BottomNav",
    "De 1 a 3 recursos escolhidos, Comunidade e Perfil; flutua a 16px da base",
  ],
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

/** Why the screens are the way they are. */
export function Principles() {
  return (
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
  );
}

/** Colors, type, distances and corners. */
export function Foundations() {
  return (
    <>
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
    </>
  );
}
