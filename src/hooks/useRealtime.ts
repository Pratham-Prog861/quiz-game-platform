"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { RealtimeChannel } from "@supabase/supabase-js";

type RealtimeCallback = (payload: any) => void;

export function useRealtime(
  table: string,
  callback: RealtimeCallback,
  enabled: boolean = true,
  filter?: string
) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!enabled) {
      console.log(`Realtime disabled for ${table}`);
      return;
    }

    console.log(`Setting up realtime for ${table}`, { filter });

    const channel = supabase
      .channel(`${table}-changes-${Date.now()}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: table,
          filter: filter,
        },
        (payload) => {
          console.log(`Realtime event on ${table}:`, payload);
          callback(payload);
        }
      )
      .subscribe((status) => {
        console.log(`Realtime subscription status for ${table}:`, status);
      });

    channelRef.current = channel;

    return () => {
      console.log(`Cleaning up realtime for ${table}`);
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [table, filter, enabled, callback]);

  return {
    unsubscribe: () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    },
  };
}
