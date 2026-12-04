import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import {
  type CombatEntryItem,
  parseSheetHp,
  sortCombatEntries,
  stepCombatTurn,
} from "@/lib/combat";

export interface CombatTrackerState {
  id: string;
  table_id: string;
  round: number;
  current_index: number;
  active: boolean;
}

export function useCombatTracker(tableId: string | undefined, isMaster: boolean) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const trackerKey = ["combat_tracker", tableId];
  const entriesKey = ["combat_entries", tableId];

  const trackerQuery = useQuery({
    queryKey: [...trackerKey, user?.id],
    enabled: !!tableId && !!user,
    queryFn: async (): Promise<CombatTrackerState | null> => {
      if (!tableId) return null;
      const { data, error } = await supabase
        .from("combat_trackers")
        .select("id, table_id, round, current_index, active")
        .eq("table_id", tableId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const entriesQuery = useQuery({
    queryKey: [...entriesKey, user?.id],
    enabled: !!tableId && !!user,
    queryFn: async (): Promise<CombatEntryItem[]> => {
      if (!tableId) return [];
      const { data, error } = await supabase.rpc("get_combat_entries", {
        _table_id: tableId,
      });
      if (error) throw error;
      return sortCombatEntries((data ?? []) as CombatEntryItem[]);
    },
  });

  const invalidateAll = async () => {
    // Persist full-list positions so hidden combatants cannot shift a player's highlighted turn.
    if (isMaster && tableId) {
      const { data, error } = await supabase.rpc("get_combat_entries", { _table_id: tableId });
      if (error) throw error;
      const sorted = sortCombatEntries((data ?? []) as CombatEntryItem[]);
      for (let i = 0; i < sorted.length; i++) {
        const entry = sorted[i];
        if (entry && entry.sort_order !== i) {
          const { error: updateError } = await supabase.from("combat_entries").update({ sort_order: i }).eq("id", entry.id);
          if (updateError) throw updateError;
        }
      }
    }
    qc.invalidateQueries({ queryKey: trackerKey });
    qc.invalidateQueries({ queryKey: entriesKey });
  };

  const ensureTracker = async (): Promise<CombatTrackerState> => {
    if (!tableId) throw new Error("Mesa inválida");
    if (trackerQuery.data) return trackerQuery.data;
    const { data, error } = await supabase
      .from("combat_trackers")
      .upsert(
        { table_id: tableId, round: 1, current_index: 0, active: true },
        { onConflict: "table_id" }
      )
      .select("id, table_id, round, current_index, active")
      .single();
    if (error) throw error;
    return data;
  };

  const addEntryMutation = useMutation({
    mutationFn: async (input: {
      name: string;
      initiative: number;
      hp: number | null;
      maxHp: number | null;
      isHidden: boolean;
      isPlayer?: boolean;
      sheetId?: string | null;
    }) => {
      if (!isMaster || !tableId) throw new Error("Apenas o mestre pode editar o combate.");
      const trimmed = input.name.trim();
      if (!trimmed || trimmed.length > 80) throw new Error("Informe um nome entre 1 e 80 caracteres.");
      const tracker = await ensureTracker();
      const { error } = await supabase.from("combat_entries").insert({
        tracker_id: tracker.id,
        table_id: tableId,
        name: trimmed,
        initiative: Math.max(-100, Math.min(999, Math.round(input.initiative))),
        hp: input.hp,
        max_hp: input.maxHp,
        is_hidden: input.isHidden,
        is_player: input.isPlayer ?? false,
        sheet_id: input.sheetId ?? null,
        sort_order: (entriesQuery.data?.length ?? 0),
      });
      if (error) throw error;
      if (!tracker.active) {
        await supabase.from("combat_trackers").update({ active: true }).eq("id", tracker.id);
      }
    },
    onSuccess: invalidateAll,
    onError: (err: unknown) => {
      toast({
        title: "Erro ao adicionar combatente",
        description: err instanceof Error ? err.message : "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const importSheetsMutation = useMutation({
    mutationFn: async () => {
      if (!isMaster || !tableId) throw new Error("Apenas o mestre pode importar fichas.");
      const tracker = await ensureTracker();
      const { data: sheets, error } = await supabase
        .from("character_sheets")
        .select("id, character_name, health")
        .eq("table_id", tableId);
      if (error) throw error;
      const list = sheets ?? [];
      if (list.length === 0) {
        throw new Error("Nenhuma ficha cadastrada nesta mesa ainda.");
      }

      const existingSheetIds = new Set(
        (entriesQuery.data ?? []).map((e) => e.sheet_id).filter(Boolean)
      );
      const toInsert = list
        .filter((s) => !existingSheetIds.has(s.id))
        .map((s, idx) => {
          const { hp, maxHp } = parseSheetHp(s.health);
          return {
            tracker_id: tracker.id,
            table_id: tableId,
            name: s.character_name.slice(0, 80),
            initiative: 0,
            hp,
            max_hp: maxHp,
            is_hidden: false,
            is_player: true,
            sheet_id: s.id,
            sort_order: (entriesQuery.data?.length ?? 0) + idx + 1,
          };
        });

      if (toInsert.length === 0) {
        toast({ title: "Fichas já estão na lista", description: "Todos os personagens já foram importados." });
        return 0;
      }

      const { error: insErr } = await supabase.from("combat_entries").insert(toInsert);
      if (insErr) throw insErr;
      if (!tracker.active) {
        await supabase.from("combat_trackers").update({ active: true }).eq("id", tracker.id);
      }
      return toInsert.length;
    },
    onSuccess: async (count) => {
      await invalidateAll();
      if (count && count > 0) {
        toast({ title: `${count} personagem(ns) importado(s)`, description: "Defina a iniciativa de cada um." });
      }
    },
    onError: (err: unknown) => {
      toast({
        title: "Não foi possível importar fichas",
        description: err instanceof Error ? err.message : "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateEntryMutation = useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<{
        initiative: number;
        hp: number | null;
        max_hp: number | null;
        is_hidden: boolean;
        conditions: string[];
      }>;
    }) => {
      const { error } = await supabase.from("combat_entries").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidateAll,
  });

  const deleteEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("combat_entries").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidateAll,
  });

  const stepTurnMutation = useMutation({
    mutationFn: async (direction: 1 | -1) => {
      const tracker = trackerQuery.data;
      const entries = entriesQuery.data ?? [];
      if (!tracker || entries.length === 0) return;
      const next = stepCombatTurn(tracker.round, tracker.current_index, entries.length, direction);
      const { error } = await supabase
        .from("combat_trackers")
        .update({ round: next.round, current_index: next.currentIndex, active: true })
        .eq("id", tracker.id);
      if (error) throw error;
    },
    onSuccess: invalidateAll,
  });

  const endCombatMutation = useMutation({
    mutationFn: async () => {
      const tracker = trackerQuery.data;
      if (!tracker) return;
      const { error: delErr } = await supabase
        .from("combat_entries")
        .delete()
        .eq("tracker_id", tracker.id);
      if (delErr) throw delErr;
      const { error } = await supabase
        .from("combat_trackers")
        .update({ round: 1, current_index: 0, active: false })
        .eq("id", tracker.id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAll();
      toast({ title: "Combate encerrado", description: "Iniciativa e rodadas foram reiniciadas." });
    },
  });

  return {
    tracker: trackerQuery.data ?? null,
    entries: entriesQuery.data ?? [],
    isLoading: trackerQuery.isLoading || entriesQuery.isLoading,
    addEntry: addEntryMutation.mutateAsync,
    isAdding: addEntryMutation.isPending,
    importSheets: importSheetsMutation.mutateAsync,
    isImporting: importSheetsMutation.isPending,
    updateEntry: updateEntryMutation.mutate,
    deleteEntry: deleteEntryMutation.mutate,
    stepTurn: stepTurnMutation.mutate,
    isStepping: stepTurnMutation.isPending,
    endCombat: endCombatMutation.mutate,
    isEnding: endCombatMutation.isPending,
  };
}