import { Link } from "react-router-dom";
import { Dices, EyeOff, Flame, Sparkles, Trophy } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { GlimerAvatar } from "@/components/GlimerAvatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TableDiceRoll } from "@/hooks/useDiceRolls";

interface DiceRollCardProps {
  roll: TableDiceRoll;
  isFresh?: boolean;
}

export function DiceRollCard({ roll, isFresh = false }: DiceRollCardProps) {
  const authorName = roll.author?.display_name ?? "Aventureiro";
  const initials = authorName.slice(0, 2).toUpperCase();
  const isCritSuccess = roll.crit === "crit_success";
  const isCritFail = roll.crit === "crit_fail";
  const terms = roll.results?.terms ?? [];

  return (
    <li className="flex gap-2 items-start">
      <Link to={`/dashboard/perfil/${roll.user_id}`} className="shrink-0" title={authorName}>
        <GlimerAvatar userId={roll.user_id} fallbackText={initials} className="h-8 w-8" />
      </Link>

      <div className="flex-1 min-w-0 max-w-md">
        <div
          className={cn(
            "rounded-xl border px-3.5 py-2.5 transition-all",
            isFresh && "animate-dice-reveal",
            roll.is_masked
              ? "border-border/80 bg-muted/40"
              : isCritSuccess
                ? "border-[hsl(var(--gold-accent))] bg-[hsl(var(--gold-accent)/0.12)] shadow-[0_0_24px_hsl(var(--gold-accent)/0.25)]"
                : isCritFail
                  ? "border-destructive/80 bg-destructive/12 shadow-[0_0_24px_hsl(var(--destructive)/0.25)]"
                  : "border-primary/35 bg-card/90 shadow-[0_0_18px_hsl(var(--primary)/0.12)]"
          )}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <Dices
                className={cn(
                  "h-4 w-4 shrink-0",
                  isFresh && "animate-dice-rune",
                  isCritSuccess
                    ? "text-[hsl(var(--gold-accent))]"
                    : isCritFail
                      ? "text-destructive"
                      : "text-primary"
                )}
              />
              <Link
                to={`/dashboard/perfil/${roll.user_id}`}
                className="text-xs font-semibold text-foreground hover:underline truncate"
              >
                {authorName}
              </Link>
              {!roll.is_masked && roll.formula && (
                <code className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  {roll.formula}
                </code>
              )}
            </div>

            {roll.is_secret && (
              <Badge variant="outline" className="text-[10px] gap-1 border-primary/40 text-primary">
                <EyeOff className="h-3 w-3" />
                {roll.is_masked ? "Segredo" : "Apenas para o Mestre"}
              </Badge>
            )}
          </div>

          {roll.is_masked ? (
            <p className="text-xs italic text-muted-foreground flex items-center gap-1.5 py-0.5">
              <Sparkles className="h-3.5 w-3.5 text-primary/70 shrink-0" />
              Rolou dados em segredo para o Mestre.
            </p>
          ) : (
            <>
              {isCritSuccess && (
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-[hsl(var(--gold-accent)/0.2)] text-[hsl(var(--gold-accent))] border border-[hsl(var(--gold-accent)/0.5)]">
                  <Trophy className="h-3.5 w-3.5" />
                  Acerto Crítico! · 20 natural
                </div>
              )}
              {isCritFail && (
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-destructive/20 text-destructive border border-destructive/50">
                  <Flame className="h-3.5 w-3.5" />
                  Falha Crítica! · 1 natural
                </div>
              )}

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  {terms.map((term, idx) => {
                    const prefix = idx > 0 ? (term.sign === -1 ? "−" : "+") : term.sign === -1 ? "−" : "";
                    if (term.type === "mod") {
                      return (
                        <span key={idx} className="text-muted-foreground font-mono">
                          {prefix} {term.value}
                        </span>
                      );
                    }
                    return (
                      <span key={idx} className="inline-flex items-center gap-1 flex-wrap">
                        {prefix && <span className="text-muted-foreground font-mono">{prefix}</span>}
                        <span className="text-[11px] text-muted-foreground">
                          {term.count}d{term.sides}:
                        </span>
                        {term.rolls.map((val, ri) => (
                          <span
                            key={ri}
                            className={cn(
                              "inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-md font-mono text-xs font-semibold border",
                              term.sides === 20 && val === 20
                                ? "border-[hsl(var(--gold-accent))] bg-[hsl(var(--gold-accent)/0.22)] text-[hsl(var(--gold-accent))]"
                                : term.sides === 20 && val === 1
                                  ? "border-destructive bg-destructive/20 text-destructive"
                                  : "border-border bg-muted/70 text-foreground"
                            )}
                          >
                            {val}
                          </span>
                        ))}
                      </span>
                    );
                  })}
                </div>

                <div
                  className={cn(
                    "text-2xl font-extrabold tabular-nums leading-none px-2.5 py-1 rounded-lg border",
                    isCritSuccess
                      ? "border-[hsl(var(--gold-accent)/0.6)] bg-[hsl(var(--gold-accent)/0.18)] text-[hsl(var(--gold-accent))]"
                      : isCritFail
                        ? "border-destructive/60 bg-destructive/15 text-destructive"
                        : "border-primary/30 bg-primary/10 text-primary"
                  )}
                >
                  {roll.total}
                </div>
              </div>
            </>
          )}
        </div>

        <span className="text-[10px] text-muted-foreground mt-0.5 px-1 block">
          {formatDistanceToNow(new Date(roll.created_at), { addSuffix: true, locale: ptBR })}
        </span>
      </div>
    </li>
  );
}