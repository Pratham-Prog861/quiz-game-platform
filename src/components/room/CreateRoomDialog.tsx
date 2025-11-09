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
import { generateRoomCode } from '@/lib/utils'
import { Category } from '@/types'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'

interface CreateRoomDialogProps {
  userId: string
  username: string
}

const categories: Category[] = ['General', 'Science', 'History', 'Sports', 'Entertainment']

const sampleQuestions = {
  General: [
    { q: 'What is the capital of France?', opts: ['London', 'Berlin', 'Paris', 'Madrid'], ans: 2 },
    { q: 'Which planet is known as the Red Planet?', opts: ['Venus', 'Mars', 'Jupiter', 'Saturn'], ans: 1 },
  ],
  Science: [
    { q: 'What is H2O?', opts: ['Oxygen', 'Hydrogen', 'Water', 'Carbon'], ans: 2 },
    { q: 'What is the speed of light?', opts: ['300,000 km/s', '150,000 km/s', '450,000 km/s', '600,000 km/s'], ans: 0 },
  ],
  History: [
    { q: 'When did World War II end?', opts: ['1943', '1944', '1945', '1946'], ans: 2 },
    { q: 'Who was the first US President?', opts: ['Jefferson', 'Washington', 'Adams', 'Lincoln'], ans: 1 },
  ],
  Sports: [
    { q: 'How many players in a soccer team?', opts: ['9', '10', '11', '12'], ans: 2 },
    { q: 'Where were the 2020 Olympics held?', opts: ['Beijing', 'London', 'Tokyo', 'Rio'], ans: 2 },
  ],
  Entertainment: [
    { q: 'Who directed Titanic?', opts: ['Spielberg', 'Cameron', 'Nolan', 'Tarantino'], ans: 1 },
    { q: 'Which band sang "Bohemian Rhapsody"?', opts: ['Beatles', 'Queen', 'Led Zeppelin', 'Pink Floyd'], ans: 1 },
  ],
}

export function CreateRoomDialog({ userId, username }: CreateRoomDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    roomName: '',
    category: 'General' as Category,
    maxPlayers: 4,
    isPrivate: false,
  })

  const handleCreate = async () => {
    if (!formData.roomName.trim()) {
      toast.error('Please enter a room name')
      return
    }

    setLoading(true)
    try {
      const roomCode = generateRoomCode()

      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({
          room_code: roomCode,
          room_name: formData.roomName,
          host_id: userId,
          status: 'waiting',
          is_private: formData.isPrivate,
          max_players: formData.maxPlayers,
          category: formData.category,
          current_question_index: 0,
        })
        .select()
        .single()

      if (roomError) throw roomError

      console.log("Creating player with userId:", userId);
      
      const { data: playerData, error: playerError } = await supabase
        .from('players')
        .insert({
          user_id: userId,
          room_id: room.id,
          username,
          score: 0,
          is_ready: false,
          is_host: true,
          answered_questions: [],
        })
        .select()

      if (playerError) {
        console.error("Player creation error:", playerError);
        throw playerError;
      }
      
      console.log("Player created:", playerData);

      const questions = sampleQuestions[formData.category] || sampleQuestions.General
      const questionInserts = questions.map((q, i) => ({
        room_id: room.id,
        question: q.q,
        options: q.opts,
        correct_answer: q.ans,
        category: formData.category,
        difficulty: 'medium' as const,
        time_limit: 20,
        question_order: i,
      }))

      const { error: questionsError } = await supabase
        .from('questions')
        .insert(questionInserts)

      if (questionsError) throw questionsError

      toast.success('Room created successfully!')
      router.push(`/room/${room.id}`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to create room')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Create Room
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a New Room</DialogTitle>
          <DialogDescription>Set up your quiz room and invite friends to join</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="roomName">Room Name</Label>
            <Input
              id="roomName"
              placeholder="My Awesome Quiz"
              value={formData.roomName}
              onChange={(e) => setFormData({ ...formData, roomName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as Category })}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxPlayers">Max Players</Label>
            <Input
              id="maxPlayers"
              type="number"
              min={2}
              max={10}
              value={formData.maxPlayers}
              onChange={(e) => setFormData({ ...formData, maxPlayers: parseInt(e.target.value) })}
            />
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isPrivate"
              checked={formData.isPrivate}
              onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
              className="h-4 w-4"
            />
            <Label htmlFor="isPrivate">Private Room</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={loading}>
            {loading ? 'Creating...' : 'Create Room'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
