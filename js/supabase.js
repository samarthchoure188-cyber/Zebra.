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

export async function sendEmailOtp(email, redirectPage = 'dashboard.html', shouldCreateUser = true) {
  const targetUrl = new URL(redirectPage, `${window.location.origin}/`).toString();
  return await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser,
      emailRedirectTo: targetUrl
    }
  });
}

export async function verifyEmailOtp(email, token) {
  return await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email'
  });
}

export async function signInWithEmailPassword(email, password) {
  return await supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmailPassword(email, password, redirectPage = 'dashboard.html') {
  const targetUrl = new URL(redirectPage, `${window.location.origin}/`).toString();
  return await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: targetUrl }
  });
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
  if (!user) return { error: { message: 'Please sign in first.' } };

  return await supabase
    .from('creators')
    .insert([{ ...profile, user_id: user.id, email: user.email }]);
}

export async function registerAdvertiser(brand) {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Please sign in first.' } };

  return await supabase
    .from('advertisers')
    .insert([{ ...brand, user_id: user.id }]);
}
