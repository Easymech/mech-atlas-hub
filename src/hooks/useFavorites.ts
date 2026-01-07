import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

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
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFavorites = async () => {
    if (!user) return;
    
    setIsLoading(true);
    const { data, error } = await supabase
      .from("favorites")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching favorites:", error);
    } else {
      setFavorites(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchFavorites();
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
      description: "Item salvo com sucesso!",
    });
    await fetchFavorites();
    return true;
  };

  const removeFavorite = async (contentType: string, contentId: string) => {
    if (!user) return false;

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
    addFavorite,
    removeFavorite,
    isFavorite,
    refetch: fetchFavorites,
  };
}
