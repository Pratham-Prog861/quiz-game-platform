-- Fix RLS Policies for Players Table
-- Run this in Supabase SQL Editor if the Ready button isn't working

-- Drop existing policies
DROP POLICY IF EXISTS "Users can update their own player records" ON players;
DROP POLICY IF EXISTS "Users can delete their own player records" ON players;

-- Create new, more permissive policies for game functionality
-- Allow authenticated and anonymous users to update any player record
CREATE POLICY "Allow updates for game players" ON players FOR UPDATE 
USING (auth.role() = 'authenticated' OR auth.role() = 'anon')
WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- Allow authenticated and anonymous users to delete any player record
CREATE POLICY "Allow deletes for game players" ON players FOR DELETE 
USING (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- Also update rooms policy to allow anonymous users to update
DROP POLICY IF EXISTS "Host can update their rooms" ON rooms;
CREATE POLICY "Allow room updates for game" ON rooms FOR UPDATE 
USING (auth.role() = 'authenticated' OR auth.role() = 'anon')
WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'anon');
