import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, MessageSquare, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { fetchPublicProfilesMap } from "@/lib/publicProfiles";
import { GlimerAvatar } from "@/components/GlimerAvatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { LoreKind } from "@/components/worldbuilding/LoreDetailDialog";

const MAX_COMMENT_LENGTH = 1000;

interface LoreLikeRow {
  id: string;
  user_id: string;
  created_at: string;
}

interface LoreCommentRow {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
}

interface Props {
  tableId: string;
  loreKind: LoreKind;
  loreId: string;
  isMaster?: boolean;
}

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function formatCommentDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormatter.format(date);
}

function formatLikersSummary(names: string[]) {
  if (names.length === 0) return "";
  if (names.length === 1) return `Curtido por ${names[0]}`;
  if (names.length === 2) return `Curtido por ${names[0]} e ${names[1]}`;
  return `Curtido por ${names[0]}, ${names[1]} e mais ${names.length - 2}`;
}

export function LoreInteractions({ tableId, loreKind, loreId, isMaster = false }: Props) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const [togglingLike, setTogglingLike] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setDraft("");
  }, [loreKind, loreId]);

  const queryKey = ["lore_interactions", tableId, loreKind, loreId];

  const { data, isLoading } = useQuery({
    queryKey,
    enabled: Boolean(tableId && loreId),
    queryFn: async () => {
      const [likesRes, commentsRes] = await Promise.all([
        (supabase as any)
          .from("lore_likes")
          .select("id, user_id, created_at")
          .eq("table_id", tableId)
          .eq("lore_kind", loreKind)
          .eq("lore_id", loreId)
          .order("created_at", { ascending: true }),
        (supabase as any)
          .from("lore_comments")
          .select("id, user_id, content, created_at")
          .eq("table_id", tableId)
          .eq("lore_kind", loreKind)
          .eq("lore_id", loreId)
          .order("created_at", { ascending: true }),
      ]);

      if (likesRes.error) throw likesRes.error;
      if (commentsRes.error) throw commentsRes.error;

      const likes = (likesRes.data ?? []) as LoreLikeRow[];
      const comments = (commentsRes.data ?? []) as LoreCommentRow[];

      const userIds = [
        ...likes.map((l) => l.user_id),
        ...comments.map((c) => c.user_id),
      ];
      const profilesMap = await fetchPublicProfilesMap(userIds);

      return { likes, comments, profilesMap };
    },
  });

  const likes = data?.likes ?? [];
  const comments = data?.comments ?? [];
  const profilesMap = data?.profilesMap;

  const myLike = useMemo(
    () => (user ? likes.find((l) => l.user_id === user.id) ?? null : null),
    [likes, user]
  );

  const likerNames = useMemo(
    () =>
      likes.map(
        (l) => profilesMap?.get(l.user_id)?.display_name?.trim() || "Aventureiro"
      ),
    [likes, profilesMap]
  );

  const toggleLike = async () => {
    if (!user || togglingLike) return;
    setTogglingLike(true);
    try {
      if (myLike) {
        const { error } = await (supabase as any)
          .from("lore_likes")
          .delete()
          .eq("id", myLike.id);
        if (error) throw error;
      } else {
        const { error } = await (supabase as any).from("lore_likes").insert({
          table_id: tableId,
          lore_kind: loreKind,
          lore_id: loreId,
          user_id: user.id,
        });
        if (error) throw error;
      }
      await qc.invalidateQueries({ queryKey });
    } catch (err: any) {
      toast({
        title: "Não foi possível atualizar a curtida",
        description: err?.message ?? "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setTogglingLike(false);
    }
  };

  const submitComment = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user || submitting) return;
    const content = draft.trim();
    if (!content) return;
    if (content.length > MAX_COMMENT_LENGTH) {
      toast({
        title: "Comentário muito longo",
        description: `Use no máximo ${MAX_COMMENT_LENGTH} caracteres.`,
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await (supabase as any).from("lore_comments").insert({
        table_id: tableId,
        lore_kind: loreKind,
        lore_id: loreId,
        user_id: user.id,
        content,
      });
      if (error) throw error;
      setDraft("");
      await qc.invalidateQueries({ queryKey });
    } catch (err: any) {
      toast({
        title: "Erro ao enviar comentário",
        description: err?.message ?? "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!user || deletingId) return;
    setDeletingId(commentId);
    try {
      const { error } = await (supabase as any)
        .from("lore_comments")
        .delete()
        .eq("id", commentId);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey });
    } catch (err: any) {
      toast({
        title: "Erro ao remover comentário",
        description: err?.message ?? "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const trimmedLength = draft.trim().length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            type="button"
            size="sm"
            variant={myLike ? "secondary" : "outline"}
            disabled={!user || togglingLike}
            onClick={toggleLike}
            aria-pressed={Boolean(myLike)}
            className={
              myLike
                ? "gap-1.5 border border-primary/40 bg-primary/15 text-primary hover:bg-primary/20"
                : "gap-1.5"
            }
          >
            <Heart className={`h-4 w-4 ${myLike ? "fill-primary text-primary" : ""}`} />
            <span>{myLike ? "Curtido" : "Curtir"}</span>
            <span className="font-mono text-xs opacity-80">({likes.length})</span>
          </Button>
          {likerNames.length > 0 && (
            <span className="text-xs text-muted-foreground truncate">
              {formatLikersSummary(likerNames)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>
            {comments.length} {comments.length === 1 ? "comentário" : "comentários"}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Carregando interações...
          </div>
        ) : comments.length === 0 ? (
          <p className="text-xs text-muted-foreground italic py-1">
            Nenhum comentário ainda. Seja o primeiro a comentar!
          </p>
        ) : (
          <ul className="space-y-2.5">
            {comments.map((comment) => {
              const authorName =
                profilesMap?.get(comment.user_id)?.display_name?.trim() || "Aventureiro";
              const initials = authorName.slice(0, 2).toUpperCase();
              const canDelete = Boolean(user && (comment.user_id === user.id || isMaster));
              return (
                <li
                  key={comment.id}
                  className="flex items-start gap-2.5 rounded-md border border-border/70 bg-muted/20 p-3"
                >
                  <GlimerAvatar
                    userId={comment.user_id}
                    fallbackText={initials}
                    className="h-8 w-8 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold truncate">{authorName}</span>
                        <span className="text-[11px] text-muted-foreground shrink-0">
                          {formatCommentDate(comment.created_at)}
                        </span>
                      </div>
                      {canDelete && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                          disabled={deletingId === comment.id}
                          onClick={() => deleteComment(comment.id)}
                          aria-label="Excluir comentário"
                        >
                          {deletingId === comment.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <form onSubmit={submitComment} className="space-y-2 pt-1">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                submitComment();
              }
            }}
            placeholder="Escreva um comentário sobre este item..."
            rows={2}
            maxLength={MAX_COMMENT_LENGTH}
            disabled={!user || submitting}
            className="bg-background/60 text-sm resize-none"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">
              {draft.length > 800
                ? `${draft.length}/${MAX_COMMENT_LENGTH}`
                : "Ctrl+Enter para enviar"}
            </span>
            <Button
              type="submit"
              size="sm"
              disabled={!user || submitting || trimmedLength === 0}
              className="gap-1.5"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Comentar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}