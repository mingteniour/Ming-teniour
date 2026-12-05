
const SUPABASE_URL = "https://yuqgrmrqvuxfrjlomywa.supabase.co";
const SUPABASE_KEY = "sb_publishable_hyYxxv6JX6xuH8qG9IMBLQ__aGSNuT4";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ===============================
// اللغات
// ===============================

const translations = {
  ar: {
    dir: "rtl",
    eyebrow: "المركز التربوي ودروس الدعم والنوادي الثقافية",
    heading: "مرحبا بكم في مينغ تنيور",
    intro: "فضاء رقمي لتنظيم العمل ومتابعة التلامذة.",
    loginTitle: "تسجيل الدخول",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    loginBtn: "دخول",
    note: "أدخل البريد الإلكتروني وكلمة المرور للدخول.",
    switch: "Français"
  },

  fr: {
    dir: "ltr",
    eyebrow: "Centre éducatif, soutien scolaire et clubs culturels",
    heading: "Bienvenue à Ming Teniour",
    intro: "Un espace numérique pour organiser le centre et suivre les élèves.",
    loginTitle: "Connexion",
    emailLabel: "Adresse e-mail",
    passwordLabel: "Mot de passe",
    loginBtn: "Se connecter",
    note: "Entrez votre adresse e-mail et votre mot de passe.",
    switch: "العربية"
  }
};

let language = "ar";

// ===============================
// عناصر الصفحة
// ===============================

const note = document.getElementById("loginNote");
const loginBtn = document.getElementById("loginBtn");
const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");

function showMessage(message) {
  note.textContent = message;
}

// ===============================
// تغيير اللغة
// ===============================

document.getElementById("langBtn").addEventListener("click", () => {
  language = language === "ar" ? "fr" : "ar";

  const t = translations[language];

  document.documentElement.lang = language;
  document.documentElement.dir = t.dir;

  for (const id of [
    "eyebrow",
    "heading",
    "intro",
    "loginTitle",
    "emailLabel",
    "passwordLabel",
    "loginBtn",
    "loginNote"
  ]) {
    document.getElementById(id).textContent = t[id];
  }

  document.getElementById("langBtn").textContent = t.switch;
});

// ===============================
// فتح لوحة التحكم
// ===============================

async function openDashboard(user) {

  const { data: profile, error } = await client
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    await client.auth.signOut();
    throw new Error(
      language === "ar"
        ? "لم يتم العثور على ملف الحساب في قاعدة البيانات."
        : "Profil utilisateur introuvable dans la base de données."
    );
  }

  // حالياً لوحة التحكم مخصصة للمدير فقط
  if (profile.role !== "admin") {
    await client.auth.signOut();
    throw new Error("ADMIN_ONLY");
  }

  document.getElementById("adminName").textContent =
    (language === "ar" ? "مرحبا " : "Bienvenue ") +
    (profile.full_name || user.email);

  loginPanel.hidden = true;
  dashboard.hidden = false;
}

// ===============================
// تسجيل الدخول
// ===============================

loginBtn.addEventListener("click", async () => {

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showMessage(
      language === "ar"
        ? "الرجاء إدخال البريد الإلكتروني وكلمة المرور."
        : "Veuillez saisir votre e-mail et votre mot de passe."
    );
    return;
  }

  loginBtn.disabled = true;

  showMessage(
    language === "ar"
      ? "جاري التحقق من الحساب..."
      : "Vérification du compte..."
  );

  try {

    const { data, error } = await client.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      throw error;
    }

    await openDashboard(data.user);

    document.getElementById("password").value = "";

  } catch (error) {

    console.error("Login error:", error);

    let message;

    if (error.message === "ADMIN_ONLY") {

      message = language === "ar"
        ? "هذا الحساب ليس حساب مدير."
        : "Ce compte n'est pas un compte administrateur.";

    } else {

      message = language === "ar"
        ? "تعذر تسجيل الدخول. الخطأ: " + error.message
        : "Connexion impossible : " + error.message;
    }

    showMessage(message);

  } finally {

    loginBtn.disabled = false;
  }
});

// ===============================
// تسجيل الخروج
// ===============================

document.getElementById("logoutBtn").addEventListener("click", async () => {

  const { error } = await client.auth.signOut();

  if (error) {
    alert("تعذر تسجيل الخروج.");
    return;
  }

  dashboard.hidden = true;
  loginPanel.hidden = false;

  document.getElementById("password").value = "";

  showMessage(
    language === "ar"
      ? "تم تسجيل الخروج بنجاح."
      : "Déconnexion réussie."
  );
});

// ===============================
// أقسام لوحة التحكم
// ===============================

document.querySelectorAll(".module").forEach(button => {

  button.addEventListener("click", () => {

    const moduleName = button.dataset.module;

    const messages = {

      students: "قسم التلامذة: سنضيف إدارة ملفات التلامذة هنا.",

      parents: "قسم الأولياء: سنضيف حسابات الأولياء وربط أبنائهم هنا.",

      teachers: "قسم الأساتذة: سنضيف إدارة الأساتذة هنا.",

      classes: "قسم الأقسام: سنضيف المستويات والأقسام هنا.",

      schedules: "قسم الجداول: سنضيف جداول الدروس هنا.",

      attendance: "قسم الحضور والغياب: سنضيف تسجيل الحضور هنا.",

      grades: "قسم الأعداد: سنضيف متابعة النتائج هنا.",

      payments: "قسم الاستخلاصات: سنضيف متابعة الاشتراكات هنا."
    };

    alert(
      messages[moduleName] || "هذا القسم قيد التطوير."
    );

  });

});

// ===============================
// تشغيل Service Worker
// ===============================

if ("serviceWorker" in navigator) {

  window.addEventListener("load", () => {

    navigator.serviceWorker.register("./sw.js")
      .catch(error => {
        console.log("Service Worker:", error);
      });

  });

}
