import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getOfflineFavorites, saveOfflineFavorites } from "@/lib/offline/offlineStore";

export interface Favorite {
  id: string;
  content_type: string;
  content_id: string;
  content_title: string;
  content_description: string | null;
  content_image: string | null;
  created_at: string;
}

export function useFavorites() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [favorites, setFavorites] = useState<Favorite[]>(() => getOfflineFavorites());
  const [isFromCache, setIsFromCache] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFavorites = async () => {
    if (!user) return;

    // Offline: keep serving the locally cached copy.
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setFavorites(getOfflineFavorites());
      setIsFromCache(true);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from("favorites")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching favorites:", error);
      setFavorites(getOfflineFavorites());
      setIsFromCache(true);
    } else {
      setFavorites(data || []);
      setIsFromCache(false);
      saveOfflineFavorites(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  // Re-sync as soon as connectivity comes back.
  useEffect(() => {
    const onOnline = () => fetchFavorites();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [user]);

  const addFavorite = async (
    contentType: string,
    contentId: string,
    contentTitle: string,
    contentDescription?: string,
    contentImage?: string
  ) => {
    if (!user) {
      toast({
        title: "Faça login",
        description: "Você precisa estar logado para salvar favoritos.",
        variant: "destructive",
      });
      return false;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast({
        title: "Sem internet",
        description: "Conecte-se para salvar novos favoritos. Os já salvos continuam disponíveis.",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase.from("favorites").insert({
      user_id: user.id,
      content_type: contentType,
      content_id: contentId,
      content_title: contentTitle,
      content_description: contentDescription,
      content_image: contentImage,
    });

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Já está nos favoritos",
          description: "Este item já foi adicionado aos seus favoritos.",
        });
      } else {
        console.error("Error adding favorite:", error);
        toast({
          title: "Erro",
          description: "Não foi possível adicionar aos favoritos.",
          variant: "destructive",
        });
      }
      return false;
    }

    toast({
      title: "Adicionado aos favoritos",
      description: "Salvo também no dispositivo para uso offline.",
    });
    await fetchFavorites();
    return true;
  };

  const removeFavorite = async (contentType: string, contentId: string) => {
    if (!user) return false;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast({
        title: "Sem internet",
        description: "Não é possível remover favoritos offline.",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("content_type", contentType)
      .eq("content_id", contentId);

    if (error) {
      console.error("Error removing favorite:", error);
      toast({
        title: "Erro",
        description: "Não foi possível remover dos favoritos.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Removido dos favoritos",
      description: "Item removido com sucesso!",
    });
    await fetchFavorites();
    return true;
  };

  const isFavorite = (contentType: string, contentId: string) => {
    return favorites.some(
      (f) => f.content_type === contentType && f.content_id === contentId
    );
  };

  return {
    favorites,
    isLoading,
    isFromCache,
    addFavorite,
    removeFavorite,
    isFavorite,
    refetch: fetchFavorites,
  };
}
