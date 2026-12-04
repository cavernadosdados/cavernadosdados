import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { fetchPublicProfilesMap } from "@/lib/publicProfiles";
import {
  type CritKind,
  type RollTermResult,
  parseDiceFormula,
  playDiceSound,
  translateDiceRpcError,
} from "@/lib/dice";

export interface TableDiceRoll {
  id: string;
  table_id: string;
  user_id: string;
  formula: string | null;
  results: { terms: RollTermResult[] } | null;
  total: number | null;
  is_secret: boolean;
  is_masked: boolean;
  crit: CritKind;
  created_at: string;
  author?: {
    display_name: string | null;
    avatar_url: string | null;
  } | null;
}

export function useDiceRolls(tableId: string | undefined) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const queryKey = ["table_dice_rolls", tableId];
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    seenIdsRef.current = new Set();
    initializedRef.current = false;
    setFreshIds(new Set());
  }, [tableId]);

  const rollsQuery = useQuery({
    queryKey: [...queryKey, user?.id],
    enabled: !!tableId && !!user,
    queryFn: async (): Promise<TableDiceRoll[]> => {
      if (!tableId) return [];
      const { data, error } = await supabase.rpc("get_table_dice_rolls", {
        _table_id: tableId,
        _limit: 200,
      });
      if (error) throw error;

      const rows = (data ?? []) as Array<{
        id: string;
        table_id: string;
        user_id: string;
        formula: string | null;
        results: unknown;
        total: number | null;
        is_secret: boolean;
        is_masked: boolean;
        crit: string | null;
        created_at: string;
      }>;

      if (rows.length === 0) return [];

      const ids = Array.from(new Set(rows.map((r) => r.user_id)));
      const map = await fetchPublicProfilesMap(ids);

      return rows
        .slice()
        .reverse()
        .map((r) => ({
          ...r,
          results:
            r.results && typeof r.results === "object"
              ? (r.results as { terms: RollTermResult[] })
              : null,
          crit: r.crit === "crit_success" || r.crit === "crit_fail" ? r.crit : null,
          author: map.get(r.user_id) ?? null,
        }));
    },
  });

  // Play sound & trigger mystical animation when genuinely new rolls arrive
  useEffect(() => {
    const list = rollsQuery.data;
    if (!list) return;

    if (!initializedRef.current) {
      list.forEach((r) => seenIdsRef.current.add(r.id));
      initializedRef.current = true;
      return;
    }

    const newlyArrived: string[] = [];
    for (const r of list) {
      if (!seenIdsRef.current.has(r.id)) {
        seenIdsRef.current.add(r.id);
        newlyArrived.push(r.id);
      }
    }
    if (newlyArrived.length === 0) return;

    playDiceSound();
    setFreshIds((prev) => {
      const next = new Set(prev);
      newlyArrived.forEach((id) => next.add(id));
      return next;
    });

    const timer = setTimeout(() => {
      setFreshIds((prev) => {
        const next = new Set(prev);
        newlyArrived.forEach((id) => next.delete(id));
        return next;
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, [rollsQuery.data]);

  const rollMutation = useMutation({
    mutationFn: async ({ formula, isSecret }: { formula: string; isSecret: boolean }) => {
      if (!tableId || !user) throw new Error("not_ready");
      const parsed = parseDiceFormula(formula);
      if ("error" in parsed) throw new Error(`CLIENT:${parsed.error}`);

      const { data, error } = await supabase.rpc("roll_dice", {
        _table_id: tableId,
        _formula: parsed.formula,
        _is_secret: isSecret,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
    },
    onError: (err: unknown) => {
      const raw = err && typeof err === "object" && "message" in err ? String(err.message) : String(err ?? "");
      const description = raw.startsWith("CLIENT:")
        ? raw.slice("CLIENT:".length)
        : translateDiceRpcError(raw);
      toast({ title: "Rolagem inválida", description, variant: "destructive" });
    },
  });

  return {
    rolls: rollsQuery.data ?? [],
    isLoading: rollsQuery.isLoading,
    freshIds,
    roll: (formula: string, isSecret = false) =>
      rollMutation.mutateAsync({ formula, isSecret }),
    isRolling: rollMutation.isPending,
  };
}