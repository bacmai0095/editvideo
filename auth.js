import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// DÁN Project URL và Publishable key của Supabase vào đây.
// Không bao giờ đưa service_role key vào website.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, storage:window.localStorage }
});
const $ = id => document.getElementById(id);
let currentUser = null;

function notify(message, success=false) {
  const box=$("authMessage");
  if(!box){alert(message);return}
  box.textContent=message;box.style.display="block";
  box.style.color=success?"#31d49a":"#ff6b78";
}
function showAuthMode(mode) {
  ["login","register","forgot","reset"].forEach(x=>{const el=$(x+"Form");if(el)el.hidden=x!==mode});
  const box=$("authMessage");if(box)box.style.display="none";
}
async function refreshAuth() {
  const {data,error}=await supabase.auth.getUser();
  currentUser=error?null:data.user;
  renderUser();
  window.dispatchEvent(new CustomEvent("member-auth-ready",{detail:{user:currentUser}}));
}
function renderUser() {
  const header=$("headerUser");
  if(header)header.textContent=currentUser?.email||"Chỉnh sửa video ngay trên thiết bị";
}
async function register() {
  const email=$("registerEmail").value.trim(), password=$("registerPassword").value, confirm=$("registerConfirm").value;
  if(!email||!password)return notify("Vui lòng nhập email và mật khẩu.");
  if(password.length<8)return notify("Mật khẩu phải có ít nhất 8 ký tự.");
  if(password!==confirm)return notify("Hai mật khẩu không khớp.");
  $("registerBtn").disabled=true;
  try{
    const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
    if(error)throw error;
    if(data.session){notify("Đăng ký thành công!",true);await refreshAuth()}
    else notify("Đã tạo tài khoản. Hãy kiểm tra email để xác nhận.",true);
  }catch(e){notify("Không thể đăng ký: "+e.message)}
  finally{$("registerBtn").disabled=false}
}
async function login() {
  const email=$("loginEmail").value.trim(),password=$("loginPassword").value;
  if(!email||!password)return notify("Vui lòng nhập email và mật khẩu.");
  $("loginBtn").disabled=true;
  try{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;notify("Đăng nhập thành công!",true);await refreshAuth()}
  catch(e){notify("Đăng nhập thất bại: "+e.message)}
  finally{$("loginBtn").disabled=false}
}
async function logout() {
  const {error}=await supabase.auth.signOut();
  if(error)return notify("Lỗi đăng xuất: "+error.message);
  currentUser=null;showAuthMode("login");notify("Bạn đã đăng xuất.",true);await refreshAuth();
}
async function forgotPassword() {
  const email=$("forgotEmail").value.trim();if(!email)return notify("Vui lòng nhập email.");
  try{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;notify("Nếu email hợp lệ, liên kết khôi phục đã được gửi.",true)}
  catch(e){notify("Không thể gửi email: "+e.message)}
}
async function updatePassword() {
  const password=$("newPassword").value,confirm=$("newPasswordConfirm").value;
  if(password.length<8)return notify("Mật khẩu mới phải có ít nhất 8 ký tự.");
  if(password!==confirm)return notify("Hai mật khẩu không khớp.");
  try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;notify("Đổi mật khẩu thành công!",true);showAuthMode("login");await refreshAuth()}
  catch(e){notify("Không thể đổi mật khẩu: "+e.message)}
}
$("registerBtn").addEventListener("click",register);
$("loginBtn").addEventListener("click",login);
$("logoutBtn").addEventListener("click",logout);
$("forgotBtn").addEventListener("click",forgotPassword);
$("updatePasswordBtn").addEventListener("click",updatePassword);
$("showRegister").addEventListener("click",()=>showAuthMode("register"));
$("showLogin").addEventListener("click",()=>showAuthMode("login"));
$("showForgot").addEventListener("click",()=>showAuthMode("forgot"));
$("backLogin").addEventListener("click",()=>showAuthMode("login"));
supabase.auth.onAuthStateChange((event,session)=>{
  currentUser=session?.user||null;
  if(event==="PASSWORD_RECOVERY")showAuthMode("reset");
  if(event==="SIGNED_OUT")showAuthMode("login");
  setTimeout(()=>{renderUser();window.dispatchEvent(new CustomEvent("member-auth-ready",{detail:{user:currentUser}}))},0);
});
window.supabaseMember=supabase;
window.getCurrentMember=()=>currentUser;
window.refreshMemberAuth=refreshAuth;
showAuthMode("login");
refreshAuth();
