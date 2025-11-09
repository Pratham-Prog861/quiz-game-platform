export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: string;
          room_code: string;
          room_name: string;
          host_id: string;
          status: "waiting" | "active" | "finished";
          is_private: boolean;
          max_players: number;
          category: string;
          current_question_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_code: string;
          room_name: string;
          host_id: string;
          status?: "waiting" | "active" | "finished";
          is_private?: boolean;
          max_players?: number;
          category: string;
          current_question_index?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_code?: string;
          room_name?: string;
          host_id?: string;
          status?: "waiting" | "active" | "finished";
          is_private?: boolean;
          max_players?: number;
          category?: string;
          current_question_index?: number;
          created_at?: string;
        };
      };
      questions: {
        Row: {
          id: string;
          room_id: string;
          question: string;
          options: string[];
          correct_answer: number;
          category: string;
          difficulty: "easy" | "medium" | "hard";
          time_limit: number;
          question_order: number;
        };
        Insert: {
          id?: string;
          room_id: string;
          question: string;
          options: string[];
          correct_answer: number;
          category: string;
          difficulty: "easy" | "medium" | "hard";
          time_limit: number;
          question_order: number;
        };
        Update: {
          id?: string;
          room_id?: string;
          question?: string;
          options?: string[];
          correct_answer?: number;
          category?: string;
          difficulty?: "easy" | "medium" | "hard";
          time_limit?: number;
          question_order?: number;
        };
      };
      players: {
        Row: {
          id: string;
          user_id: string;
          room_id: string;
          username: string;
          score: number;
          avatar: string | null;
          is_ready: boolean;
          is_host: boolean;
          answered_questions: string[];
          current_answer: number | null;
          answer_time: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          room_id: string;
          username: string;
          score?: number;
          avatar?: string | null;
          is_ready?: boolean;
          is_host?: boolean;
          answered_questions?: string[];
          current_answer?: number | null;
          answer_time?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          room_id?: string;
          username?: string;
          score?: number;
          avatar?: string | null;
          is_ready?: boolean;
          is_host?: boolean;
          answered_questions?: string[];
          current_answer?: number | null;
          answer_time?: number | null;
        };
      };
      leaderboard: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          total_games: number;
          total_wins: number;
          total_score: number;
          win_rate: number;
          achievements: string[];
          rank: "bronze" | "silver" | "gold" | "platinum";
        };
        Insert: {
          id?: string;
          user_id: string;
          username: string;
          total_games?: number;
          total_wins?: number;
          total_score?: number;
          win_rate?: number;
          achievements?: string[];
          rank?: "bronze" | "silver" | "gold" | "platinum";
        };
        Update: {
          id?: string;
          user_id?: string;
          username?: string;
          total_games?: number;
          total_wins?: number;
          total_score?: number;
          win_rate?: number;
          achievements?: string[];
          rank?: "bronze" | "silver" | "gold" | "platinum";
        };
      };
    };
  };
}
