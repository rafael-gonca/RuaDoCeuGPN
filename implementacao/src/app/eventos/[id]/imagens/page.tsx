"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Camera, Upload } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";

export default function ImagensEventoPage() {
  const { id } = useParams<{ id: string }>();
  const { state, currentUser, attachEventImage } = useAppStore();
  const evt = state.eventos.find((e) => e.id === id);

  const [titulo, setTitulo] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);

  if (!evt) {
    return (
      <MobileShell variant="back" backHref="/eventos">
        <AccessGuard screenId="T11">
          <p className="text-xs text-[#6B7B93] text-center py-6">Evento não encontrado.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const res = attachEventImage(evt.id, titulo, previewUrl);
    if (res.ok) {
      setTitulo("");
      setPreviewUrl(undefined);
    }
  };

  return (
    <MobileShell variant="back" backHref={`/eventos/${evt.id}`} backTitle="Imagens do evento">
      <AccessGuard screenId="T11">
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-[#1c2434]">Imagens do evento</h1>
            <p className="text-xs text-[#6B7B93]">{evt.nome}</p>
          </div>

          {currentUser?.role !== "COORDENACAO" && (
            <form
              onSubmit={handleUpload}
              className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2.5"
            >
              <label htmlFor="img-tit" className="bb-label">
                Descrição ou título do registro *
              </label>
              <input
                id="img-tit"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: Roda de música na praça"
                className="bb-input text-xs"
              />

              <label className="bb-btn-outline w-full min-h-9 py-1.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                <span>Selecionar foto (opcional)</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!titulo) setTitulo(file.name);
                      setPreviewUrl(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>

              <button type="submit" className="bb-btn-primary w-full text-xs">
                Carregar nova imagem
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {evt.imagens.map((img) => (
              <div key={img.id} className="bb-list-card space-y-2">
                {img.url && (
                  <img
                    src={img.url}
                    alt={img.titulo}
                    className="w-full h-40 object-cover rounded-xl"
                  />
                )}
                <div className="flex items-start gap-2.5">
                  <Camera className="h-4 w-4 text-[#1E6DF6] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-[#1E6DF6]">{img.titulo}</p>
                    <p className="text-[#6B93D6]">
                      Enviada por {img.enviadoPor} em {formatDateBR(img.enviadoEm)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {evt.imagens.length === 0 && (
              <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                Nenhuma imagem registrada neste evento ainda.
              </div>
            )}
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
