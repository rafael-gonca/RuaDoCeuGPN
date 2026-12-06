import type { Frente, ScreenId, UsuarioVoluntario, UserRole } from "@/types/domain";

export function isPendingCandidate(user: UsuarioVoluntario | null): boolean {
  if (!user) return false;
  return user.role === "CANDIDATO" || user.statusSolicitacao !== "aprovada";
}

export function isBlockedByExpiredCert(user: UsuarioVoluntario | null): boolean {
  if (!user) return false;
  if (isPendingCandidate(user)) return false;
  return !user.acessoAtivo || user.certidao.status === "vencida";
}

export function canAccessScreen(
  user: UsuarioVoluntario | null,
  screenId: ScreenId
): {
  allowed: boolean;
  reason?: "unauthenticated" | "candidate_pending" | "cert_expired" | "role_restricted";
} {
  if (screenId === "T01" || screenId === "T04") {
    return { allowed: true };
  }

  if (!user) {
    return { allowed: false, reason: "unauthenticated" };
  }

  if (isPendingCandidate(user)) {
    if (screenId === "T06" || screenId === "T20") {
      return { allowed: true };
    }
    return { allowed: false, reason: "candidate_pending" };
  }

  if (isBlockedByExpiredCert(user)) {
    if (screenId === "T06" || screenId === "T20") {
      return { allowed: true };
    }
    return { allowed: false, reason: "cert_expired" };
  }

  const roleMap: Record<ScreenId, UserRole[]> = {
    T01: ["CANDIDATO", "VOLUNTARIO", "LIDER", "COORDENACAO"],
    T02: ["VOLUNTARIO", "LIDER", "COORDENACAO"],
    T03: ["LIDER", "COORDENACAO"],
    T04: ["CANDIDATO", "VOLUNTARIO", "LIDER", "COORDENACAO"],
    T05: ["LIDER", "COORDENACAO"],
    T06: ["CANDIDATO", "VOLUNTARIO", "LIDER", "COORDENACAO"],
    T07: ["VOLUNTARIO", "LIDER", "COORDENACAO"],
    T08: ["VOLUNTARIO", "LIDER"],
    T09: ["VOLUNTARIO", "LIDER", "COORDENACAO"],
    T10: ["LIDER"],
    T11: ["VOLUNTARIO", "LIDER", "COORDENACAO"],
    T12: ["VOLUNTARIO", "LIDER"],
    T13: ["VOLUNTARIO", "LIDER"],
    T14: ["VOLUNTARIO", "LIDER", "COORDENACAO"],
    T15: ["VOLUNTARIO", "LIDER"],
    T16: ["VOLUNTARIO", "LIDER"],
    T17: ["VOLUNTARIO", "LIDER", "COORDENACAO"],
    T18: ["VOLUNTARIO", "LIDER"],
    T19: ["LIDER", "COORDENACAO"],
    T20: ["CANDIDATO", "VOLUNTARIO", "LIDER", "COORDENACAO"],
  };

  if (!roleMap[screenId].includes(user.role)) {
    return { allowed: false, reason: "role_restricted" };
  }

  return { allowed: true };
}

export function getVisibleFrenteIds(
  user: UsuarioVoluntario | null,
  frentes: Frente[]
): string[] {
  if (!user) return [];
  if (user.role === "COORDENACAO") {
    return frentes.map((f) => f.id);
  }
  return [user.frenteId];
}

export function roleLabel(role: UserRole): string {
  switch (role) {
    case "CANDIDATO":
      return "Candidato";
    case "VOLUNTARIO":
      return "Voluntário";
    case "LIDER":
      return "Líder";
    case "COORDENACAO":
      return "Coordenação";
  }
}
