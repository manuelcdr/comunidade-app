import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Crop, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useGroupStore } from "@/lib/group-store";
import { colorLabels, colorSolid } from "@/lib/group-presentation";
import type { ColorKey } from "@/lib/group-rules";
import { symbolLabel } from "@/lib/symbols";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { SymbolPicker } from "@/components/SymbolPicker";
import { eventFromTemplate, type EventTemplate } from "@/lib/event-templates";
import { cn } from "@/lib/utils";
import { member, referenceNow, type CommunityEvent, type GroupId } from "@/data/community";
import { fromSpParts, spParts } from "@/lib/sp-date";
import { eventCoverSource } from "@/lib/event-cover";
import { ImageCropDialog } from "@/components/ImageCropDialog";
import { OrganizerSelector, OrganizerPicker } from "@/components/OrganizerSelector";
import { OpenClosedToggle } from "@/components/OpenClosedToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

function emptyEvent(): CommunityEvent {
  return {
    id: `encontro-${Date.now()}`,
    title: "",
    date: new Date(referenceNow),
    location: "",
    contribution: { kind: "gratuito" },
    groupId: "comunidade",
    contacts: [],
    status: "open",
    confirmedPeople: [],
    confirmationAccess: "list",
    canEdit: true,
    confirmationsOpen: true,
  };
}

export function EventFormSheet({
  event,
  initial,
  mode = "event",
  templates = [],
  onSave,
  onClose,
}: {
  event?: CommunityEvent | undefined;
  initial?: CommunityEvent | undefined;
  mode?: "event" | "template";
  templates?: EventTemplate[];
  onSave: (event: CommunityEvent) => void;
  onClose: () => void;
}) {
  const isTemplate = mode === "template";
  const [original] = useState(() => event ?? initial ?? emptyEvent());
  const [templateId, setTemplateId] = useState<string>("");
  const [step, setStep] = useState<"start" | "form">(() =>
    !isTemplate && !event && !initial && member.canUseTemplates && templates.length > 0
      ? "start"
      : "form",
  );
  const [tab, setTab] = useState<"encontro" | "participacao" | "orientacoes">("encontro");
  const [symbolOpen, setSymbolOpen] = useState(false);
  const groupMap = useGroupStore().groups;

  const [draft, setDraft] = useState<CommunityEvent>(() => structuredClone(original));
  const [guidance, setGuidance] = useState(() => (original.guidance ?? []).join("\n"));
  const [discardOpen, setDiscardOpen] = useState(false);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [coverPreviewOpen, setCoverPreviewOpen] = useState(false);
  const [organizersPersonalized, setOrganizersPersonalized] = useState(Boolean(event));
  const [picking, setPicking] = useState(false);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<string | null>(null);
  const dirty =
    JSON.stringify(draft) !== JSON.stringify(original) ||
    guidance !== (original.guidance ?? []).join("\n");
  const audienceOf = (d: CommunityEvent): GroupId[] =>
    d.audience?.length ? d.audience : [d.groupId];
  const setAudience = (list: GroupId[]) =>
    patch({ audience: list, groupId: list[0] ?? "comunidade" });
  const toggleAudience = (id: GroupId) => {
    if (id === "comunidade") return setAudience(["comunidade"]);
    const current = audienceOf(draft).filter((g) => g !== "comunidade");
    const next = current.includes(id) ? current.filter((g) => g !== id) : [...current, id];
    setAudience(next.length ? next : ["comunidade"]);
  };
  const chosenTemplate = templates.find((t) => t.id === templateId);
  const applyTemplate = (t: EventTemplate) => {
    const next = eventFromTemplate(t, { ...original, date: draft.date });
    setDraft(next);
    setGuidance((next.guidance ?? []).join("\n"));
    setTemplateId(t.id);
    setOrganizersPersonalized(false);
  };
  const patch = (changes: Partial<CommunityEvent>) =>
    setDraft((current) => ({ ...current, ...changes }));
  const when = spParts(draft.date);
  const deadline = draft.deadline ? spParts(draft.deadline) : null;
  const requestClose = () => {
    if (dirty) setDiscardOpen(true);
    else onClose();
  };

  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () =>
      setKeyboardInset(
        viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0,
      );
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    resize();
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
    };
  }, []);
  useEffect(
    () => () => {
      if (uploadRef.current) URL.revokeObjectURL(uploadRef.current);
    },
    [],
  );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setTab("encontro");
      setError("Informe o título do encontro.");
      return;
    }
    const contacts = draft.contacts ?? [];
    if (contacts.some((c) => !c.name.trim() || !c.phone.replace(/\D/g, ""))) {
      setTab("orientacoes");
      setError("Preencha o nome e o telefone dos contatos ou remova os contatos incompletos.");
      return;
    }
    const contribution =
      draft.contribution.kind === "valor" && !draft.contribution.label.trim()
        ? { kind: "gratuito" as const }
        : draft.contribution;
    onSave({
      ...draft,
      contribution,
      title: draft.title.trim(),
      location: draft.location.trim(),
      guidance: guidance
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      contacts: contacts.map((contact) => ({
        ...contact,
        name: contact.name.trim(),
        role: contact.role.trim(),
        phone: contact.phone.trim(),
      })),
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
          style={
            keyboardInset > 0
              ? {
                  bottom: keyboardInset,
                  height: `calc(100dvh - ${keyboardInset}px)`,
                  transform: "none",
                  paddingBottom: 0,
                }
              : undefined
          }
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
                  ? "Editar encontro"
                  : "Criar encontro"}
            </DrawerTitle>
            <DrawerDescription className="sr-only">Informações do encontro</DrawerDescription>
          </DrawerHeader>
          {picking && (
            <OrganizerPicker
              selected={draft.contacts ?? []}
              onChange={(contacts, personalized) => {
                patch({ contacts });
                setOrganizersPersonalized(personalized);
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
                const g = groupMap[t.audience[0] ?? "comunidade"] ?? groupMap.comunidade;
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
            <div
              role="tablist"
              aria-label="Seções do encontro"
              className="mx-5 mb-2 grid shrink-0 grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
            >
              {(
                [
                  ["encontro", "O Encontro"],
                  ["participacao", "Participação"],
                  ["orientacoes", "Orientações"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "min-h-11 rounded-lg px-1 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    tab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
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
                        colorSolid[draft.color ?? groupMap[draft.groupId].color],
                      )}
                    >
                      <SymbolGlyph
                        symbol={draft.symbol ?? groupMap[draft.groupId].icon}
                        className="h-5 w-5 text-lg"
                      />
                    </span>
                    <span className="truncate">
                      {symbolLabel(draft.symbol ?? groupMap[draft.groupId].icon)}
                    </span>
                  </Button>
                  <div
                    className="flex flex-wrap gap-2"
                    role="radiogroup"
                    aria-label="Cor do encontro"
                  >
                    {(Object.keys(colorLabels) as ColorKey[]).map((c) => {
                      const on = (draft.color ?? groupMap[draft.groupId].color) === c;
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
                              symbol: draft.symbol ?? groupMap[draft.groupId].icon,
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
                  <legend className="text-sm font-medium">
                    Público{isTemplate ? " sugerido" : ""}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(groupMap).map((g) => {
                      const on = audienceOf(draft).includes(g.id);
                      return (
                        <button
                          key={g.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleAudience(g.id)}
                          className={cn(
                            "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            on
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground",
                          )}
                        >
                          {on && <Check className="h-4 w-4" aria-hidden />}
                          {g.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                {!isTemplate && (
                  <div className="space-y-2">
                    <Label htmlFor="event-deadline">Prazo final de confirmação</Label>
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
                      patch({ capacity: n > 0 ? Math.min(n, 9999) : undefined });
                    }}
                    className="h-11 rounded-xl bg-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Confirmações de presença</Label>
                  <OpenClosedToggle
                    value={draft.confirmationsOpen !== false}
                    onChange={(confirmationsOpen) => patch({ confirmationsOpen })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-contribution">Contribuição</Label>
                  <Select
                    value={draft.contribution.kind}
                    onValueChange={(kind) =>
                      patch({
                        contribution:
                          kind === "valor"
                            ? { kind: "valor", label: "" }
                            : { kind: kind as "gratuito" | "voluntario" },
                      })
                    }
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
                    <Input
                      aria-label="Valor da contribuição"
                      maxLength={40}
                      placeholder="R$ 25 por pessoa"
                      value={draft.contribution.label}
                      onChange={(e) =>
                        patch({ contribution: { kind: "valor", label: e.target.value } })
                      }
                      className="h-11 rounded-xl bg-card"
                    />
                  )}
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
                  selected={draft.contacts ?? []}
                  defaults={chosenTemplate?.organizers ?? []}
                  personalized={organizersPersonalized}
                  editing={false}
                  onOpenPicker={() => setPicking(true)}
                  onChange={(contacts, personalized) => {
                    patch({ contacts });
                    setOrganizersPersonalized(personalized);
                  }}
                />
              </div>
              {error && (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {error}
                </p>
              )}
            </div>
            <div
              className="grid shrink-0 grid-cols-[1fr_1.6fr] gap-2 border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_12px_-10px_hsl(0_0%_0%/0.25)]"
              data-vaul-no-drag
            >
              <Button
                type="button"
                variant="ghost"
                onClick={requestClose}
                className="h-11 rounded-xl font-bold"
              >
                Cancelar
              </Button>
              <Button type="submit" className="h-11 rounded-xl px-2 font-bold">
                {isTemplate ? "Salvar modelo" : event ? "Salvar alterações" : "Criar encontro"}
              </Button>
            </div>
          </form>
        </DrawerContent>
      </Drawer>
      <Dialog open={coverPreviewOpen} onOpenChange={setCoverPreviewOpen}>
        <DialogContent className="z-[70] max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl rounded-2xl p-4">
          <DialogTitle className="pr-6 font-display text-xl">Capa do encontro</DialogTitle>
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
          value={draft.symbol ?? groupMap[draft.groupId].icon}
          color={draft.color ?? groupMap[draft.groupId].color}
          onClose={() => setSymbolOpen(false)}
          onSelect={(symbol) =>
            patch({ symbol, color: draft.color ?? groupMap[draft.groupId].color })
          }
        />
      )}
      {cropSource && (
        <ImageCropDialog
          source={cropSource}
          onCancel={() => setCropSource(null)}
          onApply={(cover) => {
            if (cover === cropSource) {
              const reader = new FileReader();
              fetch(cover)
                .then((response) => response.blob())
                .then((blob) => {
                  reader.onload = () => {
                    if (typeof reader.result === "string") patch({ cover: reader.result });
                  };
                  reader.readAsDataURL(blob);
                })
                .catch(() => setError("Não foi possível abrir esta imagem."));
            } else patch({ cover });
            setCropSource(null);
          }}
        />
      )}
      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Descartar alterações?</AlertDialogTitle>
            <AlertDialogDescription>
              As mudanças deste encontro ainda não foram salvas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 rounded-xl">Continuar editando</AlertDialogCancel>
            <AlertDialogAction
              className="h-11 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={onClose}
            >
              Descartar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
