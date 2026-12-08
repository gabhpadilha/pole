"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { CarCard } from "@/components/car-card";
import { RarityTag } from "@/components/rarity-tag";
import { useEconomy } from "@/hooks/use-economy";
import { carImage } from "@/lib/car-art";
import type { Seller } from "@/lib/data";
import { EVENT_CARS, type EventCar, SEASON_CARS, eventCarForFrame, eventCarFrame, eventCarImage } from "@/lib/event-cars";
import type { ScoreSettings, SellerNumbers } from "@/lib/score";
import { BASE_FRAME, type Rarity } from "@/lib/skins";

type Props = { seller: Seller; numbers: SellerNumbers[]; defaults: ScoreSettings };

/** Épicas e lendárias do evento: entram quando as artes do Gemini chegarem. */
const COMING_SOON: { name: string; rarity: Rarity }[] = [
  { name: "Stock 90", rarity: "epica" },
  { name: "Turismo Verde", rarity: "epica" },
  { name: "Preto e Ouro", rarity: "epica" },
  { name: "GT Flecha", rarity: "lendaria" },
  { name: "GT Sol", rarity: "lendaria" },
  { name: "GT Marinho", rarity: "lendaria" },
];

const BASE_NAME = "Hatch de largada";

/**
 * A garagem é a coleção: os pares carro + carta. Tocar num carro abre a carta dele;
 * ativar o carro troca a carta junto. O par padrão vem com a conta.
 */
export function CarCollection({ seller, numbers, defaults }: Props) {
  const { state, save } = useEconomy(seller.id);
  const [open, setOpen] = useState<EventCar | "base" | null>(null);
  const [error, setError] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const owns = (car: EventCar) => (state.collection[eventCarFrame(car).id] ?? 0) > 0;
  const active = eventCarForFrame(state.equipped);
  const ownedCount = EVENT_CARS.filter(owns).length;

  function show(item: EventCar | "base") {
    setOpen(item);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
    setOpen(null);
  }

  function activate(item: EventCar | "base") {
    const ok = save({ ...state, equipped: item === "base" ? null : eventCarFrame(item).id });
    setError(!ok);
    if (ok) close();
  }

  const openIsActive = open === "base" ? !active : open !== null && active?.id === open.id;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="race text-3xl leading-tight">Garagem</h1>
        <span className="text-sm text-muted tabular-nums">
          {ownedCount} de {SEASON_CARS} carros
        </span>
      </header>

      <section aria-labelledby="on-track-title" className="chamfer relative flex flex-col gap-2 overflow-hidden bg-surface-1 p-4">
        <span aria-hidden className="zebra absolute inset-x-0 top-0 h-1.5" />
        <h2 id="on-track-title" className="flex flex-col pt-1">
          <span className="text-sm font-medium text-muted">Na pista</span>
          <span className="race text-2xl leading-tight">{active?.name ?? BASE_NAME}</span>
        </h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active ? eventCarImage(active, "lado") : carImage("comum", "lado")}
          alt=""
          className="mx-auto w-full max-w-sm drop-shadow-[0_12px_12px_rgb(0_0_0/0.6)]"
        />
      </section>

      {error && (
        <p role="alert" className="chamfer-sm bg-surface-2 p-3 text-sm font-semibold text-danger">
          Não deu para salvar no aparelho. Tente de novo.
        </p>
      )}

      <section aria-labelledby="season-title" className="flex flex-col gap-3">
        <h2 id="season-title" className="race text-2xl leading-tight">
          Temporada 90
        </h2>
        {ownedCount === 0 && (
          <Link href="/box" className="chamfer flex flex-col gap-1 bg-surface-1 p-4">
            <span className="font-semibold">Abra pacotes no Box</span>
            <span className="text-sm text-muted">Cada carro vem com a carta dele.</span>
          </Link>
        )}
        <ul className="grid grid-cols-2 gap-2">
          <Tile
            name={BASE_NAME}
            src={carImage("comum", "34")}
            label="Padrão"
            active={!active}
            onOpen={() => show("base")}
          />
          {EVENT_CARS.map((car) =>
            owns(car) ? (
              <Tile
                key={car.id}
                name={car.name}
                src={eventCarImage(car, "34")}
                rarity={car.rarity}
                active={active?.id === car.id}
                onOpen={() => show(car)}
              />
            ) : (
              <Locked key={car.id} name={car.name} src={eventCarImage(car, "34")} />
            ),
          )}
          {COMING_SOON.map((item) => (
            <li key={item.name} className="chamfer-sm flex min-h-32 flex-col items-center justify-center gap-1.5 bg-surface-1/60 p-3 text-center">
              <span className="text-sm font-semibold text-muted">{item.name}</span>
              <RarityTag rarity={item.rarity} />
              <span className="text-xs text-muted">Em breve</span>
            </li>
          ))}
        </ul>
      </section>

      <dialog
        ref={dialogRef}
        onCancel={() => setOpen(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        aria-label={open === "base" ? BASE_NAME : open?.name}
        className="m-auto w-[min(92vw,22rem)] bg-transparent p-0 text-ink backdrop:bg-night/85 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div className="flex flex-col gap-4">
            <CarCard
              seller={seller}
              numbers={numbers}
              defaults={defaults}
              frame={open === "base" ? BASE_FRAME : eventCarFrame(open)}
              carName={open === "base" ? BASE_NAME : open.name}
              car={open === "base" ? undefined : open}
            />
            <p className="race text-center text-xl leading-tight">{open === "base" ? BASE_NAME : open.name}</p>
            <div className="flex gap-2">
              <button type="button" onClick={close} className="chamfer-sm h-11 flex-1 bg-surface-2 font-semibold">
                Fechar
              </button>
              {openIsActive ? (
                <span className="flex h-11 flex-1 items-center justify-center gap-1.5 font-semibold text-gain">
                  <Check className="size-4" strokeWidth={2.25} aria-hidden />
                  Na pista
                </span>
              ) : (
                <button
                  type="button"
                  autoFocus
                  onClick={() => activate(open)}
                  className="h-11 flex-1 -skew-x-10 rounded-sm bg-kerb-red font-semibold text-on-red"
                >
                  <span className="inline-block skew-x-10">Ativar</span>
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

type TileProps = { name: string; src: string; rarity?: Rarity; label?: string; active: boolean; onOpen: () => void };

function Tile({ name, src, rarity, label, active, onOpen }: TileProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={`chamfer-sm flex h-full w-full flex-col items-center gap-1.5 p-3 text-center ${
          active ? "bg-surface-2 ring-2 ring-kerb-red ring-inset" : "bg-surface-1"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="w-full drop-shadow-[0_8px_8px_rgb(0_0_0/0.5)]" />
        <span className="text-sm leading-tight font-semibold">{name}</span>
        {active ? (
          <span className="flex items-center gap-1 text-xs font-semibold text-kerb-red">
            <Check className="size-3.5" strokeWidth={2.25} aria-hidden />
            Na pista
          </span>
        ) : rarity ? (
          <RarityTag rarity={rarity} />
        ) : (
          <span className="text-xs text-muted">{label}</span>
        )}
      </button>
    </li>
  );
}

function Locked({ name, src }: { name: string; src: string }) {
  return (
    <li className="chamfer-sm flex flex-col items-center gap-1.5 bg-surface-1/60 p-3 text-center">
      {/* A silhueta do carro, sem a pintura: só aparece quando sair no pacote. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="w-full opacity-25 brightness-0 invert" />
      <span className="text-sm leading-tight font-semibold text-muted">{name}</span>
      <span className="flex items-center gap-1 text-xs text-muted">
        <Lock className="size-3.5" strokeWidth={2} aria-hidden />
        Sai no Box
      </span>
    </li>
  );
}
