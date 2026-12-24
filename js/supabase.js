import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://jmmvxrrsfieefmcdmsae.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_02oBDcdrY31pAUz1AU_xTQ_9efmWWTL';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export async function signInWithGoogle(redirectPage = 'dashboard.html') {
  const targetUrl = new URL(redirectPage, `${window.location.origin}/`).toString();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: targetUrl }
  });
  if (error) alert('Login error: ' + error.message);
}

export async function signOut() {
  await supabase.auth.signOut();
  window.location.href = 'index.html';
}

export async function getCurrentUser() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user ?? null;
}

export async function registerCreator(profile) {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Please sign in with Google first.' } };

  return await supabase
    .from('creators')
    .insert([{ ...profile, user_id: user.id, email: user.email }]);
}

export async function registerAdvertiser(brand) {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Please sign in with Google first.' } };

  return await supabase
    .from('advertisers')
    .insert([{ ...brand, user_id: user.id }]);
}
