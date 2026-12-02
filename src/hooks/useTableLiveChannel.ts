import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface LivePayload {
  scope?: "dice" | "combat" | "handouts";
  revealed_id?: string | null;
}

/**
 * Subscribes once per table to the private `table:<tableId>` Realtime doorbell.
 * Invalidates the affected live-session queries without transmitting secrets over Realtime.
 */
export function useTableLiveChannel(
  tableId: string | undefined,
  onHandoutRevealed?: (handoutId: string) => void
) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const onRevealedRef = useRef(onHandoutRevealed);
  onRevealedRef.current = onHandoutRevealed;

  useEffect(() => {
    if (!tableId || !user) return;

    let hasSubscribedOnce = false;
    const timers = new Map<string, ReturnType<typeof setTimeout>>();

    const scheduleInvalidate = (key: readonly unknown[], bucket: string) => {
      if (timers.has(bucket)) return;
      timers.set(
        bucket,
        setTimeout(() => {
          timers.delete(bucket);
          qc.invalidateQueries({ queryKey: key });
        }, 120)
      );
    };

    const refetchIfStale = (key: readonly unknown[]) => {
      const state = qc.getQueryState(key);
      if (!state) return;
      const stale = Date.now() - state.dataUpdatedAt > 10_000;
      if (stale && state.fetchStatus !== "fetching") {
        qc.invalidateQueries({ queryKey: key });
      }
    };

    const channel = supabase
      .channel(`table:${tableId}`, { config: { private: true } })
      .on("broadcast", { event: "live_update" }, ({ payload }) => {
        const data = (payload ?? {}) as LivePayload;
        if (data.scope === "dice") {
          scheduleInvalidate(["table_dice_rolls", tableId], "dice");
        } else if (data.scope === "combat") {
          scheduleInvalidate(["combat_tracker", tableId], "combat_tracker");
          scheduleInvalidate(["combat_entries", tableId], "combat_entries");
        } else if (data.scope === "handouts") {
          scheduleInvalidate(["table_handouts", tableId], "handouts");
          if (data.revealed_id) {
            onRevealedRef.current?.(data.revealed_id);
          }
        }
      })
      .subscribe((status) => {
        if (status !== "SUBSCRIBED") return;
        const keys = [
          ["table_dice_rolls", tableId],
          ["combat_tracker", tableId],
          ["combat_entries", tableId],
          ["table_handouts", tableId],
        ] as const;
        if (hasSubscribedOnce) {
          keys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
        } else {
          hasSubscribedOnce = true;
          keys.forEach((k) => refetchIfStale(k));
        }
      });

    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
      supabase.removeChannel(channel);
    };
  }, [tableId, user?.id, qc]);
}