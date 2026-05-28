"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf } from "lucide-react";
import { Role } from "@massoterapia/shared";
import { Alert, Button, Card, CardContent, Input } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === Role.ADMIN ? "/admin" : "/dashboard");
    }
  }, [isLoading, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Informe e-mail e senha para continuar.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await login({ email, password });
      router.replace(response.user.role === Role.ADMIN ? "/admin" : "/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível entrar.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-linen-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-sage-700 text-white shadow-control">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-graphite-900">Massoterapia Care</h1>
          <p className="mt-2 text-sm text-graphite-500">Acesse sua ficha, agenda e histórico de atendimento.</p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4">
              {error ? <Alert variant="danger">{error}</Alert> : null}
              <Input label="E-mail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              <Input label="Senha" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              <Button type="submit" size="lg" isLoading={isSubmitting}>
                Entrar
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-graphite-500">
              Ainda não tem conta?{" "}
              <Link className="font-semibold text-sage-800 hover:underline" href="/cadastro">
                Criar cadastro
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
