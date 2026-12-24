import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://jmmvxrrsfieefmcdmsae.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'Sb_publishable_02oBDcdrY31pAUz1AU_xTQ_9efmWWTL';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Google Sign-In
export async function signInWithGoogle(redirectPage = 'dashboard.html') {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/${redirectPage}`
    }
  });
  if (error) alert('Login error: ' + error.message);
}

// Sign Out
export async function signOut() {
  await supabase.auth.signOut();
  window.location.href = 'index.html';
}

// Get Current User
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// Register Creator
export async function registerCreator(profile) {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Please sign in with Google first.' } };

  return await supabase
    .from('creators')
    .insert([{ ...profile, user_id: user.id, email: user.email }]);
}

// Register Advertiser
export async function registerAdvertiser(brand) {
  const user = await getCurrentUser();
  if (!user) return { error: { message: 'Please sign in with Google first.' } };

  return await supabase
    .from('advertisers')
    .insert([{ ...brand, user_id: user.id }]);
}
