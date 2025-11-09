# Realtime Issues Fix

## Issues Fixed:

1. ✅ Players not showing up without refresh
2. ✅ Next question not loading automatically
3. ✅ Better realtime debugging

## Changes Made:

### 1. Fixed Realtime Callbacks (useGame.ts)

- Wrapped realtime callbacks in `useCallback` to prevent re-subscriptions
- Added console logging for debugging
- Proper dependency arrays

### 2. Fixed Question State Reset (room/[id]/page.tsx)

- Reset all state when question changes
- Added logging to track question changes
- Clear countdown timer on question change

### 3. Enhanced Realtime Hook (useRealtime.ts)

- Added detailed console logging
- Unique channel names to prevent conflicts
- Status logging for subscription state

## Testing Steps:

### Test 1: Realtime Connection

1. Visit: http://localhost:3000/test-realtime
2. Check if status shows "SUBSCRIBED" (green dot)
3. Click "Test Insert" button
4. You should see "✅ Realtime event: INSERT" in logs
5. If not working, check Supabase Dashboard → Database → Replication

### Test 2: Players Showing Up

1. Open browser window 1: Create a room as Player 1
2. Open browser window 2 (or incognito): Join the room as Player 2
3. Window 1 should automatically show Player 2 (no refresh needed)
4. Check console for: "Players update received, refetching..."

### Test 3: Question Progression

1. Start a game with 2 players
2. Both players answer the question
3. You should see "Next question in 3..." countdown
4. After 3 seconds, next question loads automatically
5. Check console for: "Question changed: ..."

## If Realtime Still Not Working:

### Check Supabase Dashboard:

1. Go to your Supabase project
2. Click "Database" → "Replication"
3. Make sure these tables are enabled:
   - ✅ rooms
   - ✅ players
   - ✅ questions
   - ✅ leaderboard

### Re-run Migration:

If tables aren't in replication, run this SQL:

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE players;
ALTER PUBLICATION supabase_realtime ADD TABLE questions;
ALTER PUBLICATION supabase_realtime ADD TABLE leaderboard;
```

### Check Browser Console:

You should see logs like:

- "Setting up realtime for players"
- "Realtime subscription status for players: SUBSCRIBED"
- "Realtime event on players: ..."

## Common Issues:

### Issue: "Subscription status: CHANNEL_ERROR"

**Solution**: Check that RLS policies allow anonymous users to read

### Issue: No realtime events received

**Solution**:

1. Check Supabase Dashboard → Database → Replication
2. Make sure tables are enabled
3. Try re-running the ALTER PUBLICATION commands

### Issue: Events received but UI not updating

**Solution**: Check console for errors in the callback functions

## Console Commands for Debugging:

Open browser console and run:

```javascript
// Check if Supabase client is working
console.log(window.supabase);

// Manually test realtime
const channel = supabase
  .channel("test")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "players",
    },
    (payload) => console.log("Event:", payload)
  )
  .subscribe((status) => console.log("Status:", status));
```
