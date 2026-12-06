"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { DIAS_SEMANA, HORARIOS_30MIN } from "@/data/options";
import { createDefaultWeeklyAvailability } from "@/data/seed";
import type { DiaKey, DisponibilidadeSemanal } from "@/types/domain";

export default function DisponibilidadePage() {
  const router = useRouter();
  const { currentUser, updateWeeklyAvailability } = useAppStore();
  const [semanal, setSemanal] = useState<DisponibilidadeSemanal>(
    () => currentUser?.disponibilidadeSemanal ?? createDefaultWeeklyAvailability()
  );
  const [saved, setSaved] = useState(false);

  const toggleDayUnavailable = (day: DiaKey) => {
    setSemanal((prev) => ({
      ...prev,
      [day]: { ...prev[day], indisponivel: !prev[day].indisponivel },
    }));
  };

  const setTime = (day: DiaKey, field: "inicio" | "fim", val: string) => {
    setSemanal((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: val },
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const res = updateWeeklyAvailability(currentUser.id, semanal);
    if (res.ok) setSaved(true);
  };

  return (
    <MobileShell variant="back" backHref="/perfil" backTitle="Disponibilidade">
      <AccessGuard screenId="T20">
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-[#1c2434]">Disponibilidade semanal</h1>
            <p className="text-xs text-[#6B7B93] mt-0.5">
              Defina os horários em que você pode participar das frentes e eventos.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-2.5">
            {DIAS_SEMANA.map(({ key, label }) => {
              const cfg = semanal[key];
              return (
                <div
                  key={key}
                  className="rounded-xl border border-[#DCE5F2] bg-[#F8FAFF] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#091747]">{label}</span>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7B93] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cfg.indisponivel}
                        onChange={() => toggleDayUnavailable(key)}
                        className="h-4 w-4 accent-[#1E6DF6]"
                      />
                      Indisponível
                    </label>
                  </div>

                  {!cfg.indisponivel && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-[#6B7B93]">Início</span>
                        <select
                          aria-label={`${label} início`}
                          value={cfg.inicio}
                          onChange={(e) => setTime(key, "inicio", e.target.value)}
                          className="bb-input min-h-9 py-1 text-xs mt-0.5"
                        >
                          {HORARIOS_30MIN.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#6B7B93]">Fim</span>
                        <select
                          aria-label={`${label} fim`}
                          value={cfg.fim}
                          onChange={(e) => setTime(key, "fim", e.target.value)}
                          className="bb-input min-h-9 py-1 text-xs mt-0.5"
                        >
                          {HORARIOS_30MIN.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button type="submit" className="bb-btn-primary w-full mt-3">
              Salvar disponibilidade
            </button>
          </form>
        </div>

        <SuccessPopup
          open={saved}
          title="Disponibilidade salva!"
          message="Seus dias e horários de atuação foram atualizados."
          primaryLabel="Voltar ao perfil"
          onPrimary={() => router.push("/perfil")}
        />
      </AccessGuard>
    </MobileShell>
  );
}
