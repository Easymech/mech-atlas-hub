import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wrench, Loader2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function RedefinirSenha() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash;
    const isRecoveryLink = hash.includes("type=recovery");
    const hasError = hash.includes("error=");

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });

    if (hasError) setInvalid(true);
    else if (isRecoveryLink) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) setReady(true);
      });
    } else {
      // Opened without a recovery link
      const t = setTimeout(() => setInvalid((prev) => prev || !ready), 1500);
      return () => {
        clearTimeout(t);
        subscription.unsubscribe();
      };
    }
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast({ title: "Senha muito curta", description: "Use pelo menos 8 caracteres.", variant: "destructive" });
      return;
    }
    if (password !== confirm) {
      toast({ title: "As senhas não coincidem", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setIsLoading(false);
    if (error) {
      toast({ title: "Não foi possível alterar a senha", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Senha alterada", description: "Sua nova senha já está valendo." });
    navigate("/minha-conta");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Wrench className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <span className="font-bold text-2xl text-foreground">MecTech</span>
            <span className="text-primary font-bold text-2xl">Pro</span>
          </div>
        </Link>

        <div className="bg-card border border-border rounded-xl p-8 shadow-xl">
          <div className="text-center mb-6">
            <KeyRound className="w-10 h-10 text-primary mx-auto mb-3" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Criar nova senha</h1>
          </div>

          {invalid && !ready ? (
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Link inválido ou expirado. Solicite um novo link de redefinição.
              </p>
              <Link to="/esqueci-senha">
                <Button variant="industrial" className="w-full">Solicitar novo link</Button>
              </Link>
            </div>
          ) : !ready ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Nova senha</Label>
                <Input id="password" type="password" autoComplete="new-password" value={password}
                  onChange={(e) => setPassword(e.target.value)} required minLength={8} disabled={isLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirmar nova senha</Label>
                <Input id="confirm" type="password" autoComplete="new-password" value={confirm}
                  onChange={(e) => setConfirm(e.target.value)} required minLength={8} disabled={isLoading} />
              </div>
              <Button type="submit" variant="industrial" className="w-full" size="lg" disabled={isLoading}>
                {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Salvando...</> : "Salvar nova senha"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
