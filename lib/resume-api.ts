export type AnalysisResult = {
  success: true;
  analysis: { id: string; filename: string | null; createdAt: string };
  evaluation: { overallScore: number; summary: string; sections: { title: string; score: number; tips: string[] }[] };
  premium: {
    unlocked: boolean;
    lockedSectionsCount: number;
    lockedTipsCount: number;
    offer: { amountCents: number; credits: number; simulated?: boolean } | null;
  };
  credits: { balance: number };
};

export type CheckoutStatus = {
  success: true;
  status: "creating" | "pending" | "approved" | "failed" | "expired" | "refunded";
  analysisId: string | null;
  unlocked: boolean;
  credits: { balance: number };
};

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function resumeRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { ...options, cache: "no-store" });
  const data = response.headers.get("content-type")?.includes("application/json")
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok || data?.success !== true) {
    const message = typeof data?.error === "string" ? data.error : "Serviço indisponível. Tente novamente.";
    throw new ApiError(message, response.status);
  }
  return data;
}
