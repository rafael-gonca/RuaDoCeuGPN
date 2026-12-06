"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Baby,
  Bell,
  CalendarPlus,
  CircleUserRound,
  Gift,
  Home,
  LogOut,
  Plus,
  Receipt,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { isBlockedByExpiredCert, isPendingCandidate } from "@/lib/permissions";

interface MobileShellProps {
  children: React.ReactNode;
  variant?: "main" | "back";
  backHref?: string;
  backTitle?: string;
  hideBottomNav?: boolean;
}

export function MobileShell({
  children,
  variant = "main",
  backHref,
  backTitle,
  hideBottomNav = false,
}: MobileShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { state, currentUser, logout } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const blocked = isBlockedByExpiredCert(currentUser);
  const pending = isPendingCandidate(currentUser);
  const isCoord = currentUser?.role === "COORDENACAO";

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.notificacoes.filter((n) => n.destinatarioId === currentUser.id && !n.lida).length;
  }, [state.notificacoes, currentUser]);

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  const quickAddActions = [
    {
      label: "Adicionar criança",
      href: "/criancas/cadastro",
      icon: Baby,
      allowed: !blocked && !pending && !isCoord,
    },
    {
      label: "Adicionar doação",
      href: "/doacoes/nova",
      icon: Gift,
      allowed: !blocked && !pending && !isCoord,
    },
    {
      label: "Adicionar evento",
      href: "/eventos/novo",
      icon: CalendarPlus,
      allowed: !blocked && !pending && currentUser?.role === "LIDER",
    },
    {
      label: "Adicionar despesa",
      href: "/despesas/nova",
      icon: Receipt,
      allowed: !blocked && !pending && !isCoord,
    },
  ].filter((a) => a.allowed);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-white relative">
      {/* TopNavBar ou TopNavBar_GoBack fiel ao Bubble */}
      {variant === "back" ? (
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#C9DDFD] bg-[#F1F6FF] px-4 py-3">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Voltar"
            className="inline-flex items-center gap-2 text-[#1E6DF6] font-semibold text-sm hover:text-[#0947D7] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
            {backTitle && <span className="text-[#091747] font-bold">{backTitle}</span>}
          </button>

          {currentUser && (
            <Link
              href="/notificacoes"
              aria-label={`Notificações (${unreadCount} não lidas)`}
              className="relative p-1.5 text-[#1E6DF6]"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 rounded-full bg-[#D62755] px-1.5 text-[10px] font-bold text-white leading-4">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}
        </header>
      ) : (
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#C9DDFD] bg-[#F1F6FF] px-4 py-2.5">
          <Link href="/" className="flex items-center">
            <img
              src="/brand/logo-rua-do-ceu.png"
              alt="Logo Instituto Rua do Céu"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-3">
            {currentUser && (
              <Link
                href="/notificacoes"
                aria-label={`Notificações (${unreadCount} não lidas)`}
                className="relative flex flex-col items-center text-[#1E6DF6] hover:text-[#0947D7]"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 rounded-full bg-[#D62755] px-1.5 text-[10px] font-bold text-white leading-4">
                    {unreadCount}
                  </span>
                )}
                <span className="text-[10px] font-semibold mt-0.5">Avisos</span>
              </Link>
            )}

            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
                aria-label="Sair"
                className="flex flex-col items-center text-[#1E6DF6] hover:text-[#0947D7] cursor-pointer"
              >
                <LogOut className="h-5 w-5" />
                <span className="text-[10px] font-semibold mt-0.5">Sair</span>
              </button>
            ) : (
              <Link href="/login" className="text-xs font-semibold text-[#1E6DF6]">
                Entrar
              </Link>
            )}
          </div>
        </header>
      )}

      {/* Conteúdo principal */}
      <main className={`flex-1 px-4 py-5 ${hideBottomNav ? "pb-8" : "pb-24"}`}>{children}</main>

      {/* Menu flutuante do botão + (menu_add do Bubble) */}
      {menuOpen && !hideBottomNav && (
        <>
          <div
            className="fixed inset-0 z-30 bg-[#091747]/25"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-[260px] rounded-2xl border border-[#C9DDFD] bg-white p-2 shadow-[0_14px_32px_rgba(9,23,71,0.18)] space-y-1">
            {quickAddActions.length > 0 ? (
              quickAddActions.map((act) => {
                const Icon = act.icon;
                return (
                  <Link
                    key={act.href}
                    href={act.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#091747] hover:bg-[#F1F6FF] transition-colors"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E6DF6]/10 text-[#1E6DF6]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>{act.label}</span>
                  </Link>
                );
              })
            ) : (
              <p className="px-3 py-2 text-xs text-[#6B7B93] text-center">
                Nenhuma ação rápida disponível para o seu perfil atual.
              </p>
            )}
          </div>
        </>
      )}

      {/* BottomNavBar fiel ao Bubble (Home esquerda, + FAB central, Perfil direita) */}
      {!hideBottomNav && currentUser && (
        <nav
          aria-label="Navegação principal"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 h-16 border-t border-[#C9DDFD] bg-[#EFF5FF] flex items-center justify-around px-6"
        >
          <Link
            href="/"
            aria-label="Início"
            aria-current={pathname === "/" ? "page" : undefined}
            className={`p-2 rounded-xl transition-colors ${
              pathname === "/" ? "text-[#0947D7]" : "text-[#1E6DF6]"
            }`}
          >
            <Home className="h-6 w-6" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Fechar menu adicionar" : "Abrir menu adicionar"}
            className="flex h-14 w-14 -mt-7 items-center justify-center rounded-full bg-[#1E6DF6] hover:bg-[#0947D7] text-white shadow-[0_6px_18px_rgba(30,109,246,0.45)] transition-transform active:scale-95 cursor-pointer"
          >
            {menuOpen ? <X className="h-7 w-7" /> : <Plus className="h-7 w-7" />}
          </button>

          <Link
            href="/perfil"
            aria-label="Perfil"
            aria-current={pathname.startsWith("/perfil") ? "page" : undefined}
            className={`p-2 rounded-xl transition-colors ${
              pathname.startsWith("/perfil") ? "text-[#0947D7]" : "text-[#1E6DF6]"
            }`}
          >
            <CircleUserRound className="h-6 w-6" />
          </Link>
        </nav>
      )}
    </div>
  );
}
