"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";

export default function EditarEventoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, updateEvent } = useAppStore();
  const evt = state.eventos.find((e) => e.id === id);

  const [nome, setNome] = useState(evt?.nome ?? "");
  const [data, setData] = useState(evt?.data ?? "");
  const [horario, setHorario] = useState(evt?.horario ?? "");
  const [local, setLocal] = useState(evt?.local ?? "");
  const [programacao, setProgramacao] = useState(evt?.programacao ?? "");
  const [especial, setEspecial] = useState(evt?.especial ?? false);
  const [saved, setSaved] = useState(false);

  if (!evt) {
    return (
      <MobileShell variant="back" backHref="/eventos">
        <AccessGuard screenId="T10">
          <p className="text-xs text-[#6B7B93] text-center py-6">Evento não encontrado.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateEvent(evt.id, {
      nome,
      data,
      horario,
      local,
      tipo: especial ? "especial" : "semanal",
      especial,
      programacao,
    });
    if (res.ok) setSaved(true);
  };

  return (
    <MobileShell variant="back" backHref={`/eventos/${evt.id}`} backTitle="Editar evento">
      <AccessGuard screenId="T10">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Editar evento</h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="ee-nome" className="bb-label">
                Nome do evento
              </label>
              <input
                id="ee-nome"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="ee-data" className="bb-label">
                  Data
                </label>
                <input
                  id="ee-data"
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="ee-hora" className="bb-label">
                  Horário
                </label>
                <input
                  id="ee-hora"
                  required
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ee-local" className="bb-label">
                Local
              </label>
              <input
                id="ee-local"
                required
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="ee-prog" className="bb-label">
                Programação
              </label>
              <textarea
                id="ee-prog"
                required
                value={programacao}
                onChange={(e) => setProgramacao(e.target.value)}
                className="bb-input"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer">
              <input
                type="checkbox"
                checked={especial}
                onChange={(e) => setEspecial(e.target.checked)}
                className="h-4 w-4 accent-[#1E6DF6]"
              />
              Evento especial
            </label>

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Salvar alterações
            </button>
          </form>
        </div>

        <SuccessPopup
          open={saved}
          title="Evento atualizado!"
          message="As alterações do evento foram salvas."
          primaryLabel="Voltar ao evento"
          onPrimary={() => router.push(`/eventos/${evt.id}`)}
        />
      </AccessGuard>
    </MobileShell>
  );
}
