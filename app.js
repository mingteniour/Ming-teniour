
const SUPABASE_URL = "https://yuqgrmrqvuxfrjlomywa.supabase.co";
const SUPABASE_KEY = "sb_publishable_hyYxxv6JX6xuH8qG9IMBLQ__aGSNuT4";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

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

const note = document.getElementById("loginNote");
const loginBtn = document.getElementById("loginBtn");

document.getElementById("langBtn").addEventListener("click", () => {
  language = language === "ar" ? "fr" : "ar";
  const t = translations[language];

  document.documentElement.lang = language;
  document.documentElement.dir = t.dir;

  for (const id of [
    "eyebrow", "heading", "intro", "loginTitle",
    "emailLabel", "passwordLabel", "loginBtn", "loginNote"
  ]) {
    document.getElementById(id).textContent = t[id];
  }

  document.getElementById("langBtn").textContent = t.switch;
});

loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    note.textContent = language === "ar"
      ? "الرجاء إدخال البريد الإلكتروني وكلمة المرور."
      : "Veuillez saisir votre e-mail et votre mot de passe.";
    return;
  }

  loginBtn.disabled = true;
  note.textContent = language === "ar"
    ? "جاري التحقق من الحساب..."
    : "Vérification du compte...";

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("full_name, role")
      .eq("id", data.user.id)
      .single();

    if (profileError) throw profileError;

    if (profile.role !== "admin") {
      await client.auth.signOut();
      throw new Error("ADMIN_ONLY");
    }

    note.textContent = language === "ar"
      ? "مرحبا " + profile.full_name + "، تم تسجيل الدخول بنجاح. فضاء الإدارة سيُضاف في المرحلة القادمة."
      : "Bienvenue " + profile.full_name + ". Connexion réussie. L'espace administration sera ajouté prochainement.";

    document.getElementById("password").value = "";

  } catch (error) {
    let message;

    if (error.message === "ADMIN_ONLY") {
      message = language === "ar"
        ? "هذا الحساب ليس حساب مدير."
        : "Ce compte n'est pas un compte administrateur.";
    } else {
      message = language === "ar"
        ? "تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور."
        : "Connexion impossible. Vérifiez votre e-mail et mot de passe.";
    }

    note.textContent = message;
  } finally {
    loginBtn.disabled = false;
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
