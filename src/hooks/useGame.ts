"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Room, Question, Player, GameState } from "@/types";
import { useRealtime } from "./useRealtime";
import toast from "react-hot-toast";

export function useGame(roomId: string | null, userId: string | null) {
  const [gameState, setGameState] = useState<GameState>({
    room: null,
    players: [],
    questions: [],
    currentPlayer: null,
    isHost: false,
  });
  const [loading, setLoading] = useState(true);

  const fetchGameData = useCallback(async () => {
    if (!roomId || !userId) {
      setLoading(false);
      return;
    }

    try {
      const [roomRes, playersRes, questionsRes] = await Promise.all([
        supabase.from("rooms").select("*").eq("id", roomId).single(),
        supabase.from("players").select("*").eq("room_id", roomId),
        supabase
          .from("questions")
          .select("*")
          .eq("room_id", roomId)
          .order("question_order", { ascending: true }),
      ]);

      if (roomRes.error) throw roomRes.error;
      if (playersRes.error) throw playersRes.error;
      if (questionsRes.error) throw questionsRes.error;

      const room = roomRes.data as Room;
      let players = playersRes.data as Player[];
      const questions = questionsRes.data as Question[];

      console.log("Fetched game data:", {
        roomId,
        userId,
        playersCount: players.length,
        players: players.map((p) => ({
          id: p.id,
          user_id: p.user_id,
          username: p.username,
        })),
      });

      let currentPlayer = players.find((p) => p.user_id === userId) || null;

      // If player not found and room is waiting, auto-join them
      if (!currentPlayer && room.status === "waiting") {
        console.log("Player not in room, auto-joining...");

        const {
          data: { user },
        } = await supabase.auth.getUser();
        const username = user?.user_metadata?.name || "Guest";

        const { data: newPlayer, error: joinError } = await supabase
          .from("players")
          .insert({
            user_id: userId,
            room_id: roomId,
            username: username,
            score: 0,
            is_ready: false,
            is_host: false,
            answered_questions: [],
          })
          .select()
          .single();

        if (!joinError && newPlayer) {
          currentPlayer = newPlayer as Player;
          players = [...players, newPlayer as Player];
          toast.success("Joined room!");
        }
      }

      const isHost = currentPlayer?.is_host || false;

      console.log("Current player match:", {
        userId,
        currentPlayer: currentPlayer
          ? { id: currentPlayer.id, user_id: currentPlayer.user_id }
          : null,
      });

      setGameState({
        room,
        players,
        questions,
        currentPlayer,
        isHost,
      });
    } catch (error: any) {
      toast.error("Failed to load game data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [roomId, userId]);

  useEffect(() => {
    fetchGameData();
  }, [fetchGameData]);

  const handleRoomUpdate = useCallback(
    (payload: any) => {
      console.log("Room update received:", payload);
      if (payload.new && payload.new.id === roomId) {
        setGameState((prev) => ({
          ...prev,
          room: payload.new as Room,
        }));
      }
    },
    [roomId]
  );

  const handlePlayersUpdate = useCallback(() => {
    console.log("Players update received, refetching...");
    fetchGameData();
  }, [fetchGameData]);

  useRealtime("rooms", handleRoomUpdate, !!roomId, `id=eq.${roomId}`);

  useRealtime("players", handlePlayersUpdate, !!roomId, `room_id=eq.${roomId}`);

  const updatePlayerReady = async (isReady: boolean) => {
    if (!gameState.currentPlayer) {
      console.error("No current player found");
      return;
    }

    console.log("Updating ready status:", {
      playerId: gameState.currentPlayer.id,
      isReady,
    });

    try {
      const { data, error } = await supabase
        .from("players")
        .update({ is_ready: isReady })
        .eq("id", gameState.currentPlayer.id)
        .select();

      if (error) {
        console.error("Update error:", error);
        throw error;
      }

      console.log("Update successful:", data);

      // Immediately update local state
      setGameState((prev) => ({
        ...prev,
        currentPlayer: prev.currentPlayer
          ? { ...prev.currentPlayer, is_ready: isReady }
          : null,
        players: prev.players.map((p) =>
          p.id === gameState.currentPlayer?.id ? { ...p, is_ready: isReady } : p
        ),
      }));

      toast.success(isReady ? "You're ready!" : "Ready status removed");
    } catch (error: any) {
      console.error("Failed to update ready status:", error);
      toast.error(error.message || "Failed to update ready status");
    }
  };

  const submitAnswer = async (answerIndex: number, timeRemaining: number) => {
    if (!gameState.currentPlayer || !gameState.room) return;

    try {
      const currentQuestion =
        gameState.questions[gameState.room.current_question_index];
      const answeredQuestions = [
        ...gameState.currentPlayer.answered_questions,
        currentQuestion.id,
      ];

      // Calculate score
      const isCorrect = answerIndex === currentQuestion.correct_answer;
      const pointsEarned = isCorrect
        ? 100 + Math.floor((timeRemaining / currentQuestion.time_limit) * 50)
        : 0;
      const newScore = gameState.currentPlayer.score + pointsEarned;

      console.log("Submitting answer:", {
        answerIndex,
        correctAnswer: currentQuestion.correct_answer,
        isCorrect,
        pointsEarned,
        newScore,
      });

      const { error } = await supabase
        .from("players")
        .update({
          current_answer: answerIndex,
          answer_time: timeRemaining,
          answered_questions: answeredQuestions,
          score: newScore,
        })
        .eq("id", gameState.currentPlayer.id);

      if (error) throw error;

      // Update local state immediately
      setGameState((prev) => ({
        ...prev,
        currentPlayer: prev.currentPlayer
          ? {
              ...prev.currentPlayer,
              score: newScore,
              answered_questions: answeredQuestions,
            }
          : null,
        players: prev.players.map((p) =>
          p.id === gameState.currentPlayer?.id
            ? { ...p, score: newScore, answered_questions: answeredQuestions }
            : p
        ),
      }));

      if (isCorrect) {
        toast.success(`Correct! +${pointsEarned} points`);
      } else {
        toast.error("Wrong answer!");
      }
    } catch (error: any) {
      console.error("Submit answer error:", error);
      toast.error("Failed to submit answer");
    }
  };

  const startGame = async () => {
    if (!gameState.isHost || !gameState.room) return;

    try {
      const { error } = await supabase
        .from("rooms")
        .update({ status: "active" })
        .eq("id", gameState.room.id);

      if (error) throw error;
      toast.success("Game started!");
    } catch (error: any) {
      toast.error("Failed to start game");
    }
  };

  const nextQuestion = async () => {
    if (!gameState.isHost || !gameState.room) {
      console.error("Cannot move to next question:", {
        isHost: gameState.isHost,
        hasRoom: !!gameState.room,
      });
      return;
    }

    try {
      const nextIndex = gameState.room.current_question_index + 1;
      console.log("Updating room to next question:", {
        roomId: gameState.room.id,
        currentIndex: gameState.room.current_question_index,
        nextIndex,
      });

      const { data, error } = await supabase
        .from("rooms")
        .update({ current_question_index: nextIndex })
        .eq("id", gameState.room.id)
        .select();

      if (error) {
        console.error("Next question error:", error);
        throw error;
      }

      console.log("Next question update successful:", data);

      // Immediately update local state as fallback
      setGameState((prev) => ({
        ...prev,
        room: prev.room
          ? { ...prev.room, current_question_index: nextIndex }
          : null,
      }));

      toast.success("Next question!");
    } catch (error: any) {
      console.error("Failed to move to next question:", error);
      toast.error("Failed to move to next question");
    }
  };

  const endGame = async () => {
    if (!gameState.isHost || !gameState.room) return;

    try {
      const { error } = await supabase
        .from("rooms")
        .update({ status: "finished" })
        .eq("id", gameState.room.id);

      if (error) throw error;
      toast.success("Game ended!");
    } catch (error: any) {
      toast.error("Failed to end game");
    }
  };

  return {
    gameState,
    loading,
    updatePlayerReady,
    submitAnswer,
    startGame,
    nextQuestion,
    endGame,
    refetch: fetchGameData,
  };
}
