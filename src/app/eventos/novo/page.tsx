"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { todayIso } from "@/lib/format";

export default function NovoEventoPage() {
  const router = useRouter();
  const { state, currentUser, createEvent } = useAppStore();

  const frenteId = currentUser?.frenteId ?? state.frentes[0]?.id ?? "frente-laranjeiras";
  const [nome, setNome] = useState("");
  const [data, setData] = useState(todayIso());
  const [horario, setHorario] = useState("14:00 - 16:30");
  const [local, setLocal] = useState("Praça Comunitária de Laranjeiras, Serra - ES");
  const [programacao, setProgramacao] = useState(
    "14h00 Acolhida · 14h30 Recreação · 15h30 Lanche · 16h15 Encerramento."
  );
  const [especial, setEspecial] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { result, eventoId } = createEvent({
      nome,
      data,
      horario,
      local,
      tipo: especial ? "especial" : "semanal",
      especial,
      programacao,
      frenteId,
    });
    if (result.ok && eventoId) {
      router.push(`/eventos/${eventoId}/escala`);
    }
  };

  return (
    <MobileShell variant="back" backHref="/eventos" backTitle="Cadastro de evento">
      <AccessGuard screenId="T10">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Novo evento</h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="evt-nome" className="bb-label">
                Nome do evento *
              </label>
              <input
                id="evt-nome"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Sábado Alegre — Oficina"
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="evt-data" className="bb-label">
                  Data *
                </label>
                <input
                  id="evt-data"
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="evt-hora" className="bb-label">
                  Horário *
                </label>
                <input
                  id="evt-hora"
                  required
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  placeholder="14:00 - 16:30"
                  className="bb-input text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="evt-local" className="bb-label">
                Local *
              </label>
              <input
                id="evt-local"
                required
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="evt-prog" className="bb-label">
                Programação *
              </label>
              <textarea
                id="evt-prog"
                required
                value={programacao}
                onChange={(e) => setProgramacao(e.target.value)}
                className="bb-input"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={especial}
                onChange={(e) => setEspecial(e.target.checked)}
                className="h-4 w-4 accent-[#1E6DF6]"
              />
              Evento especial (ex.: passeio ou comemoração)
            </label>

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Salvar Evento e Escalar Voluntários
            </button>
          </form>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
