import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/hooks/useAuth";
import { fetchPublicProfilesMap } from "@/lib/publicProfiles";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlimerAvatar } from "@/components/GlimerAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Compass, Users, Monitor, Gamepad2, Calendar, Clock, ScrollText, X, MessageCircle, IdCard } from "lucide-react";
import { ReportTableButton } from "@/components/ReportTableButton";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useUnreadMesaCounts } from "@/hooks/useUnreadMesaChat";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CharacterSheetsDialog } from "@/components/CharacterSheetsDialog";

type AppRow = {
  id: string;
  status: string;
  created_at: string;
  table_id: string;
  tables: {
    id: string;
    title: string;
    system: string;
    theme: string;
    platform: string;
    duration: string;
    max_players: number;
    status: string;
    master_id: string;
    profiles: { id: string; display_name: string | null; avatar_url: string | null } | null;
  } | null;
};

const MinhasAventuras = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [sheetsTable, setSheetsTable] = useState<{ id: string; title: string } | null>(null);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["my-adventures", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("table_applications")
        .select(
          "id, status, created_at, table_id, tables(id, title, system, theme, platform, duration, max_players, status, master_id)"
        )
        .eq("player_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const rows = (data ?? []) as unknown as AppRow[];
      const profilesMap = await fetchPublicProfilesMap(rows.map((r) => r.tables?.master_id));
      return rows.map((r) => ({
        ...r,
        tables: r.tables ? { ...r.tables, profiles: profilesMap.get(r.tables.master_id) ?? null } : null,
      }));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (applicationId: string) => {
      const { error } = await supabase
        .from("table_applications")
        .delete()
        .eq("id", applicationId)
        .eq("player_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-adventures", user?.id] });
      toast({
        title: "Candidatura retirada",
        description: "Você pode se candidatar novamente quando quiser.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao cancelar",
        description: err?.message ?? "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const tableIds = (applications ?? []).map((a) => a.table_id);

  const { data: nextSessions } = useQuery({
    queryKey: ["next-sessions", tableIds.join(",")],
    enabled: tableIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("session_logs")
        .select("table_id, session_date, title")
        .in("table_id", tableIds)
        .gte("session_date", new Date().toISOString().split("T")[0])
        .order("session_date", { ascending: true });
      if (error) throw error;
      const map: Record<string, { date: string; title: string }> = {};
      (data ?? []).forEach((s: any) => {
        if (!map[s.table_id]) map[s.table_id] = { date: s.session_date, title: s.title };
      });
      return map;
    },
  });

  const apps = applications ?? [];
  const inProgress = apps.filter((a) => a.status === "accepted" && a.tables?.status !== "closed");
  const pending = apps.filter((a) => a.status === "pending");
  const history = apps.filter(
    (a) =>
      a.status === "rejected" ||
      a.tables?.status === "closed" ||
      a.tables?.status === "finished"
  );

  // Contador de mensagens não lidas no chat — apenas para mesas em andamento.
  const inProgressTableIds = inProgress.map((a) => a.table_id);
  const { data: unreadCounts } = useUnreadMesaCounts(inProgressTableIds);

  const isEmpty = !isLoading && apps.length === 0;

  const renderCard = (app: AppRow, kind: "in_progress" | "pending" | "history") => {
    const t = app.tables;
    if (!t) return null;
    const masterName = t.profiles?.display_name || "Mestre";
    const initials = masterName.slice(0, 2).toUpperCase();
    const nextSession = nextSessions?.[t.id];
    const unread = kind === "in_progress" ? unreadCounts?.[t.id] ?? 0 : 0;

    return (
      <Card key={app.id} className="bg-card border-border hover:border-primary/50 transition-mystical">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg leading-tight">{t.title}</CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <GlimerAvatar
                  userId={t.profiles?.id ?? t.master_id}
                  fallbackText={initials}
                  label={masterName}
                  className="h-6 w-6"
                />
                <button
                  className="text-sm text-muted-foreground hover:text-primary transition-colors truncate"
                  onClick={() => t.profiles?.id && navigate(`/dashboard/perfil/${t.profiles.id}`)}
                >
                  {masterName}
                </button>
              </div>
            </div>
            {kind === "pending" && (
              <Badge variant="secondary" className="shrink-0">
                Aguardando resposta
              </Badge>
            )}
            {kind === "history" && app.status === "rejected" && (
              <Badge variant="destructive" className="shrink-0">
                Recusado
              </Badge>
            )}
            {kind === "history" && app.status !== "rejected" && (
              <Badge variant="outline" className="shrink-0">
                Finalizado
              </Badge>
            )}
            {kind === "in_progress" && (
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge className="bg-primary/20 text-primary border-primary/30">
                  Em andamento
                </Badge>
                {unread > 0 && (
                  <Badge
                    variant="destructive"
                    className="gap-1 animate-pulse"
                    aria-label={`${unread} mensagens não lidas no chat`}
                  >
                    <MessageCircle className="h-3 w-3" />
                    {unread > 99 ? "99+" : unread}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="gap-1">
              <Gamepad2 className="h-3 w-3" /> {t.system}
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Monitor className="h-3 w-3" /> {t.platform}
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Clock className="h-3 w-3" /> {t.duration}
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Users className="h-3 w-3" /> {t.max_players}
            </Badge>
          </div>

          {kind === "in_progress" && nextSession && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <Calendar className="h-4 w-4" />
              <span>
                Próxima sessão:{" "}
                {new Date(nextSession.date).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "short",
                })}
              </span>
            </div>
          )}

          {kind === "pending" && (
            <p className="text-xs text-muted-foreground">
              Candidatura enviada em{" "}
              {new Date(app.created_at).toLocaleDateString("pt-BR")}
            </p>
          )}

          <div className="pt-2 space-y-2">
            {kind === "in_progress" ? (
              <div className="grid grid-cols-2 gap-2">
                <Button className="w-full" onClick={() => navigate(`/dashboard/mesa/${t.id}`)}>
                  Ver mesa
                </Button>
                <Button variant="outline" className="w-full gap-2" onClick={() => setSheetsTable({ id: t.id, title: t.title })}>
                  <IdCard className="h-4 w-4" /> Fichas
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate(`/dashboard/mesa/${t.id}/detalhes`)}
              >
                Ver detalhes
              </Button>
            )}
            {t.master_id !== user?.id && (
              <ReportTableButton
                tableId={t.id}
                tableTitle={t.title}
                variant="menu-item"
                className="w-full text-muted-foreground hover:text-destructive"
              />
            )}
            {kind === "pending" && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={cancelMutation.isPending}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Retirar candidatura
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Retirar candidatura?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Sua candidatura para "{t.title}" será removida e o mestre não a verá mais.
                      Você poderá se candidatar novamente quando quiser, se ainda houver vagas.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Voltar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => cancelMutation.mutate(app.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Sim, retirar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderSection = (
    title: string,
    icon: React.ReactNode,
    items: AppRow[],
    kind: "in_progress" | "pending" | "history",
    emptyMsg: string
  ) => (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-xl font-bold">{title}</h2>
        <Badge variant="secondary" className="ml-1">
          {items.length}
        </Badge>
      </div>
      {items.length === 0 ? (
        <Card className="bg-muted/20 border-dashed">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            {emptyMsg}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => renderCard(a, kind))}
        </div>
      )}
    </section>
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold glow-gold">Minhas Aventuras</h1>
          <p className="text-muted-foreground mt-2">
            Acompanhe suas mesas, candidaturas e histórico
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-56 w-full" />
            ))}
          </div>
        ) : isEmpty ? (
          <Card className="bg-card border-border">
            <CardContent className="py-16 flex flex-col items-center text-center gap-4">
              <ScrollText className="h-12 w-12 text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold">Nenhuma aventura por aqui ainda</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Você ainda não participa de nenhuma aventura.
                </p>
              </div>
              <Button onClick={() => navigate("/dashboard/explorar")} className="gap-2">
                <Compass className="h-4 w-4" />
                Explorar mesas
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {renderSection(
              "Em andamento",
              <Gamepad2 className="h-5 w-5 text-primary" />,
              inProgress,
              "in_progress",
              "Você ainda não foi aceito em nenhuma mesa."
            )}
            {renderSection(
              "Pendentes",
              <Clock className="h-5 w-5 text-secondary" />,
              pending,
              "pending",
              "Nenhuma candidatura aguardando resposta."
            )}
            {renderSection(
              "Histórico",
              <ScrollText className="h-5 w-5 text-muted-foreground" />,
              history,
              "history",
              "Nenhuma mesa no histórico."
            )}
          </>
        )}
      </div>
      {sheetsTable && (
        <CharacterSheetsDialog
          open={!!sheetsTable}
          onOpenChange={(nextOpen) => !nextOpen && setSheetsTable(null)}
          tableId={sheetsTable.id}
          tableTitle={sheetsTable.title}
          canEditOwnSheet
        />
      )}
    </DashboardLayout>
  );
};

export default MinhasAventuras;