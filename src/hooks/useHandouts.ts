import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { type FogMask, normalizeFogMask, DEFAULT_FOG_MASK } from "@/lib/handoutFog";
import { renderFogImage } from "@/lib/fogImage";

export type HandoutKind = "letter" | "image" | "map" | "riddle";

export interface HandoutItem {
  id: string;
  table_id: string;
  created_by: string;
  kind: HandoutKind;
  title: string;
  body: string | null;
  image_path: string | null;
  signed_url: string | null;
  fog_enabled: boolean;
  fog_mask: FogMask;
  recipients: string[] | null;
  revealed_at: string | null;
  created_at: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function useHandouts(tableId: string | undefined, isMaster: boolean) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const queryKey = ["table_handouts", tableId];

  const handoutsQuery = useQuery({
    queryKey: [...queryKey, user?.id, isMaster],
    enabled: !!tableId && !!user,
    queryFn: async (): Promise<HandoutItem[]> => {
      if (!tableId) return [];
      const { data, error } = await supabase
        .from("handouts")
        .select("*")
        .eq("table_id", tableId)
        .order("created_at", { ascending: false });
      if (error) throw error;

      const rows = data ?? [];
      const getImagePath = (r: typeof rows[number]) => {
        const mask = normalizeFogMask(r.fog_mask);
        return isMaster && r.fog_enabled && mask.source_path ? mask.source_path : r.image_path;
      };
      const paths = rows.map(getImagePath).filter((p): p is string => !!p);
      const signedMap = new Map<string, string>();

      if (paths.length > 0) {
        const { data: signedList } = await supabase.storage
          .from("handouts")
          .createSignedUrls(paths, 3600);
        for (const item of signedList ?? []) {
          if (item.path && item.signedUrl) {
            signedMap.set(item.path, item.signedUrl);
          }
        }
      }

      return rows.map((r) => ({
        id: r.id,
        table_id: r.table_id,
        created_by: r.created_by,
        kind: r.kind as HandoutKind,
        title: r.title,
        body: r.body,
        image_path: r.image_path,
        signed_url: getImagePath(r) ? (signedMap.get(getImagePath(r) ?? "") ?? null) : null,
        fog_enabled: r.fog_enabled,
        fog_mask: normalizeFogMask(r.fog_mask),
        recipients: r.recipients,
        revealed_at: r.revealed_at,
        created_at: r.created_at,
      }));
    },
  });

  const uploadAndModerateImage = async (file: File): Promise<string> => {
    if (!tableId || !isMaster) throw new Error("Apenas o mestre pode enviar imagens.");
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error("Formato inválido. Envie PNG, JPG, WebP ou GIF.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("A imagem deve ter no máximo 10 MB.");
    }

    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const path = `${tableId}/${crypto.randomUUID()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("handouts")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) throw upErr;

    const { data: signedData, error: signErr } = await supabase.storage
      .from("handouts")
      .createSignedUrl(path, 120);

    if (signErr || !signedData?.signedUrl) {
      await supabase.storage.from("handouts").remove([path]);
      throw new Error("Não foi possível validar a imagem enviada.");
    }

    const { data: modData, error: modErr } = await supabase.functions.invoke("moderate-image", {
      body: { imageUrl: signedData.signedUrl },
    });

    if (modErr) {
      await supabase.storage.from("handouts").remove([path]);
      throw new Error("Não foi possível verificar a segurança da imagem agora. Tente novamente.");
    }
    if (!modData?.safe) {
      await supabase.storage.from("handouts").remove([path]);
      throw new Error(
        "A imagem selecionada não cumpre nossas diretrizes de segurança (Conteúdo impróprio detectado)."
      );
    }

    return path;
  };

  const createMutation = useMutation({
    mutationFn: async (input: {
      kind: HandoutKind;
      title: string;
      body: string;
      imageFile: File | null;
      fogEnabled: boolean;
      recipients: string[] | null;
      revealNow: boolean;
    }) => {
      if (!tableId || !user || !isMaster) throw new Error("Apenas o mestre pode criar pistas.");
      const title = input.title.trim();
      if (!title || title.length > 120) throw new Error("Informe um título entre 1 e 120 caracteres.");

      let imagePath: string | null = null;
      let fogMask: FogMask = { ...DEFAULT_FOG_MASK, revealed: [] };
      let sourcePath: string | null = null;
      if (input.imageFile) {
        imagePath = await uploadAndModerateImage(input.imageFile);
        if (input.kind === "map" && input.fogEnabled) {
          sourcePath = imagePath;
          fogMask = { ...fogMask, source_path: sourcePath };
          const obscured = await renderFogImage(input.imageFile, fogMask);
          const derivativePath = `${tableId}/${crypto.randomUUID()}.png`;
          const { error: renderError } = await supabase.storage.from("handouts").upload(derivativePath, obscured, { contentType: "image/png" });
          if (renderError) {
            await supabase.storage.from("handouts").remove([sourcePath]);
            throw renderError;
          }
          imagePath = derivativePath;
        }
      }

      const { data, error } = await supabase
        .from("handouts")
        .insert({
          table_id: tableId,
          created_by: user.id,
          kind: input.kind,
          title,
          body: input.body.trim() || null,
          image_path: imagePath,
          fog_enabled: input.kind === "map" && input.fogEnabled && !!imagePath,
          fog_mask: { ...fogMask },
          recipients: input.recipients && input.recipients.length > 0 ? input.recipients : null,
          revealed_at: null,
        })
        .select("id")
        .single();

      if (error) {
        if (imagePath) await supabase.storage.from("handouts").remove([imagePath]);
        if (sourcePath) await supabase.storage.from("handouts").remove([sourcePath]);
        throw error;
      }
      if (input.revealNow) {
        const { error: revealError } = await supabase.from("handouts").update({ revealed_at: new Date().toISOString() }).eq("id", data.id);
        if (revealError) throw revealError;
      }
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey });
      toast({
        title: vars.revealNow ? "Pista revelada aos jogadores!" : "Pista salva como rascunho",
      });
    },
    onError: (err: unknown) => {
      toast({
        title: "Erro ao criar pista",
        description: err instanceof Error ? err.message : "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const revealMutation = useMutation({
    mutationFn: async (handoutId: string) => {
      const { error } = await supabase
        .from("handouts")
        .update({ revealed_at: new Date().toISOString() })
        .eq("id", handoutId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: "Pista enviada na tela dos jogadores!" });
    },
  });

  const hideMutation = useMutation({
    mutationFn: async (handoutId: string) => {
      const { error } = await supabase
        .from("handouts")
        .update({ revealed_at: null })
        .eq("id", handoutId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: "Pista ocultada dos jogadores" });
    },
  });

  const updateFogMutation = useMutation({
    mutationFn: async ({ handoutId, fogMask }: { handoutId: string; fogMask: FogMask }) => {
      const handout = handoutsQuery.data?.find((h) => h.id === handoutId);
      const sourcePath = handout?.fog_mask.source_path;
      if (!isMaster || !sourcePath || !tableId) throw new Error("Mapa original indisponível.");
      const { data: source, error: downloadError } = await supabase.storage.from("handouts").download(sourcePath);
      if (downloadError || !source) throw downloadError ?? new Error("Mapa original indisponível.");
      const nextMask = { ...fogMask, source_path: sourcePath };
      const composite = await renderFogImage(source, nextMask);
      const nextPath = `${tableId}/${crypto.randomUUID()}.png`;
      const { error: uploadError } = await supabase.storage.from("handouts").upload(nextPath, composite, { contentType: "image/png" });
      if (uploadError) throw uploadError;
      const { error } = await supabase
        .from("handouts")
        .update({ fog_mask: { ...nextMask }, image_path: nextPath })
        .eq("id", handoutId);
      if (error) {
        await supabase.storage.from("handouts").remove([nextPath]);
        throw error;
      }
      if (handout?.image_path) await supabase.storage.from("handouts").remove([handout.image_path]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ id, imagePath }: { id: string; imagePath: string | null }) => {
      const sourcePath = handoutsQuery.data?.find((h) => h.id === id)?.fog_mask.source_path;
      const { error } = await supabase.from("handouts").delete().eq("id", id);
      if (error) throw error;
      if (imagePath) {
        await supabase.storage.from("handouts").remove([imagePath]);
      }
      if (sourcePath) await supabase.storage.from("handouts").remove([sourcePath]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: "Pista removida" });
    },
  });

  return {
    handouts: handoutsQuery.data ?? [],
    isLoading: handoutsQuery.isLoading,
    createHandout: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    revealHandout: revealMutation.mutate,
    hideHandout: hideMutation.mutate,
    updateFog: updateFogMutation.mutate,
    isSavingFog: updateFogMutation.isPending,
    deleteHandout: deleteMutation.mutate,
  };
}