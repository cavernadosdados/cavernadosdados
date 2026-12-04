import { useState } from "react";
import { Dices, EyeOff, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { getDiceMuted, setDiceMuted } from "@/lib/dice";

const QUICK_DICE = [4, 6, 8, 10, 12, 20, 100] as const;

interface DiceRollerBarProps {
  onRoll: (formula: string, isSecret: boolean) => Promise<unknown>;
  isRolling: boolean;
  isSecret: boolean;
  onSecretChange: (value: boolean) => void;
}

export function DiceRollerBar({
  onRoll,
  isRolling,
  isSecret,
  onSecretChange,
}: DiceRollerBarProps) {
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [muted, setMuted] = useState(() => getDiceMuted());

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setDiceMuted(next);
  };

  const triggerDie = (sides: number) => {
    if (isRolling) return;
    const safeCount = Math.max(1, Math.min(20, Number.isFinite(count) ? count : 1));
    const safeMod = Math.max(-1000, Math.min(1000, Number.isFinite(modifier) ? modifier : 0));
    const modPart = safeMod > 0 ? `+${safeMod}` : safeMod < 0 ? `${safeMod}` : "";
    void onRoll(`${safeCount}d${sides}${modPart}`, isSecret).catch(() => {});
  };

  return (
    <div className="border-t border-border bg-muted/25 px-3 py-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground inline-flex items-center gap-1 mr-1">
            <Dices className="h-3.5 w-3.5 text-primary" />
            Dados:
          </span>
          {QUICK_DICE.map((sides) => (
            <Button
              key={sides}
              type="button"
              variant="outline"
              size="sm"
              disabled={isRolling}
              onClick={() => triggerDie(sides)}
              className="h-7 px-2 text-xs font-mono border-primary/30 hover:border-primary hover:bg-primary/15"
            >
              d{sides}
            </Button>
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={toggleMute}
          title={muted ? "Ativar som dos dados" : "Silenciar som dos dados"}
          aria-label={muted ? "Ativar som dos dados" : "Silenciar som dos dados"}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5 text-muted-foreground" /> : <Volume2 className="h-3.5 w-3.5 text-primary" />}
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
        <div className="flex items-center gap-2">
          <Label htmlFor="dice-count" className="text-[11px] text-muted-foreground">
            Qtd
          </Label>
          <Input
            id="dice-count"
            type="number"
            min={1}
            max={20}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
            className="h-7 w-14 px-2 text-xs text-center"
          />
          <Label htmlFor="dice-mod" className="text-[11px] text-muted-foreground">
            Mod
          </Label>
          <Input
            id="dice-mod"
            type="number"
            min={-1000}
            max={1000}
            value={modifier}
            onChange={(e) => setModifier(Math.max(-1000, Math.min(1000, Number(e.target.value) || 0)))}
            className="h-7 w-16 px-2 text-xs text-center"
          />
        </div>

        <div className="flex items-center gap-2">
          <Switch id="dice-secret" checked={isSecret} onCheckedChange={onSecretChange} />
          <Label htmlFor="dice-secret" className="text-[11px] text-muted-foreground inline-flex items-center gap-1 cursor-pointer">
            <EyeOff className="h-3 w-3 text-primary" />
            Apenas para o Mestre
          </Label>
        </div>
      </div>
    </div>
  );
}