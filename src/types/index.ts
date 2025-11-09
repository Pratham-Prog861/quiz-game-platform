export type RoomStatus = "waiting" | "active" | "finished";
export type Difficulty = "easy" | "medium" | "hard";
export type Category =
  | "General"
  | "Science"
  | "History"
  | "Sports"
  | "Entertainment";
export type Rank = "bronze" | "silver" | "gold" | "platinum";

export interface Room {
  id: string;
  room_code: string;
  room_name: string;
  host_id: string;
  status: RoomStatus;
  is_private: boolean;
  max_players: number;
  category: Category;
  current_question_index: number;
  created_at: string;
}

export interface Question {
  id: string;
  room_id: string;
  question: string;
  options: string[];
  correct_answer: number;
  category: Category;
  difficulty: Difficulty;
  time_limit: number;
  question_order: number;
}

export interface Player {
  id: string;
  user_id: string;
  room_id: string;
  username: string;
  score: number;
  avatar?: string | null;
  is_ready: boolean;
  is_host: boolean;
  answered_questions: string[];
  current_answer?: number | null;
  answer_time?: number | null;
}

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  username: string;
  total_games: number;
  total_wins: number;
  total_score: number;
  win_rate: number;
  achievements: string[];
  rank: Rank;
}

export interface GameState {
  room: Room | null;
  players: Player[];
  questions: Question[];
  currentPlayer: Player | null;
  isHost: boolean;
}
