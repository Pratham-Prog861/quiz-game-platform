import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generate a unique 6-character room code
 * Excludes confusing characters: O, 0, I, 1
 */
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Calculate score based on correctness and time remaining
 */
export function calculateScore(
  isCorrect: boolean,
  timeRemaining: number,
  timeLimit: number
): number {
  if (!isCorrect) return 0;
  const basePoints = 100;
  const timeBonus = Math.floor((timeRemaining / timeLimit) * 50);
  return basePoints + timeBonus;
}

/**
 * Format time in MM:SS format
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
}

/**
 * Get rank color based on rank type
 */
export function getRankColor(rank: string): string {
  switch (rank) {
    case "platinum":
      return "from-cyan-400 to-blue-500";
    case "gold":
      return "from-yellow-400 to-orange-500";
    case "silver":
      return "from-gray-300 to-gray-500";
    case "bronze":
      return "from-orange-600 to-orange-800";
    default:
      return "from-gray-400 to-gray-600";
  }
}
