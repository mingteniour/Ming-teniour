const translations = {
  ar: {dir:"rtl", eyebrow:"المركز التربوي ودروس الدعم والنوادي الثقافية", heading:"مرحبا بكم في مينغ تنيور", intro:"فضاء رقمي لتنظيم العمل ومتابعة التلامذة.", loginTitle:"تسجيل الدخول", emailLabel:"البريد الإلكتروني", passwordLabel:"كلمة المرور", loginBtn:"دخول", note:"هذه واجهة أولية فقط. لم يتم ربط المصادقة بعد، لذلك لا تدخل بياناتك الحقيقية.", switch:"Français"},
  fr: {dir:"ltr", eyebrow:"Centre éducatif, soutien scolaire et clubs culturels", heading:"Bienvenue à Ming Teniour", intro:"Un espace numérique pour organiser le centre et suivre les élèves.", loginTitle:"Connexion", emailLabel:"Adresse e-mail", passwordLabel:"Mot de passe", loginBtn:"Se connecter", note:"Ceci est une interface de démonstration. L’authentification n’est pas encore connectée. N’entrez pas vos vrais identifiants.", switch:"العربية"}
};
let language = "ar";
document.getElementById("langBtn").addEventListener("click", () => {
  language = language === "ar" ? "fr" : "ar";
  const t = translations[language];
  document.documentElement.lang = language;
  document.documentElement.dir = t.dir;
  for (const id of ["eyebrow","heading","intro","loginTitle","emailLabel","passwordLabel","loginBtn","loginNote"]) {
    document.getElementById(id).textContent = t[id];
  }
  document.getElementById("langBtn").textContent = t.switch;
});
document.getElementById("loginBtn").addEventListener("click", () => {
  alert(language === "ar" ? "واجهة تجريبية: المصادقة لم تُربط بعد." : "Démo : l’authentification n’est pas encore configurée.");
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
