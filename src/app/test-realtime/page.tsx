'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function TestRealtimePage() {
  const [logs, setLogs] = useState<string[]>([])
  const [isListening, setIsListening] = useState(false)

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [`${timestamp}: ${message}`, ...prev].slice(0, 20))
  }

  useEffect(() => {
    addLog('Page loaded')

    // Test realtime subscription
    const channel = supabase
      .channel('test-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'players',
        },
        (payload) => {
          addLog(`✅ Realtime event: ${payload.eventType}`)
          console.log('Realtime payload:', payload)
        }
      )
      .subscribe((status) => {
        addLog(`Subscription status: ${status}`)
        setIsListening(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const testInsert = async () => {
    addLog('Testing insert...')
    const { data, error } = await supabase
      .from('players')
      .insert({
        user_id: '00000000-0000-0000-0000-000000000000',
        room_id: '00000000-0000-0000-0000-000000000000',
        username: 'Test Player ' + Date.now(),
        score: 0,
        is_ready: false,
        is_host: false,
        answered_questions: []
      })
      .select()

    if (error) {
      addLog(`❌ Insert error: ${error.message}`)
    } else {
      addLog(`✅ Insert successful`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800 p-8">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Realtime Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="font-medium">
                {isListening ? 'Listening for changes' : 'Not connected'}
              </span>
            </div>

            <Button onClick={testInsert}>
              Test Insert (should trigger realtime event)
            </Button>

            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs space-y-1 max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <div className="text-gray-500">No logs yet...</div>
              ) : (
                logs.map((log, i) => (
                  <div key={i}>{log}</div>
                ))
              )}
            </div>

            <div className="p-4 bg-blue-50 rounded-lg text-sm">
              <p className="font-bold mb-2">Instructions:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Check if status shows "SUBSCRIBED"</li>
                <li>Click "Test Insert" button</li>
                <li>You should see a realtime event logged</li>
                <li>If not, check Supabase dashboard → Database → Replication</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
