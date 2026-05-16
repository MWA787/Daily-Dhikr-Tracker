import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ibylsrdtzvcattgzyhvq.supabase.co/rest/v1/'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlieWxzcmR0enZjYXR0Z3p5aHZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5MzA3NDMsImV4cCI6MjA5NDUwNjc0M30.VFZWJ2Ycve8iUai4hgA_pCw3Y2ZibsbF44qJbBVghB8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
