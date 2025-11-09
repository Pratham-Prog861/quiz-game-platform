'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { LogIn } from 'lucide-react'

interface JoinRoomDialogProps {
  userId: string
  username: string
}

export function JoinRoomDialog({ userId, username }: JoinRoomDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [roomCode, setRoomCode] = useState('')

  const handleJoin = async () => {
    if (!roomCode.trim()) {
      toast.error('Please enter a room code')
      return
    }

    setLoading(true)
    try {
      const { data: rooms, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('room_code', roomCode.toUpperCase())

      if (roomError) throw roomError

      if (!rooms || rooms.length === 0) {
        toast.error('Room not found')
        return
      }

      const room = rooms[0]

      if (room.status !== 'waiting') {
        toast.error('Game already in progress')
        return
      }

      const { data: players, error: playersError } = await supabase
        .from('players')
        .select('*')
        .eq('room_id', room.id)

      if (playersError) throw playersError

      if (players && players.length >= room.max_players) {
        toast.error('Room is full')
        return
      }

      const existingPlayer = players?.find((p: any) => p.user_id === userId)
      if (existingPlayer) {
        console.log("Player already exists, redirecting");
        router.push(`/room/${room.id}`)
        return
      }

      console.log("Creating player with userId:", userId);
      
      const { data: playerData, error: insertError } = await supabase
        .from('players')
        .insert({
          user_id: userId,
          room_id: room.id,
          username,
          score: 0,
          is_ready: false,
          is_host: false,
          answered_questions: [],
        })
        .select()

      if (insertError) {
        console.error("Player creation error:", insertError);
        throw insertError;
      }
      
      console.log("Player created:", playerData);

      toast.success('Joined room successfully!')
      router.push(`/room/${room.id}`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to join room')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className="gap-2">
          <LogIn className="h-5 w-5" />
          Join with Code
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join a Room</DialogTitle>
          <DialogDescription>Enter the 6-character room code to join</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="roomCode">Room Code</Label>
            <Input
              id="roomCode"
              placeholder="ABC123"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="text-center text-2xl font-mono tracking-widest"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleJoin} disabled={loading || roomCode.length !== 6}>
            {loading ? 'Joining...' : 'Join Room'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
