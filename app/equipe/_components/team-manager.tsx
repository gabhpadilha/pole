"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, ChevronRight, Copy, KeyRound, Plus, UserX, UserCheck } from "lucide-react";
import { createSeller, editSeller, resetPassword, setSellerActive } from "@/app/gestao/_actions/manager";

export type TeamMember = { id: string; name: string; number: number; username: string; active: boolean };

const INPUT = "h-11 w-full rounded-sm border border-line bg-surface-2 px-3 text-base";

/** Sugestão de usuário a partir do nome: "Ana Paula" → "ana.paula". */
function suggestUsername(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(".")
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 30);
}

/** A senha aparece uma vez só, com o botão de copiar, para o gerente mandar ao vendedor. */
function PasswordCard({ name, username, password, onDone }: { name: string; username: string; password: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = `Pole: entre com o usuário ${username} e a senha ${password}`;
  return (
    <section role="status" className="chamfer relative flex flex-col gap-3 overflow-hidden bg-surface-1 p-4">
      <span aria-hidden className="checker absolute inset-x-0 top-0 h-2" />
      <h2 className="race pt-1 text-xl">Acesso de {name.split(" ")[0]}</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-base">
        <dt className="text-muted">Usuário</dt>
        <dd className="font-semibold">{username}</dd>
        <dt className="text-muted">Senha</dt>
        <dd className="font-mono text-lg font-semibold tracking-wider">{password}</dd>
      </dl>
      <p className="text-sm text-muted">Copie e mande para o vendedor. A senha não aparece de novo; se ele perder, gere outra.</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          }}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-sm bg-kerb-red font-semibold text-on-red"
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copiado" : "Copiar"}
        </button>
        <button type="button" onClick={onDone} className="h-11 rounded-sm bg-surface-2 px-4 font-semibold">
          Pronto
        </button>
      </div>
    </section>
  );
}

export function TeamManager({ members }: { members: TeamMember[] }) {
  const [isPending, startTransition] = useTransition();
  const [isAdding, setIsAdding] = useState(members.length === 0);
  const [form, setForm] = useState({ name: "", number: "", username: "" });
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [error, setError] = useState("");
  const [shown, setShown] = useState<{ name: string; username: string; password: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const active = members.filter((member) => member.active);
  const inactive = members.filter((member) => !member.active);

  function submitNew(event: React.FormEvent) {
    event.preventDefault();
    const username = form.username || suggestUsername(form.name);
    startTransition(async () => {
      const result = await createSeller({ name: form.name, number: Number(form.number), username });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError("");
      setShown({ name: form.name, username, password: result.password ?? "" });
      setForm({ name: "", number: "", username: "" });
      setUsernameTouched(false);
      setIsAdding(false);
    });
  }

  function newPassword(member: TeamMember) {
    if (!confirm(`Gerar uma senha nova para ${member.name}? A antiga para de funcionar.`)) return;
    startTransition(async () => {
      const result = await resetPassword(member.id);
      if (!result.ok) return setError(result.message);
      setError("");
      setShown({ name: member.name, username: member.username, password: result.password ?? "" });
    });
  }

  function toggle(member: TeamMember) {
    const question = member.active
      ? `Desligar ${member.name}? Ele não entra mais no app e sai da corrida. O histórico fica.`
      : `Religar ${member.name}? Ele volta a entrar e a correr.`;
    if (!confirm(question)) return;
    startTransition(async () => {
      const result = await setSellerActive(member.id, !member.active);
      setError(result.ok ? "" : result.message);
    });
  }

  return (
    <>
      <header className="-mt-3 flex flex-col gap-1">
        <h1 className="race text-3xl leading-tight">Equipe</h1>
        <p className="text-base text-muted">
          {active.length === 0 ? "Ninguém no grid ainda." : `${active.length} ${active.length === 1 ? "vendedor" : "vendedores"} no grid.`}
        </p>
      </header>

      {shown && <PasswordCard {...shown} onDone={() => setShown(null)} />}

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      {isAdding ? (
        <form onSubmit={submitNew} className="chamfer flex flex-col gap-3 bg-surface-1 p-4">
          <h2 className="race text-lg">Novo vendedor</h2>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Nome
            <input
              required
              maxLength={60}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                  username: usernameTouched ? current.username : suggestUsername(event.target.value),
                }))
              }
              className={INPUT}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Número de corrida
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{1,3}"
                value={form.number}
                onChange={(event) => setForm((current) => ({ ...current, number: event.target.value.replace(/\D/g, "").slice(0, 3) }))}
                className={INPUT}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Usuário
              <input
                required
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={form.username}
                onChange={(event) => {
                  setUsernameTouched(true);
                  setForm((current) => ({ ...current, username: event.target.value.toLowerCase() }));
                }}
                className={INPUT}
              />
            </label>
          </div>
          <p className="text-xs text-muted">O app cria uma senha e mostra uma vez para você mandar ao vendedor.</p>
          <div className="flex gap-2">
            <button type="submit" disabled={isPending} className="h-11 flex-1 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-60">
              Cadastrar e gerar senha
            </button>
            {members.length > 0 && (
              <button type="button" onClick={() => setIsAdding(false)} className="h-11 rounded-sm px-4 font-semibold text-muted">
                Cancelar
              </button>
            )}
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex h-11 -skew-x-10 items-center justify-center rounded-sm bg-kerb-red font-semibold text-on-red"
        >
          <span className="flex skew-x-10 items-center gap-2">
            <Plus className="size-5" strokeWidth={1.5} aria-hidden />
            Cadastrar vendedor
          </span>
        </button>
      )}

      <ul className="flex flex-col gap-2" aria-busy={isPending}>
        {active.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            isEditing={editing === member.id}
            disabled={isPending}
            onEdit={() => setEditing(editing === member.id ? null : member.id)}
            onSave={(name, number) =>
              startTransition(async () => {
                const result = await editSeller({ id: member.id, name, number });
                setError(result.ok ? "" : result.message);
                if (result.ok) setEditing(null);
              })
            }
            onPassword={() => newPassword(member)}
            onToggle={() => toggle(member)}
          />
        ))}
      </ul>

      {inactive.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="race text-lg text-muted">Desligados</h2>
          <ul className="flex flex-col gap-2">
            {inactive.map((member) => (
              <li key={member.id} className="chamfer-sm flex min-h-14 items-center gap-3 bg-surface-1 px-3 py-2 opacity-80">
                <span className="min-w-0 flex-1 truncate font-semibold">{member.name}</span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => toggle(member)}
                  className="flex h-11 items-center gap-2 rounded-sm bg-surface-2 px-3 text-sm font-semibold"
                >
                  <UserCheck className="size-4" aria-hidden />
                  Religar
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

type MemberRowProps = {
  member: TeamMember;
  isEditing: boolean;
  disabled: boolean;
  onEdit: () => void;
  onSave: (name: string, number: number) => void;
  onPassword: () => void;
  onToggle: () => void;
};

function MemberRow({ member, isEditing, disabled, onEdit, onSave, onPassword, onToggle }: MemberRowProps) {
  const [name, setName] = useState(member.name);
  const [number, setNumber] = useState(String(member.number));
  return (
    <li className="chamfer-sm overflow-hidden bg-surface-1">
      <div className="flex min-h-15 items-center gap-3 px-3 py-2">
        <span className="race flex h-9 w-12 shrink-0 -skew-x-10 items-center justify-center rounded-sm bg-ink text-on-bright">
          <span className="skew-x-10">{member.number}</span>
        </span>
        <Link href={`/vendedores/${member.id}`} className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{member.name}</span>
          <span className="truncate text-xs text-muted">usuário {member.username}</span>
        </Link>
        <button type="button" onClick={onEdit} aria-expanded={isEditing} className="flex h-11 items-center gap-1 px-2 text-sm font-semibold text-muted">
          {isEditing ? "Fechar" : "Editar"}
          <ChevronRight className={`size-4 transition-transform ${isEditing ? "rotate-90" : ""}`} aria-hidden />
        </button>
      </div>
      {isEditing && (
        <div className="flex flex-col gap-3 border-t border-line p-3">
          <div className="grid grid-cols-[1fr_6rem] gap-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Nome
              <input value={name} maxLength={60} onChange={(event) => setName(event.target.value)} className={INPUT} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Número
              <input
                inputMode="numeric"
                value={number}
                onChange={(event) => setNumber(event.target.value.replace(/\D/g, "").slice(0, 3))}
                className={INPUT}
              />
            </label>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSave(name, Number(number))}
            className="h-11 rounded-sm bg-kerb-red font-semibold text-on-red disabled:opacity-60"
          >
            Salvar
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={onPassword}
              className="flex h-11 items-center justify-center gap-2 rounded-sm bg-surface-2 text-sm font-semibold"
            >
              <KeyRound className="size-4" aria-hidden />
              Senha nova
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={onToggle}
              className="flex h-11 items-center justify-center gap-2 rounded-sm bg-surface-2 text-sm font-semibold text-danger"
            >
              <UserX className="size-4" aria-hidden />
              Desligar
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
