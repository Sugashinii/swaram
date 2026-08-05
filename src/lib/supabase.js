import { createClient } from '@supabase/supabase-js'

console.log("SUPABASE FILE LOADED");


const supabaseUrl = 'https://bhyawmzvypxupbjcchmk.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJoeWF3bXp2eXB4dXBiamNjaG1rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyOTExOTYsImV4cCI6MjA2ODg2NzE5Nn0.9z55p_dK3_V0VpX42O32c4Y-1Xh4j8Qh3g2f8r9a3Q0'



console.log("URL:", supabaseUrl);
console.log("KEY exists:", !!supabaseAnonKey);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;