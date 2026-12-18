
const SUPABASE_URL ="https://padkhwdkyvasfyqtmkxg.supabase.co/";
const SUPABASE_KEY = "sb_publishable_1lpox6skXTVB99qFmJVN5A_UXRLGBjw";

const { createClient } = supabase;

window.supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
