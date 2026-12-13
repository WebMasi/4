import {
  auth, registerBusiness, getOwnerShop, chooseShopPlan, signOut, onAuthStateChanged
} from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const $ = id => document.getElementById(id);
const authView = $("authView");
const plansView = $("plansView");
const authMessage = $("authMessage");
const planMessage = $("planMessage");
const registerButton = $("register");
const loginButton = $("login");
const planButtons = [...document.querySelectorAll(".choose-plan")];

let currentUser = null;
let busy = false;

function showAuthMessage(text) { authMessage.textContent = text || ""; }
function showPlanMessage(text) { planMessage.textContent = text || ""; }

function displayPlans(user) {
  currentUser = user;
  authView.hidden = true;
  plansView.hidden = false;
  $("planUser").textContent = `Cuenta: ${user.email || "usuario"}. Selecciona un plan para tu negocio.`;
  showPlanMessage("");
  planButtons.forEach(button => { button.disabled = false; });
}

function displayAuth() {
  plansView.hidden = true;
  authView.hidden = false;
}

async function continueAccordingToPlan(user) {
  if (!user) {
    displayAuth();
    showAuthMessage("Inicia sesión para continuar.");
    return;
  }

  showAuthMessage("");
  loginButton.disabled = true;
  try {
    const shop = await getOwnerShop(user.uid);
    if (!shop) {
      displayAuth();
      showAuthMessage("No encontramos el negocio asociado a esta cuenta. Verifica que el registro se haya completado.");
      return;
    }

    const membership = shop.membership;
    if (membership && ["weekly", "monthly", "yearly"].includes(membership.id)) {
      location.href = "75632.html";
      return;
    }

    displayPlans(user);
  } catch (error) {
    displayAuth();
    showAuthMessage(`No se pudo consultar el plan en Firestore: ${error.message || "inténtalo de nuevo."}`);
  } finally {
    loginButton.disabled = false;
  }
}

registerButton.addEventListener("click", async () => {
  if (busy) return;
  const email = $("email").value.trim();
  const password = $("password").value;
  const name = $("shopName").value.trim();
  const slug = $("shopSlug").value.trim();
  const whatsapp = $("shopWhatsapp").value.trim();

  if (!email || !password || !name || !slug) {
    showAuthMessage("Completa el nombre del negocio, el enlace, el correo y la contraseña.");
    return;
  }

  busy = true;
  registerButton.disabled = true;
  showAuthMessage("Creando tu cuenta y tu negocio…");
  try {
    const result = await registerBusiness({ email, password, name, slug, whatsapp });
    showAuthMessage("");
    displayPlans(result.user);
  } catch (error) {
    showAuthMessage(error.message || "No se pudo crear la cuenta.");
  } finally {
    busy = false;
    registerButton.disabled = false;
  }
});

loginButton.addEventListener("click", async () => {
  if (busy) return;
  const email = $("email").value.trim();
  const password = $("password").value;
  if (!email || !password) {
    showAuthMessage("Escribe tu correo electrónico y contraseña.");
    return;
  }

  busy = true;
  loginButton.disabled = true;
  showAuthMessage("Verificando tu cuenta…");
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await continueAccordingToPlan(credential.user);
  } catch (error) {
    showAuthMessage(error.message || "No se pudo iniciar sesión.");
  } finally {
    busy = false;
    loginButton.disabled = false;
  }
});

planButtons.forEach(button => {
  button.addEventListener("click", async () => {
    if (!currentUser || busy) return;
    busy = true;
    planButtons.forEach(item => { item.disabled = true; });
    button.textContent = "GUARDANDO…";
    showPlanMessage("");

    try {
      await chooseShopPlan(currentUser.uid, button.dataset.plan);
      showPlanMessage("Plan guardado correctamente. Abriendo tu panel…");
      location.href = "75632.html";
    } catch (error) {
      showPlanMessage(error.message || "No se pudo guardar el plan. Inténtalo de nuevo.");
      planButtons.forEach(item => { item.disabled = false; });
      button.textContent = `ELEGIR ${button.dataset.plan === "weekly" ? "SEMANAL" : button.dataset.plan === "monthly" ? "MENSUAL" : "ANUAL"}`;
    } finally {
      busy = false;
    }
  });
});

$("logout").addEventListener("click", async () => {
  try {
    await signOut(auth);
    currentUser = null;
    displayAuth();
    $("registerFields").hidden = false;
    loginButton.textContent = "INICIAR SESIÓN";
    showAuthMessage("Sesión cerrada.");
  } catch (error) {
    showPlanMessage(error.message || "No se pudo cerrar la sesión.");
  }
});

// No redirige automáticamente al abrir la página. Si hay una sesión activa,
// el usuario debe pulsar continuar para comprobar su plan.
onAuthStateChanged(auth, user => {
  currentUser = user;
  if (user) {
    $("authIntro").textContent = "Hay una sesión activa. Pulsa continuar para comprobar tu plan.";
    loginButton.textContent = "CONTINUAR A MI TIENDA";
    $("registerFields").hidden = true;
    registerButton.hidden = true;
  } else {
    $("authIntro").textContent = "Crea tu tienda o inicia sesión para administrarla.";
    loginButton.textContent = "INICIAR SESIÓN";
    $("registerFields").hidden = false;
    registerButton.hidden = false;
  }
});
