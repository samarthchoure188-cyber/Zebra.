import {
  supabase,
  getCurrentUser,
  signInWithGoogle,
  sendEmailOtp,
  verifyEmailOtp,
  signInWithEmailPassword,
  signUpWithEmailPassword
} from './js/supabase.js';

const REDIRECT_PAGE = 'creator.html'; // 'advertiser.html' on advertiser.html
const authBox = document.getElementById('auth-box');
const form = document.getElementById('creator-form'); // 'advertiser-form' on advertiser.html

const menuView = document.getElementById('auth-menu');
const signupView = document.getElementById('auth-signup-view');
const loginView = document.getElementById('auth-login-view');
const msg = document.getElementById('auth-msg');

function setMsg(text, isError = false) {
  msg.className = isError ? 'text-sm text-center text-red-400' : 'text-sm text-center text-[#D4FF00]';
  msg.textContent = text;
}

function showView(view) {
  menuView.classList.add('hidden');
  signupView.classList.add('hidden');
  loginView.classList.add('hidden');
  view.classList.remove('hidden');
  msg.textContent = '';
}

function revealForm(user) {
  if (!user) return;
  authBox.classList.add('hidden');
  form.classList.remove('hidden');
  const emailField = document.getElementById('contact_email');
  if (emailField && !emailField.value) emailField.value = user.email || '';
}

document.getElementById('google-login-btn').onclick = () => signInWithGoogle(REDIRECT_PAGE);
document.getElementById('open-signup-btn').onclick = () => showView(signupView);
document.getElementById('open-login-btn').onclick = () => showView(loginView);
document.querySelectorAll('[data-back-menu]').forEach((btn) => {
  btn.onclick = () => showView(menuView);
});

// Sign-up: send verification code
document.getElementById('su-send-code-btn').onclick = async () => {
  const email = document.getElementById('su-email').value.trim();
  if (!email) return setMsg('Enter your email first.', true);
  const { error } = await sendEmailOtp(email, REDIRECT_PAGE, true);
  if (error) return setMsg(error.message, true);
  setMsg('Verification code sent. Check your inbox or spam.');
};

// Sign-up: verify code
document.getElementById('su-verify-btn').onclick = async () => {
  const email = document.getElementById('su-email').value.trim();
  const token = document.getElementById('su-code').value.trim();
  if (!email || !token) return setMsg('Enter email and verification code.', true);
  const { data, error } = await verifyEmailOtp(email, token);
  if (error) return setMsg(error.message, true);
  setMsg('Email verified. Click Continue → or set your password.');
  if (data?.session) revealForm(data.user);
};

// Sign-up: create account with password
document.getElementById('su-continue-btn').onclick = async () => {
  const email = document.getElementById('su-email').value.trim();
  const pw = document.getElementById('su-password').value;
  const confirm = document.getElementById('su-confirm').value;
  if (!email || pw.length < 6) return setMsg('Enter email and password (6+ chars).', true);
  if (pw !== confirm) return setMsg('Passwords do not match.', true);

  const { data, error } = await signUpWithEmailPassword(email, pw, REDIRECT_PAGE);
  if (error) return setMsg(error.message, true);
  if (data?.session) revealForm(data.user);
  else setMsg('Account created. Verify your email, then log in.');
};

// Login: email + password
document.getElementById('li-continue-btn').onclick = async () => {
  const email = document.getElementById('li-email').value.trim();
  const pw = document.getElementById('li-password').value;
  if (!email || !pw) return setMsg('Enter your email and password.', true);

  const { data, error } = await signInWithEmailPassword(email, pw);
  if (error) return setMsg(error.message, true);
  revealForm(data.user);
};

// Login: forgot password reset email
document.getElementById('forgot-pw-btn').onclick = async () => {
  const email = document.getElementById('li-email').value.trim();
  if (!email) return setMsg('Enter your email above first.', true);
  const redirectTo = new URL(REDIRECT_PAGE, `${window.location.origin}/`).toString();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) return setMsg(error.message, true);
  setMsg('Password reset link sent to your email.');
};

revealForm(await getCurrentUser());
supabase.auth.onAuthStateChange((_event, session) => revealForm(session?.user));
