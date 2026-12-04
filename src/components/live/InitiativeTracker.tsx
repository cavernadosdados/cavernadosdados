import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Heart,
  Plus,
  Shield,
  Skull,
  Swords,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCombatTracker } from "@/hooks/useCombatTracker";
import { COMBAT_CONDITIONS, type CombatEntryItem } from "@/lib/combat";
import { cn } from "@/lib/utils";

interface InitiativeTrackerProps {
  tableId: string;
  isMaster: boolean;
  onClose?: () => void;
}

export function InitiativeTracker({ tableId, isMaster, onClose }: InitiativeTrackerProps) {
  const {
    tracker,
    entries,
    addEntry,
    isAdding,
    importSheets,
    isImporting,
    updateEntry,
    deleteEntry,
    stepTurn,
    isStepping,
    endCombat,
    isEnding,
  } = useCombatTracker(tableId, isMaster);

  const [name, setName] = useState("");
  const [initiative, setInitiative] = useState("10");
  const [hp, setHp] = useState("");
  const [isHidden, setIsHidden] = useState(false);
  const [customCondition, setCustomCondition] = useState("");

  const activePosition = tracker?.current_index ?? 0;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isAdding) return;
    const initNum = Number.parseInt(initiative, 10);
    const hpNum = hp.trim() ? Number.parseInt(hp, 10) : null;
    if (hpNum !== null && (!Number.isInteger(hpNum) || hpNum < 1 || hpNum > 99999)) return;

    await addEntry({
      name,
      initiative: Number.isInteger(initNum) ? initNum : 0,
      hp: hpNum,
      maxHp: hpNum,
      isHidden,
      isPlayer: false,
    });
    setName("");
    setHp("");
    setIsHidden(false);
  };

  const toggleCondition = (entry: CombatEntryItem, condition: string) => {
    const trimmed = condition.trim();
    if (!trimmed) return;
    const exists = entry.conditions.includes(trimmed);
    const next = exists
      ? entry.conditions.filter((c) => c !== trimmed)
      : [...entry.conditions, trimmed];
    updateEntry({ id: entry.id, patch: { conditions: next } });
  };

  return (
    <aside className="flex flex-col h-full bg-card/95 border border-border rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2 min-w-0">
          <Swords className="h-4 w-4 text-primary shrink-0" />
          <h2 className="font-semibold text-sm truncate">Iniciativa & Combate</h2>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {entries.length > 0 && (
            <Badge variant="outline" className="text-[11px] border-primary/40 text-primary">
              Rodada {tracker?.round ?? 1}
            </Badge>
          )}
          {onClose && (
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={onClose} aria-label="Recolher rastreador">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {isMaster && entries.length > 0 && (
        <div className="flex items-center justify-between gap-1.5 px-3 py-2 border-b border-border bg-background/40">
          <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="sm" className="h-8 px-2" disabled={isStepping} onClick={() => stepTurn(-1)} title="Turno anterior">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button type="button" size="sm" className="h-8 px-2.5 gap-1 text-xs" disabled={isStepping} onClick={() => stepTurn(1)}>
              Próximo
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button type="button" variant="ghost" size="sm" className="h-8 text-xs text-destructive hover:text-destructive" disabled={isEnding} onClick={() => endCombat()}>
            Encerrar
          </Button>
        </div>
      )}

      <ScrollArea className="flex-1 min-h-[220px] max-h-[520px]">
        <div className="p-3 space-y-2">
          {entries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-xs space-y-2">
              <Swords className="h-8 w-8 mx-auto opacity-30" />
              <p className="font-medium text-foreground/80">Nenhum combate ativo</p>
              <p>
                {isMaster
                  ? "Puxe as fichas da mesa ou adicione monstros abaixo para iniciar."
                  : "Quando o mestre iniciar um combate, a ordem de turnos aparecerá aqui ao vivo."}
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const isCurrent = entry.sort_order === activePosition;
              return (
                <div
                  key={entry.id}
                  className={cn(
                    "rounded-lg border p-2.5 space-y-2 transition-colors",
                    isCurrent
                      ? "border-primary bg-primary/10 shadow-[0_0_16px_hsl(var(--primary)/0.18)]"
                      : "border-border bg-background/40",
                    entry.is_hidden && "opacity-70 border-dashed"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {isMaster ? (
                      <Input
                        type="number"
                        aria-label={`Iniciativa de ${entry.name}`}
                        defaultValue={entry.initiative}
                        key={`${entry.id}-${entry.initiative}`}
                        onBlur={(e) => {
                          const v = Number.parseInt(e.target.value, 10);
                          if (Number.isInteger(v) && v !== entry.initiative) {
                            updateEntry({ id: entry.id, patch: { initiative: Math.max(-100, Math.min(999, v)) } });
                          }
                        }}
                        className="h-7 w-12 px-1 text-center font-mono text-xs font-bold shrink-0"
                      />
                    ) : (
                      <span className="inline-flex items-center justify-center h-7 min-w-8 px-1.5 rounded bg-muted font-mono text-xs font-bold shrink-0">
                        {entry.initiative}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {entry.is_player ? (
                          <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
                        ) : (
                          <Skull className="h-3.5 w-3.5 text-[hsl(var(--gold-accent))] shrink-0" />
                        )}
                        <span className="text-xs font-semibold truncate">{entry.name}</span>
                        {isCurrent && (
                          <Badge className="text-[10px] px-1.5 py-0 h-4 shrink-0">Turno</Badge>
                        )}
                      </div>

                      {entry.hp !== null && (
                        <div className="flex items-center gap-1.5 mt-1 text-[11px] text-muted-foreground">
                          <Heart className="h-3 w-3 text-destructive shrink-0" />
                          {isMaster ? (
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-5 w-5 p-0 text-[10px]"
                                onClick={() => updateEntry({ id: entry.id, patch: { hp: (entry.hp ?? 0) - 1 } })}
                              >
                                -
                              </Button>
                              <span className="font-mono font-semibold text-foreground min-w-10 text-center">
                                {entry.hp}{entry.max_hp ? `/${entry.max_hp}` : ""}
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-5 w-5 p-0 text-[10px]"
                                onClick={() => updateEntry({ id: entry.id, patch: { hp: (entry.hp ?? 0) + 1 } })}
                              >
                                +
                              </Button>
                            </div>
                          ) : (
                            <span className="font-mono">
                              {entry.hp}{entry.max_hp ? `/${entry.max_hp}` : ""} PV
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {isMaster && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title={entry.is_hidden ? "Mostrar aos jogadores" : "Ocultar dos jogadores"}
                          onClick={() => updateEntry({ id: entry.id, patch: { is_hidden: !entry.is_hidden } })}
                        >
                          {entry.is_hidden ? <EyeOff className="h-3.5 w-3.5 text-muted-foreground" /> : <Eye className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          title="Remover do combate"
                          onClick={() => deleteEntry(entry.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {(entry.conditions.length > 0 || isMaster) && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {entry.conditions.map((cond) => (
                        <Badge
                          key={cond}
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 gap-1"
                        >
                          {cond}
                          {isMaster && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleCondition(entry, cond)}
                              className="h-3 w-3 hover:text-destructive"
                              aria-label={`Remover condição ${cond}`}
                            >
                              ×
                            </Button>
                          )}
                        </Badge>
                      ))}

                      {isMaster && (
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button type="button" variant="outline" size="sm" className="h-5 px-1.5 text-[10px] gap-0.5">
                              <Plus className="h-2.5 w-2.5" />
                              Condição
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-60 p-2.5 space-y-2" align="start">
                            <div className="flex flex-wrap gap-1">
                              {COMBAT_CONDITIONS.map((cond) => {
                                const active = entry.conditions.includes(cond);
                                return (
                                  <Button
                                    key={cond}
                                    type="button"
                                    size="sm"
                                    variant={active ? "default" : "outline"}
                                    className="h-6 px-2 text-[11px]"
                                    onClick={() => toggleCondition(entry, cond)}
                                  >
                                    {cond}
                                  </Button>
                                );
                              })}
                            </div>
                            <form
                              className="flex gap-1 pt-1 border-t border-border"
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!customCondition.trim()) return;
                                toggleCondition(entry, customCondition);
                                setCustomCondition("");
                              }}
                            >
                              <Input
                                value={customCondition}
                                onChange={(e) => setCustomCondition(e.target.value)}
                                placeholder="Condição personalizada"
                                maxLength={30}
                                className="h-7 text-xs"
                              />
                              <Button type="submit" size="sm" className="h-7 px-2 text-xs">
                                +
                              </Button>
                            </form>
                          </PopoverContent>
                        </Popover>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      {isMaster && (
        <div className="border-t border-border p-3 space-y-2.5 bg-muted/20">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full h-8 text-xs gap-1.5 border-primary/35"
            disabled={isImporting}
            onClick={() => void importSheets()}
          >
            <UserPlus className="h-3.5 w-3.5 text-primary" />
            {isImporting ? "Importando fichas..." : "Puxar personagens das fichas"}
          </Button>

          <form onSubmit={handleAdd} className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Monstro ou NPC"
                maxLength={80}
                className="col-span-2 h-8 text-xs"
              />
              <Input
                type="number"
                value={initiative}
                onChange={(e) => setInitiative(e.target.value)}
                placeholder="Inic."
                min={-100}
                max={999}
                className="h-8 text-xs text-center"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Input
                type="number"
                value={hp}
                onChange={(e) => setHp(e.target.value)}
                placeholder="PV (opcional)"
                min={1}
                max={99999}
                className="h-8 w-28 text-xs"
              />
              <div className="flex items-center gap-1.5">
                <Switch id="combat-hidden" checked={isHidden} onCheckedChange={setIsHidden} />
                <Label htmlFor="combat-hidden" className="text-[11px] text-muted-foreground cursor-pointer">
                  Oculto
                </Label>
              </div>
              <Button type="submit" size="sm" className="h-8 px-2.5 text-xs" disabled={isAdding || !name.trim()}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </aside>
  );
}