import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, Crop, ImagePlus, Lock, Plus, Trash2 } from "lucide-react";
import { COMMUNITY, mainGroup, type CommunityEvent, type GroupId } from "@/data/community";
import { ControlsFields } from "@/components/ControlsFields";
import { ImageCropDialog } from "@/components/ImageCropDialog";
import { OpenClosedToggle } from "@/components/OpenClosedToggle";
import { OrganizerPicker, OrganizerSelector } from "@/components/OrganizerSelector";
import {
  Confirm,
  keyboardStyle,
  SheetFooter,
  Tabs,
  useKeyboardInset,
} from "@/components/sheet-parts";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { SymbolPicker } from "@/components/SymbolPicker";
import { newTier, readTiers, TierEditor, toDraft, type TierDraft } from "@/components/TierEditor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { permissionsFor, useApp, useRules, useWords } from "@/lib/app-store";
import { eventCoverSource } from "@/lib/event-cover";
import { audienceOptions, headcount } from "@/lib/event-rules";
import { blankEvent, eventFromTemplate, type EventTemplate } from "@/lib/event-templates";
import { colorLabels, colorSolid } from "@/lib/group-presentation";
import type { ColorKey } from "@/lib/group-rules";
import { shrinkImage } from "@/lib/image";
import { tiersOf } from "@/lib/money";
import { contactsOf, digits } from "@/lib/people";
import { fromSpParts, spParts } from "@/lib/sp-date";
import { symbolLabel } from "@/lib/symbols";
import { cn } from "@/lib/utils";

/** Shared form for events and templates, with a private draft and one atomic save. */
export function EventFormSheet({
  event,
  initial,
  blank,
  mode = "event",
  templates = [],
  onSave,
  onClose,
}: {
  /** Existing event or template being edited. */
  event?: CommunityEvent | undefined;
  /** New one that already has content (copy or template). */
  initial?: CommunityEvent | undefined;
  /** New one from scratch, prefilled with the settings of its group. */
  blank?: CommunityEvent | undefined;
  mode?: "event" | "template";
  templates?: EventTemplate[];
  onSave: (event: CommunityEvent) => void;
  onClose: () => void;
}) {
  const isTemplate = mode === "template";
  const { groups, people, now, settings } = useApp();
  const ctx = useRules();
  const w = useWords();
  const [original] = useState(() => event ?? initial ?? blank ?? blankEvent(now));
  const [step, setStep] = useState<"start" | "form">(() =>
    !isTemplate && !event && !initial && templates.length > 0 ? "start" : "form",
  );
  const [tab, setTab] = useState<"encontro" | "participacao" | "orientacoes">("encontro");
  const [symbolOpen, setSymbolOpen] = useState(false);

  const [draft, setDraft] = useState<CommunityEvent>(() => structuredClone(original));
  const [guidance, setGuidance] = useState(() => original.guidance.join("\n"));
  const [tiers, setTiers] = useState<TierDraft[]>(() => tiersOf(original).map(toDraft));
  const [baseline, setBaseline] = useState({ draft: original, guidance, tiers });
  const [discardOpen, setDiscardOpen] = useState(false);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [coverPreviewOpen, setCoverPreviewOpen] = useState(false);
  /** Suggestions follow the chosen group until the person changes them. */
  const [followsGroup, setFollowsGroup] = useState({
    controls: Boolean(blank),
    contacts: Boolean(blank),
  });
  const [chosenTemplate, setChosenTemplate] = useState<EventTemplate | null>(null);
  const [picking, setPicking] = useState(false);
  const keyboardInset = useKeyboardInset();
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<string | null>(null);
  const dirty = JSON.stringify({ draft, guidance, tiers }) !== JSON.stringify(baseline);

  const patch = (changes: Partial<CommunityEvent>) =>
    setDraft((current) => ({ ...current, ...changes }));

  const allowed = useMemo(
    () =>
      isTemplate
        ? Object.values(ctx.groups)
            .filter((g) => !g.archived && permissionsFor(ctx, g.id).canSee)
            .map((g) => g.id)
        : audienceOptions(ctx),
    [ctx, isTemplate],
  );
  /** Groups already on the event that this person cannot choose stay as they are. */
  const chips = [...allowed, ...original.audience.filter((id) => !allowed.includes(id))].flatMap(
    (id) => (groups[id] ? [groups[id]] : []),
  );
  const main = groups[mainGroup(draft)] ?? groups[COMMUNITY]!;

  const setAudience = (audience: GroupId[]) => {
    const next = groups[audience[0] ?? COMMUNITY] ?? groups[COMMUNITY]!;
    patch({
      audience,
      ...(next.id !== main.id && {
        ...(followsGroup.controls && { controls: { ...next.controls } }),
        ...(followsGroup.contacts && { contacts: contactsOf(people, next.responsibles) }),
      }),
    });
  };
  const toggleAudience = (id: GroupId) => {
    if (id === COMMUNITY) return setAudience([COMMUNITY]);
    const current = draft.audience.filter((g) => g !== COMMUNITY);
    const next = current.includes(id) ? current.filter((g) => g !== id) : [...current, id];
    if (next.length) setAudience(next);
    else if (allowed.includes(COMMUNITY)) setAudience([COMMUNITY]);
  };

  const applyTemplate = (t: EventTemplate) => {
    const next = eventFromTemplate(t, { ...original, date: draft.date }, allowed);
    if (!next.contacts.length)
      next.contacts = contactsOf(people, groups[mainGroup(next)]?.responsibles ?? []);
    const text = next.guidance.join("\n");
    const prices = tiersOf(next).map(toDraft);
    setDraft(next);
    setGuidance(text);
    setTiers(prices);
    setChosenTemplate(t);
    setFollowsGroup({ controls: false, contacts: !t.organizers.length });
    setBaseline({ draft: next, guidance: text, tiers: prices });
  };

  const suggested = chosenTemplate?.organizers.length
    ? chosenTemplate.organizers
    : contactsOf(people, main.responsibles);
  const when = spParts(draft.date);
  const deadline = draft.deadline ? spParts(draft.deadline) : null;
  const confirmed = isTemplate ? 0 : headcount(draft);
  const inPast = !isTemplate && when.date < spParts(now).date;
  const requestClose = () => {
    if (dirty) setDiscardOpen(true);
    else onClose();
  };

  useEffect(
    () => () => {
      if (uploadRef.current) URL.revokeObjectURL(uploadRef.current);
    },
    [],
  );

  useEffect(() => setError(""), [draft, guidance, tiers]);

  const setCover = (source: string) =>
    shrinkImage(source)
      .then((cover) => patch({ cover }))
      .catch(() => {
        setTab("encontro");
        setError("Não foi possível abrir esta imagem.");
      });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fail = (where: typeof tab, message: string) => {
      setTab(where);
      setError(message);
    };
    if (!draft.title.trim()) return fail("encontro", "Informe o título.");
    if (!isTemplate && draft.deadline && draft.deadline > draft.date)
      return fail("participacao", "O prazo para confirmar precisa ser antes do início.");
    let contribution = draft.contribution;
    if (contribution.kind === "valor") {
      const result = readTiers(tiers);
      if ("error" in result) return fail("participacao", result.error);
      contribution = { kind: "valor", tiers: result.tiers };
    }
    if (draft.contacts.some((c) => !c.name.trim() || !digits(c.phone)))
      return fail(
        "orientacoes",
        "Preencha o nome e o telefone dos contatos ou remova os contatos incompletos.",
      );
    onSave({
      ...draft,
      contribution,
      title: draft.title.trim(),
      location: draft.location.trim(),
      guidance: guidance
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <>
      <Drawer
        open
        onOpenChange={(open) => {
          if (!open && !cropSource && !discardOpen && !coverPreviewOpen) requestClose();
        }}
        shouldScaleBackground={false}
        repositionInputs={false}
        autoFocus={false}
      >
        <DrawerContent
          className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl overflow-hidden"
          style={keyboardStyle(keyboardInset)}
          onEscapeKeyDown={(e) => {
            if (!cropSource && !discardOpen && !coverPreviewOpen) {
              e.preventDefault();
              if (picking) setPicking(false);
              else requestClose();
            }
          }}
        >
          <DrawerHeader
            className={`shrink-0 px-5 pb-3 pt-3 text-left sm:text-left ${picking ? "sr-only" : ""}`}
          >
            <DrawerTitle className="font-display text-2xl font-semibold">
              {isTemplate
                ? event
                  ? "Editar modelo"
                  : "Novo modelo"
                : event
                  ? `Editar ${w.one}`
                  : `Criar ${w.one}`}
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              Informações d{w.o} {w.one}
            </DrawerDescription>
          </DrawerHeader>
          {picking && (
            <OrganizerPicker
              selected={draft.contacts}
              onChange={(contacts) => {
                patch({ contacts });
                setFollowsGroup((f) => ({ ...f, contacts: false }));
              }}
              onDone={() => setPicking(false)}
            />
          )}
          {!picking && step === "start" && (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-6" data-vaul-no-drag>
              <p className="text-base font-semibold text-muted-foreground">Como deseja começar?</p>
              <button
                type="button"
                onClick={() => setStep("form")}
                className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-primary/40 bg-card px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <Plus className="h-6 w-6" aria-hidden />
                </span>
                <span className="text-lg font-extrabold">Criar do zero</span>
              </button>
              <p className="pt-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Modelos da comunidade
              </p>
              {templates.map((t) => {
                const g = groups[t.audience[0] ?? COMMUNITY] ?? groups[COMMUNITY]!;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      applyTemplate(t);
                      setStep("form");
                    }}
                    className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                        colorSolid[t.color ?? g.color],
                      )}
                    >
                      <SymbolGlyph symbol={t.symbol ?? g.icon} className="h-7 w-7 text-[28px]" />
                    </span>
                    <span className="min-w-0 flex-1 text-lg font-extrabold leading-tight">
                      {t.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <form
            noValidate
            onSubmit={submit}
            className={picking || step === "start" ? "hidden" : "flex min-h-0 flex-1 flex-col"}
          >
            <Tabs
              label={`Seções d${w.o} ${w.one}`}
              tabs={[
                ["encontro", `${w.O} ${w.one}`],
                ["participacao", "Participação"],
                ["orientacoes", "Orientações"],
              ]}
              value={tab}
              onChange={setTab}
            />
            <div
              className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6 pt-1"
              data-vaul-no-drag
            >
              <div className={tab === "encontro" ? "space-y-5" : "hidden"}>
                <div className="space-y-2">
                  <Label>Capa</Label>
                  {draft.cover ? (
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="ghost"
                        aria-label="Ampliar capa"
                        title="Ampliar capa"
                        className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary p-2"
                        onClick={() => setCoverPreviewOpen(true)}
                      >
                        <img
                          src={eventCoverSource(draft.cover)}
                          alt="Prévia da capa"
                          className="h-full w-full object-contain"
                        />
                      </Button>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-11 justify-start rounded-xl px-2"
                          onClick={() => fileRef.current?.click()}
                        >
                          <ImagePlus className="h-4 w-4 shrink-0" aria-hidden />
                          Trocar
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-11 justify-start rounded-xl px-2"
                          onClick={() => {
                            if (draft.cover) setCropSource(eventCoverSource(draft.cover));
                          }}
                        >
                          <Crop className="h-4 w-4 shrink-0" aria-hidden />
                          Ajustar recorte
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-11 justify-start rounded-xl px-2 text-destructive"
                          onClick={() => patch({ cover: undefined })}
                        >
                          <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                          Remover
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-11 w-full rounded-xl"
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImagePlus className="h-5 w-5" aria-hidden />
                      Adicionar capa
                    </Button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      if (uploadRef.current) URL.revokeObjectURL(uploadRef.current);
                      const url = URL.createObjectURL(file);
                      uploadRef.current = url;
                      setCropSource(url);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-title">Título *</Label>
                  <Input
                    id="event-title"
                    required
                    maxLength={80}
                    value={draft.title}
                    onChange={(e) => patch({ title: e.target.value })}
                    className="h-11 rounded-xl bg-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ícone e cor</Label>
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-12 w-full justify-start gap-3 rounded-xl"
                    onClick={() => setSymbolOpen(true)}
                  >
                    <span
                      className={cn(
                        "grid h-8 w-8 place-items-center rounded-lg",
                        colorSolid[draft.color ?? main.color],
                      )}
                    >
                      <SymbolGlyph symbol={draft.symbol ?? main.icon} className="h-5 w-5 text-lg" />
                    </span>
                    <span className="truncate">{symbolLabel(draft.symbol ?? main.icon)}</span>
                  </Button>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Cor">
                    {(Object.keys(colorLabels) as ColorKey[]).map((c) => {
                      const on = (draft.color ?? main.color) === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={colorLabels[c]}
                          title={colorLabels[c]}
                          onClick={() =>
                            patch({
                              color: c,
                              symbol: draft.symbol ?? main.icon,
                            })
                          }
                          className={cn(
                            "grid h-11 w-11 place-items-center rounded-full ring-offset-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            colorSolid[c],
                            on && "ring-2 ring-foreground",
                          )}
                        >
                          {on && <Check className="h-4 w-4" aria-hidden />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className={cn("grid gap-3", isTemplate ? "grid-cols-1" : "grid-cols-2")}>
                  {!isTemplate && (
                    <div className="min-w-0 space-y-2">
                      <Label htmlFor="event-date">Data *</Label>
                      <Input
                        id="event-date"
                        type="date"
                        required
                        value={when.date}
                        onChange={(e) => {
                          const date = fromSpParts(e.target.value, when.time);
                          if (date) patch({ date });
                        }}
                        className="h-11 min-w-0 rounded-xl bg-card"
                      />
                    </div>
                  )}
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="event-time">
                      {isTemplate ? "Horário habitual *" : "Horário *"}
                    </Label>
                    <Input
                      id="event-time"
                      type="time"
                      required
                      value={when.time}
                      onChange={(e) => {
                        const date = fromSpParts(when.date, e.target.value);
                        if (date) patch({ date });
                      }}
                      className="h-11 min-w-0 rounded-xl bg-card"
                    />
                  </div>
                </div>
                {inPast && (
                  <p className="-mt-3 text-sm text-muted-foreground">
                    Esta data já passou: vai aparecer em {w.many} passad{w.o}s.
                  </p>
                )}
                <div className="space-y-2">
                  <Label htmlFor="event-location">Local</Label>
                  <Input
                    id="event-location"
                    maxLength={120}
                    value={draft.location}
                    onChange={(e) => patch({ location: e.target.value })}
                    className="h-11 rounded-xl bg-card"
                  />
                </div>
              </div>
              <div className={tab === "participacao" ? "space-y-5" : "hidden"}>
                <fieldset className="space-y-2">
                  <legend className="text-sm font-bold">
                    {isTemplate ? "Para quem costuma ser" : "Para quem é"}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {chips.map((g) => {
                      const on = draft.audience.includes(g.id);
                      const locked = !allowed.includes(g.id);
                      return (
                        <button
                          key={g.id}
                          type="button"
                          aria-pressed={on}
                          disabled={locked}
                          onClick={() => toggleAudience(g.id)}
                          className={cn(
                            "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                            on
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground",
                          )}
                        >
                          {locked ? (
                            <Lock className="h-4 w-4" aria-hidden />
                          ) : (
                            on && <Check className="h-4 w-4" aria-hidden />
                          )}
                          {g.name}
                        </button>
                      );
                    })}
                  </div>
                  {draft.audience.length > 1 &&
                    (followsGroup.controls || followsGroup.contacts) && (
                      <p className="text-sm text-muted-foreground">
                        As sugestões vêm de {main.name}, o primeiro grupo escolhido.
                      </p>
                    )}
                </fieldset>
                {!isTemplate && (
                  <div className="space-y-2">
                    <Label htmlFor="event-deadline">Confirmar até</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        id="event-deadline"
                        type="date"
                        value={deadline?.date ?? ""}
                        onChange={(e) => {
                          if (!e.target.value) return patch({ deadline: undefined });
                          const date = fromSpParts(e.target.value, deadline?.time ?? "23:59");
                          if (date) patch({ deadline: date });
                        }}
                        className="h-11 min-w-0 rounded-xl bg-card"
                      />
                      <Input
                        aria-label="Horário do prazo"
                        type="time"
                        disabled={!deadline}
                        value={deadline?.time ?? ""}
                        onChange={(e) => {
                          if (!deadline) return;
                          const date = fromSpParts(deadline.date, e.target.value);
                          if (date) patch({ deadline: date });
                        }}
                        className="h-11 min-w-0 rounded-xl bg-card"
                      />
                    </div>
                    {deadline && (
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-11 rounded-xl"
                        onClick={() => patch({ deadline: undefined })}
                      >
                        Remover prazo
                      </Button>
                    )}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="event-capacity">Capacidade</Label>
                  <Input
                    id="event-capacity"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={9999}
                    placeholder="Sem limite"
                    value={draft.capacity ?? ""}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      patch({ capacity: n > 0 ? Math.min(Math.round(n), 9999) : undefined });
                    }}
                    className="h-11 rounded-xl bg-card"
                  />
                  {draft.capacity != null && draft.capacity < confirmed && (
                    <p className="text-sm text-muted-foreground">
                      Já há {confirmed} pessoas confirmadas. Ninguém é retirado; só não entram
                      outras.
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Confirmações de presença</Label>
                  <OpenClosedToggle
                    value={draft.confirmationsOpen}
                    onChange={(confirmationsOpen) => patch({ confirmationsOpen })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-contribution">Contribuição</Label>
                  <Select
                    value={draft.contribution.kind}
                    onValueChange={(kind) => {
                      if (kind === "valor") {
                        patch({ contribution: { kind, tiers: [] } });
                        if (!tiers.length) setTiers([newTier()]);
                      } else patch({ contribution: { kind: kind as "gratuito" | "voluntario" } });
                    }}
                  >
                    <SelectTrigger id="event-contribution" className="h-11 rounded-xl bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gratuito">Gratuito</SelectItem>
                      <SelectItem value="voluntario">Contribuição voluntária</SelectItem>
                      <SelectItem value="valor">Valor</SelectItem>
                    </SelectContent>
                  </Select>
                  {draft.contribution.kind === "valor" && (
                    <TierEditor value={tiers} onChange={setTiers} />
                  )}
                </div>
                <div className="space-y-3 border-t border-border pt-5">
                  <h3 className="font-display text-lg font-semibold">O que acompanhar</h3>
                  <ControlsFields
                    value={draft.controls}
                    modules={settings.modules}
                    priced={draft.contribution.kind === "valor"}
                    onChange={(controls) => {
                      patch({ controls });
                      setFollowsGroup((f) => ({ ...f, controls: false }));
                    }}
                  />
                </div>
              </div>
              <div className={tab === "orientacoes" ? "space-y-5" : "hidden"}>
                <div className="space-y-2">
                  <Label htmlFor="event-guidance">Orientações</Label>
                  <Textarea
                    id="event-guidance"
                    rows={4}
                    maxLength={1000}
                    value={guidance}
                    onChange={(e) => setGuidance(e.target.value)}
                    className="rounded-xl bg-card"
                  />
                </div>
                <OrganizerSelector
                  selected={draft.contacts}
                  defaults={suggested}
                  personalized={!followsGroup.contacts}
                  suggestionLabel={
                    chosenTemplate?.organizers.length
                      ? "Usar organizadores do modelo"
                      : `Usar responsáveis de ${main.name}`
                  }
                  onOpenPicker={() => setPicking(true)}
                  onChange={(contacts) => {
                    patch({ contacts });
                    setFollowsGroup((f) => ({ ...f, contacts: false }));
                  }}
                />
              </div>
            </div>
            <SheetFooter>
              {error && (
                <p role="alert" className="pb-3 text-sm font-semibold text-destructive">
                  {error}
                </p>
              )}
              <div className="grid grid-cols-[1fr_1.6fr] gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={requestClose}
                  className="h-11 rounded-xl font-bold"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="h-11 rounded-xl px-2 font-bold">
                  {isTemplate ? "Salvar modelo" : event ? "Salvar alterações" : `Criar ${w.one}`}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <Dialog open={coverPreviewOpen} onOpenChange={setCoverPreviewOpen}>
        <DialogContent className="z-[70] max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl rounded-2xl p-4">
          <DialogTitle className="pr-6 font-display text-xl">Capa</DialogTitle>
          <DialogDescription className="sr-only">Visualização da imagem inteira</DialogDescription>
          {draft.cover && (
            <img
              src={eventCoverSource(draft.cover)}
              alt="Capa ampliada"
              className="max-h-[65dvh] w-full rounded-lg object-contain"
            />
          )}
          <Button
            type="button"
            variant="secondary"
            className="h-11 rounded-xl"
            onClick={() => setCoverPreviewOpen(false)}
          >
            Voltar ao formulário
          </Button>
        </DialogContent>
      </Dialog>
      {symbolOpen && (
        <SymbolPicker
          value={draft.symbol ?? main.icon}
          color={draft.color ?? main.color}
          onClose={() => setSymbolOpen(false)}
          onSelect={(symbol) => patch({ symbol, color: draft.color ?? main.color })}
        />
      )}
      {cropSource && (
        <ImageCropDialog
          source={cropSource}
          onCancel={() => setCropSource(null)}
          onApply={(cover) => {
            setCropSource(null);
            void setCover(cover);
          }}
        />
      )}
      <Confirm
        open={discardOpen}
        title="Descartar alterações?"
        body="As mudanças ainda não foram salvas."
        action="Descartar"
        keep="Continuar editando"
        danger
        onCancel={() => setDiscardOpen(false)}
        onConfirm={onClose}
      />
    </>
  );
}
