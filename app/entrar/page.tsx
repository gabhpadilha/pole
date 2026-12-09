import { PoleWordmark } from "@/components/brand/pole-logo";
import { SignInForm } from "./_components/sign-in-form";

export const metadata = { title: "Entrar · Pole" };

/** Login com o usuário e a senha que o gerente criou. Não há cadastro aberto nem e-mail. */
export default function SignInPage() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 pt-10">
      <header className="flex flex-col gap-5">
        <PoleWordmark className="h-8 w-auto self-start text-ink" />
        <p className="race text-3xl leading-tight">As vendas da equipe viram uma corrida.</p>
      </header>
      <section className="chamfer relative flex flex-col gap-4 overflow-hidden bg-surface-1 p-5">
        <span aria-hidden className="checker absolute inset-x-0 top-0 h-2" />
        <h1 className="race pt-1 text-2xl">Entrar</h1>
        <SignInForm />
      </section>
      <p className="text-center text-sm text-muted">Não tem acesso? Peça ao gerente da loja.</p>
    </div>
  );
}
