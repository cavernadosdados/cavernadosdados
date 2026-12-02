import { useState } from "react";
import {
  CloudFog,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  Map as MapIcon,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HANDOUT_KIND_META } from "@/components/live/HandoutRevealOverlay";
import type { HandoutItem, HandoutKind } from "@/hooks/useHandouts";

interface AcceptedPlayer {
  player_id: string;
  profiles?: { display_name?: string | null } | null;
}

interface HandoutsBoardProps {
  handouts: HandoutItem[];
  isLoading: boolean;
  isMaster: boolean;
  acceptedPlayers: AcceptedPlayer[];
  isCreating: boolean;
  onCreate: (input: {
    kind: HandoutKind;
    title: string;
    body: string;
    imageFile: File | null;
    fogEnabled: boolean;
    recipients: string[] | null;
    revealNow: boolean;
  }) => Promise<unknown>;
  onOpenHandout: (handout: HandoutItem) => void;
  onReveal: (handoutId: string) => void;
  onHide: (handoutId: string) => void;
  onDelete: (payload: { id: string; imagePath: string | null }) => void;
}

export function HandoutsBoard({
  handouts,
  isLoading,
  isMaster,
  acceptedPlayers,
  isCreating,
  onCreate,
  onOpenHandout,
  onReveal,
  onHide,
  onDelete,
}: HandoutsBoardProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [kind, setKind] = useState<HandoutKind>("letter");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fogEnabled, setFogEnabled] = useState(true);
  const [allPlayers, setAllPlayers] = useState(true);
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);

  const resetForm = () => {
    setKind("letter");
    setTitle("");
    setBody("");
    setImageFile(null);
    setFogEnabled(true);
    setAllPlayers(true);
    setSelectedRecipients([]);
  };

  const submit = async (revealNow: boolean) => {
    if (!title.trim() || isCreating) return;
    try {
      await onCreate({
        kind,
        title,
        body,
        imageFile,
        fogEnabled: kind === "map" && fogEnabled,
        recipients: allPlayers ? null : selectedRecipients,
        revealNow,
      });
      resetForm();
      setCreateOpen(false);
    } catch {
      // handled via toast in hook
    }
  };

  const toggleRecipient = (playerId: string) => {
    setSelectedRecipients((prev) =>
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
  };

  const playerNameById = new Map(
    acceptedPlayers.map((p) => [p.player_id, p.profiles?.display_name ?? "Jogador"])
  );

  return (
    <Card className="border-border bg-card/60">
      <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap pb-3">
        <div>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Quadro de Pistas & Handouts
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isMaster
              ? "Compartilhe cartas, ilustrações, mapas com névoa ou enigmas direto na tela dos jogadores."
              : "Cartas, mapas e pistas entregues pelo mestre durante a campanha."}
          </p>
        </div>

        {isMaster && (
          <Button type="button" size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova Pista
          </Button>
        )}
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="py-10 text-center text-sm text-muted-foreground">Carregando pistas...</div>
        ) : handouts.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground space-y-2">
            <FileText className="h-10 w-10 mx-auto opacity-30" />
            <p className="text-sm font-medium text-foreground/80">Nenhuma pista disponível ainda.</p>
            <p className="text-xs">
              {isMaster
                ? "Crie sua primeira pista e clique em \"Revelar agora\" para enviá-la na tela de todos."
                : "Quando o mestre entregar uma pista ou mapa, ele aparecerá aqui automaticamente."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {handouts.map((h) => {
              const meta = HANDOUT_KIND_META[h.kind];
              const KindIcon = meta.icon;
              const isRevealed = Boolean(h.revealed_at);
              const recipientNames =
                h.recipients && h.recipients.length > 0
                  ? h.recipients.map((id) => playerNameById.get(id) ?? "Jogador").join(", ")
                  : "Todos os jogadores";

              return (
                <div
                  key={h.id}
                  className="rounded-xl border border-border bg-background/50 overflow-hidden flex flex-col justify-between transition-colors hover:border-primary/40"
                >
                  <button
                    type="button"
                    onClick={() => onOpenHandout(h)}
                    className="text-left p-3.5 space-y-2.5 flex-1 w-full"
                  >
                    {h.signed_url && (
                      <div className="relative h-36 w-full rounded-lg overflow-hidden border border-border bg-muted/40">
                        <img
                          src={h.signed_url}
                          alt={h.title}
                          data-no-lightbox="true"
                          className={
                            h.fog_enabled && !isMaster
                              ? "w-full h-full object-cover blur-md opacity-40"
                              : "w-full h-full object-cover"
                          }
                        />
                        {h.fog_enabled && (
                          <Badge className="absolute bottom-2 left-2 text-[10px] gap-1 bg-background/90 text-foreground border border-border">
                            <CloudFog className="h-3 w-3 text-primary" />
                            Mapa com Névoa
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <KindIcon className="h-3 w-3 text-primary" />
                        {meta.label}
                      </Badge>
                      {isMaster && (
                        <Badge
                          variant={isRevealed ? "default" : "secondary"}
                          className="text-[10px]"
                        >
                          {isRevealed ? "Revelada" : "Rascunho"}
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-semibold text-sm line-clamp-1">{h.title}</h3>
                    {h.body && (
                      <p className="text-xs text-muted-foreground line-clamp-2 whitespace-pre-line">
                        {h.body}
                      </p>
                    )}

                    {isMaster && (
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 pt-1">
                        <Users className="h-3 w-3 shrink-0" />
                        <span className="truncate">{recipientNames}</span>
                      </p>
                    )}
                  </button>

                  {isMaster && (
                    <div className="flex items-center justify-between gap-1.5 px-3 py-2 border-t border-border bg-muted/20">
                      <Button
                        type="button"
                        size="sm"
                        variant={isRevealed ? "outline" : "default"}
                        className="h-7 text-xs gap-1 flex-1"
                        onClick={() => onReveal(h.id)}
                      >
                        <Send className="h-3 w-3" />
                        {isRevealed ? "Reenviar na tela" : "Revelar agora"}
                      </Button>

                      {h.kind === "map" && h.fog_enabled && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs gap-1"
                          onClick={() => onOpenHandout(h)}
                          title="Editar névoa do mapa"
                        >
                          <MapIcon className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {isRevealed && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          title="Ocultar dos jogadores"
                          onClick={() => onHide(h.id)}
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        title="Excluir pista"
                        onClick={() => onDelete({ id: h.id, imagePath: h.image_path })}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {isMaster && (
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Nova Pista ou Handout
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Tipo</Label>
                  <Select value={kind} onValueChange={(v) => setKind(v as HandoutKind)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="letter">Carta / Documento</SelectItem>
                      <SelectItem value="image">Ilustração / Arte</SelectItem>
                      <SelectItem value="map">Mapa</SelectItem>
                      <SelectItem value="riddle">Enigma / Inscrição</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="handout-title">Título</Label>
                  <Input
                    id="handout-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Carta do Barão, Cripta Sul"
                    maxLength={120}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="handout-body">Texto / Descrição (opcional)</Label>
                <Textarea
                  id="handout-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Escreva o conteúdo do pergaminho, enigma ou legenda..."
                  rows={4}
                  maxLength={8000}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="handout-file" className="flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-primary" />
                  Imagem / Mapa (opcional · verificação automática de segurança)
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="handout-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                    className="text-xs"
                  />
                </div>
                {imageFile && (
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Upload className="h-3 w-3" />
                    {imageFile.name} ({Math.round(imageFile.size / 1024)} KB)
                  </p>
                )}
              </div>

              {kind === "map" && (
                <div className="flex items-center justify-between rounded-lg border border-border bg-muted/25 px-3 py-2.5">
                  <div>
                    <Label htmlFor="handout-fog" className="text-xs font-medium cursor-pointer">
                      Ativar Névoa de Guerra
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Começa coberto para os jogadores; você revela áreas pintando no mapa.
                    </p>
                  </div>
                  <Switch id="handout-fog" checked={fogEnabled} onCheckedChange={setFogEnabled} />
                </div>
              )}

              <div className="space-y-2 rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="handout-all" className="text-xs font-medium cursor-pointer">
                    Enviar para todos os jogadores da mesa
                  </Label>
                  <Switch id="handout-all" checked={allPlayers} onCheckedChange={setAllPlayers} />
                </div>

                {!allPlayers && (
                  <div className="pt-2 border-t border-border space-y-1.5">
                    {acceptedPlayers.length === 0 ? (
                      <p className="text-xs text-muted-foreground">Nenhum jogador aceito na mesa ainda.</p>
                    ) : (
                      acceptedPlayers.map((p) => (
                        <label key={p.player_id} className="flex items-center gap-2 text-xs cursor-pointer">
                          <Checkbox
                            checked={selectedRecipients.includes(p.player_id)}
                            onCheckedChange={() => toggleRecipient(p.player_id)}
                          />
                          <span>{p.profiles?.display_name ?? "Jogador"}</span>
                        </label>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isCreating || !title.trim() || (!allPlayers && selectedRecipients.length === 0)}
                  onClick={() => void submit(false)}
                >
                  {isCreating ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                  Salvar rascunho
                </Button>
                <Button
                  type="button"
                  disabled={isCreating || !title.trim() || (!allPlayers && selectedRecipients.length === 0)}
                  onClick={() => void submit(true)}
                >
                  {isCreating ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Send className="h-4 w-4 mr-1" />}
                  Criar e Revelar agora
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}