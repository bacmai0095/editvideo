
import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

// ===================================
// AI VIDEO STUDIO - AUTHENTICATION
// ===================================

// THAY 2 GIÁ TRỊ BÊN DƯỚI BẰNG THÔNG TIN SUPABASE

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage
    }
  }
);

const $ = id => document.getElementById(id);

let currentUser = null;
let recoveryMode = false;

// ===================================
// NOTIFICATION
// ===================================

function notify(message, success = false) {
  const box = $("authMessage");

  if (!box) {
    alert(message);
    return;
  }

  box.textContent = message;
  box.style.display = "block";
  box.style.color = success ? "#16a34a" : "#ef4444";
}

// ===================================
// SWITCH AUTH SCREEN
// ===================================

function showAuthMode(mode) {
  $("loginForm").hidden = mode !== "login";
  $("registerForm").hidden = mode !== "register";
  $("forgotForm").hidden = mode !== "forgot";
  $("resetForm").hidden = mode !== "reset";

  $("authMessage").style.display = "none";
}

// ===================================
// REGISTER
// ===================================

async function register() {
  const email = $("registerEmail").value.trim();
  const password = $("registerPassword").value;
  const confirm = $("registerConfirm").value;

  if (!email || !password) {
    return notify("Vui lòng nhập email và mật khẩu.");
  }

  if (password.length < 8) {
    return notify("Mật khẩu phải có ít nhất 8 ký tự.");
  }

  if (password !== confirm) {
    return notify("Hai mật khẩu không khớp.");
  }

  $("registerBtn").disabled = true;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin +
          window.location.pathname
      }
    });

    if (error) throw error;

    if (data.session) {
      notify("Đăng ký thành công!", true);
      await refreshAuth();
    } else {
      notify(
        "Đăng ký thành công. Hãy kiểm tra email và nhấn liên kết xác nhận.",
        true
      );
    }
  } catch (error) {
    notify("Không thể đăng ký: " + error.message);
  } finally {
    $("registerBtn").disabled = false;
  }
}

// ===================================
// LOGIN
// ===================================

async function login() {
  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;

  if (!email || !password) {
    return notify("Vui lòng nhập email và mật khẩu.");
  }

  $("loginBtn").disabled = true;

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    notify("Đăng nhập thành công!", true);
    await refreshAuth();

  } catch (error) {
    notify("Đăng nhập thất bại: " + error.message);
  } finally {
    $("loginBtn").disabled = false;
  }
}

// ===================================
// LOGOUT
// ===================================

async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    notify("Lỗi đăng xuất: " + error.message);
    return;
  }

  currentUser = null;
  showAuthMode("login");
  notify("Bạn đã đăng xuất.", true);
  renderUser();
}

// ===================================
// FORGOT PASSWORD
// ===================================

async function forgotPassword() {
  const email = $("forgotEmail").value.trim();

  if (!email) {
    return notify("Vui lòng nhập email.");
  }

  try {
    const { error } =
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin +
          window.location.pathname
      });

    if (error) throw error;

    notify(
      "Nếu email hợp lệ, liên kết đặt lại mật khẩu sẽ được gửi đến hộp thư của bạn.",
      true
    );

  } catch (error) {
    notify("Không thể gửi email: " + error.message);
  }
}

// ===================================
// UPDATE PASSWORD
// ===================================

async function updatePassword() {
  const password = $("newPassword").value;
  const confirm = $("newPasswordConfirm").value;

  if (password.length < 8) {
    return notify("Mật khẩu mới phải có ít nhất 8 ký tự.");
  }

  if (password !== confirm) {
    return notify("Hai mật khẩu không khớp.");
  }

  try {
    const { error } = await supabase.auth.updateUser({
      password
    });

    if (error) throw error;

    recoveryMode = false;
    notify("Đổi mật khẩu thành công!", true);
    await refreshAuth();

  } catch (error) {
    notify("Không thể đổi mật khẩu: " + error.message);
  }
}

// ===================================
// LOAD USER SESSION
// ===================================

async function refreshAuth() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    currentUser = null;
  } else {
    currentUser = data.user;
  }

  renderUser();
}

function renderUser() {
  const loggedIn = $("memberLoggedIn");
  const loggedOut = $("memberLoggedOut");

  if (currentUser) {
    loggedIn.hidden = false;
    loggedOut.hidden = true;

    $("memberEmail").textContent =
      currentUser.email || "";

    $("memberName").textContent =
      currentUser.user_metadata?.full_name ||
      currentUser.email || "Thành viên";

    $("memberAvatar").src =
      currentUser.user_metadata?.avatar_url ||
      "https://www.gravatar.com/avatar/?d=mp";

  } else {
    loggedIn.hidden = true;
    loggedOut.hidden = false;
  }
}

// ===================================
// AUTH STATE LISTENER
// ===================================

supabase.auth.onAuthStateChange((event, session) => {
  setTimeout(async () => {
    currentUser = session?.user || null;

    if (event === "PASSWORD_RECOVERY") {
      recoveryMode = true;
      showAuthMode("reset");
    }

    if (event === "SIGNED_OUT") {
      currentUser = null;
      recoveryMode = false;
      showAuthMode("login");
    }

    renderUser();
  }, 0);
});

// ===================================
// CONNECT BUTTONS
// ===================================

$("registerBtn").addEventListener("click", register);
$("loginBtn").addEventListener("click", login);
$("logoutBtn").addEventListener("click", logout);
$("forgotBtn").addEventListener("click", forgotPassword);
$("updatePasswordBtn").addEventListener(
  "click", updatePassword
);

$("showRegister").addEventListener(
  "click", () => showAuthMode("register")
);

$("showLogin").addEventListener(
  "click", () => showAuthMode("login")
);

$("showForgot").addEventListener(
  "click", () => showAuthMode("forgot")
);

$("backLogin").addEventListener(
  "click", () => showAuthMode("login")
);

// ===================================
// INITIALIZE
// ===================================

window.supabaseMember = supabase;
window.getCurrentMember = () => currentUser;
window.refreshMemberAuth = refreshAuth;

showAuthMode("login");
refreshAuth();
