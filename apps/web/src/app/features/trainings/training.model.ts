export interface TrainingRow {
  id: string; title: string; topic: string; accessToken: string; active: boolean;
  passThresholdPct: number; durationMinutes: number; createdAt: string; attempts: number; passed: number;
}

/** Enlace público que abre el trabajador (y que codifica el QR). */
export const trainingLink = (accessToken: string) => `${location.origin}/c/${accessToken}`;
