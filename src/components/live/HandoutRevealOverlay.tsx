import { FileText, HelpCircle, Image as ImageIcon, Map as MapIcon, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { FogMapCanvas } from "@/components/live/FogMapCanvas";
import type { HandoutItem, HandoutKind } from "@/hooks/useHandouts";
import type { FogMask } from "@/lib/handoutFog";
import { cn } from "@/lib/utils";

export const HANDOUT_KIND_META: Record<
  HandoutKind,
  { label: string; icon: typeof FileText }
> = {
  letter: { label: "Carta", icon: FileText },
  image: { label: "Ilustração", icon: ImageIcon },
  map: { label: "Mapa", icon: MapIcon },
  riddle: { label: "Enigma", icon: HelpCircle },
};

interface HandoutRevealOverlayProps {
  handout: HandoutItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isMaster: boolean;
  onSaveFog?: (handoutId: string, mask: FogMask) => void;
}

export function HandoutRevealOverlay({
  handout,
  open,
  onOpenChange,
  isMaster,
  onSaveFog,
}: HandoutRevealOverlayProps) {
  if (!handout) return null;
  const meta = HANDOUT_KIND_META[handout.kind];
  const KindIcon = meta.icon;
  const isParchment = handout.kind === "letter" || handout.kind === "riddle";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-w-2xl max-h-[90vh] overflow-y-auto animate-parchment-unfurl",
          isParchment
            ? "border-[hsl(var(--gold-accent)/0.55)] bg-card shadow-[0_0_50px_hsl(var(--gold-accent)/0.2)]"
            : "border-primary/45 bg-card shadow-[0_0_50px_hsl(var(--primary)/0.2)]"
        )}
      >
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className="gap-1 text-xs border-[hsl(var(--gold-accent)/0.5)] text-[hsl(var(--gold-accent))]"
            >
              <KindIcon className="h-3.5 w-3.5" />
              {meta.label}
            </Badge>
            <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-primary" />
              Entrega do Mestre
            </span>
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight">
            {handout.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {handout.signed_url && (
            handout.kind === "map" && handout.fog_enabled && isMaster ? (
              <FogMapCanvas
                imageUrl={handout.signed_url}
                title={handout.title}
                mask={handout.fog_mask}
                editable={isMaster}
                onSaveMask={(next) => onSaveFog?.(handout.id, next)}
              />
            ) : (
              <div className="rounded-lg overflow-hidden border border-border bg-background/60">
                <img
                  src={handout.signed_url}
                  alt={handout.title}
                  className="w-full max-h-[60vh] object-contain cursor-zoom-in"
                />
              </div>
            )
          )}

          {handout.body && (
            <div
              className={cn(
                "rounded-xl p-5 whitespace-pre-wrap text-sm leading-relaxed",
                isParchment
                  ? "border border-[hsl(var(--gold-accent)/0.35)] bg-[hsl(var(--parchment)/0.07)] text-[hsl(var(--parchment))] font-serif text-base italic"
                  : "border border-border bg-muted/30 text-foreground"
              )}
            >
              {handout.body}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}