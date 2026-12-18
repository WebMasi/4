import {
  auth, registerBusiness, getOwnerShop, chooseShopPlan, signOut, onAuthStateChanged
} from "./firebase.js";
import {
  signInWithEmailAndPassword, sendPasswordResetEmail, setPersistence,
  browserLocalPersistence, browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const $ = id => document.getElementById(id);
const authView = $("authView");
const plansView = $("plansView");
const loginForm = $("loginForm");
const registerForm = $("registerForm");
const loginTab = $("loginTab");
const registerTab = $("registerTab");
const feedback = $("feedback");
const planFeedback = $("planFeedback");
const planButtons = [...document.querySelectorAll(".choose-plan")];
let currentUser = null;
let busy = false;

function message(target, text, type = "error") {
  target.textContent = text || "";
  target.className = text ? `message show ${type}` : "message";
}
function switchTab(mode) {
  const registering = mode === "register";
  loginForm.hidden = registering;
  registerForm.hidden = !registering;
  loginTab.classList.toggle("active", !registering);
  registerTab.classList.toggle("active", registering);
  loginTab.setAttribute("aria-selected", String(!registering));
  registerTab.setAttribute("aria-selected", String(registering));
  message(feedback, "");
}
loginTab.addEventListener("click", () => switchTab("login"));
registerTab.addEventListener("click", () => switchTab("register"));

function setFormBusy(form, loading, label) {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = loading;
  button.textContent = loading ? "Procesando…" : label;
}
function displayPlans(user) {
  currentUser = user;
  authView.hidden = true;
  plansView.hidden = false;
  $("planUser").textContent = `Cuenta: ${user.email || "usuario"}. Selecciona un plan para tu negocio.`;
  message(planFeedback, "");
  planButtons.forEach(button => { button.disabled = false; });
}
function displayAuth() {
  plansView.hidden = true;
  authView.hidden = false;
  switchTab("login");
}

async function continueAccordingToPlan(user) {
  if (!user) return displayAuth();
  message(feedback, "Comprobando tu tienda y tu plan…", "success");
  try {
    const shop = await getOwnerShop(user.uid);
    if (!shop) {
      message(feedback, "No encontramos una tienda asociada a esta cuenta. Si el registro quedó incompleto, revisa Firebase.");
      return;
    }
    const membership = shop.membership;
    if (membership && ["weekly", "monthly", "yearly"].includes(membership.id)) {
      window.location.href = "75632.html";
      return;
    }
    displayPlans(user);
  } catch (error) {
    message(feedback, `No se pudo consultar tu tienda en Firestore: ${error.message || "inténtalo de nuevo."}`);
  }
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  busy = true;
  setFormBusy(loginForm, true, "Iniciar sesión");
  message(feedback, "Verificando tu cuenta…", "success");
  try {
    if (currentUser) {
      await continueAccordingToPlan(currentUser);
    } else {
      const email = $("loginEmail").value.trim();
      const password = $("loginPassword").value;
      await setPersistence(auth, $("rememberMe").checked ? browserLocalPersistence : browserSessionPersistence);
      const credential = await signInWithEmailAndPassword(auth, email, password);
      currentUser = credential.user;
      await continueAccordingToPlan(credential.user);
    }
  } catch (error) {
    message(feedback, friendlyError(error.code, error.message));
  } finally {
    busy = false;
    setFormBusy(loginForm, false, currentUser ? "Verificar mi cuenta" : "Iniciar sesión");
  }
});

registerForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  const payload = {
    name: $("shopName").value.trim(),
    slug: $("shopSlug").value.trim(),
    whatsapp: $("shopWhatsapp").value.trim(),
    email: $("registerEmail").value.trim(),
    password: $("registerPassword").value
  };
  if (!payload.name || !payload.slug || !payload.email || !payload.password) {
    return message(feedback, "Completa el nombre del negocio, el enlace, el correo y la contraseña.");
  }
  busy = true;
  setFormBusy(registerForm, true, "Crear mi tienda");
  message(feedback, "Creando tu cuenta y reservando el enlace de tu tienda…", "success");
  try {
    const result = await registerBusiness(payload);
    currentUser = result.user;
    displayPlans(result.user);
  } catch (error) {
    message(feedback, friendlyError(error.code, error.message));
  } finally {
    busy = false;
    setFormBusy(registerForm, false, "Crear mi tienda");
  }
});

$("forgotPassword").addEventListener("click", async () => {
  const email = $("loginEmail").value.trim();
  if (!email) return message(feedback, "Escribe tu correo electrónico para enviarte el enlace de recuperación.");
  try {
    await sendPasswordResetEmail(auth, email);
    message(feedback, "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.", "success");
  } catch (error) {
    message(feedback, friendlyError(error.code, error.message));
  }
});

planButtons.forEach(button => {
  button.addEventListener("click", async () => {
    if (!currentUser || busy) return;
    busy = true;
    planButtons.forEach(item => { item.disabled = true; });
    const original = button.textContent;
    button.textContent = "Guardando…";
    message(planFeedback, "");
    try {
      await chooseShopPlan(currentUser.uid, button.dataset.plan);
      message(planFeedback, "Plan guardado. Abriendo tu panel de personalización…", "success");
      window.location.href = "75632.html";
    } catch (error) {
      message(planFeedback, error.message || "No se pudo guardar el plan. Inténtalo de nuevo.");
      planButtons.forEach(item => { item.disabled = false; });
      button.textContent = original;
    } finally {
      busy = false;
    }
  });
});

$("signOutButton").addEventListener("click", async () => {
  try {
    await signOut(auth);
    currentUser = null;
    $("loginEmail").readOnly = false;
    $("loginPassword").required = true;
    displayAuth();
    message(feedback, "Has cerrado sesión.", "success");
  } catch (error) {
    message(planFeedback, error.message || "No se pudo cerrar la sesión.");
  }
});

// Una sesión activa no redirige por sí sola: el usuario pulsa Continuar.
onAuthStateChanged(auth, user => {
  currentUser = user;
  if (user) {
    $("authIntro").textContent = "Ya hay una sesión activa. Pulsa continuar para comprobar tu plan.";
    $("loginEmail").value = user.email || "";
    $("loginEmail").readOnly = true;
    $("loginPassword").required = false;
    $("loginButton").textContent = "Verificar mi cuenta";
    registerTab.disabled = true;
    registerTab.title = "Cierra sesión para registrar otra tienda.";
  } else {
    $("authIntro").textContent = "Ingresa tus datos para continuar.";
    $("loginEmail").readOnly = false;
    $("loginPassword").required = true;
    $("loginButton").textContent = "Iniciar sesión";
    registerTab.disabled = false;
    registerTab.title = "";
  }
});

function friendlyError(code, fallback = "") {
  const errors = {
    "auth/email-already-in-use": "Ese correo ya tiene una cuenta. Intenta iniciar sesión.",
    "auth/invalid-email": "El formato del correo no es válido.",
    "auth/weak-password": "La contraseña es demasiado débil. Usa al menos 6 caracteres.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/user-not-found": "No encontramos una cuenta con ese correo.",
    "auth/wrong-password": "La contraseña es incorrecta.",
    "auth/too-many-requests": "Hubo demasiados intentos. Espera un momento y vuelve a intentarlo.",
    "auth/network-request-failed": "No se pudo conectar. Revisa tu conexión a internet."
  };
  return errors[code] || fallback || "Ocurrió un error. Verifica tus datos e inténtalo de nuevo.";
}
