"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf } from "lucide-react";
import { Alert, Button, Card, CardContent, Input } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";

export default function CadastroPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    birthDate: "",
    password: ""
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.name || !form.email || !form.phone || !form.password) {
      setError("Preencha nome, e-mail, telefone e senha.");
      return;
    }

    if (form.password.length < 8) {
      setError("A senha deve ter ao menos 8 caracteres.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        ...form,
        birthDate: form.birthDate || undefined
      });
      router.replace("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível criar a conta.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-linen-50 px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-sage-700 text-white shadow-control">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-graphite-900">Criar conta</h1>
          <p className="mt-2 text-sm text-graphite-500">Cadastre seus dados para preencher a ficha e agendar sessões.</p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4">
              {error ? <Alert variant="danger">{error}</Alert> : null}
              <Input label="Nome completo" value={form.name} onChange={(event) => updateField("name", event.target.value)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="E-mail" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} />
                <Input label="Telefone" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Data de nascimento" type="date" value={form.birthDate} onChange={(event) => updateField("birthDate", event.target.value)} />
                <Input label="Senha" type="password" value={form.password} onChange={(event) => updateField("password", event.target.value)} />
              </div>
              <Button type="submit" size="lg" isLoading={isSubmitting}>
                Criar conta
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-graphite-500">
              Já possui cadastro?{" "}
              <Link className="font-semibold text-sage-800 hover:underline" href="/login">
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
