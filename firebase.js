import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, getDocs, collection, query, where,
  addDoc, deleteDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Configuración del proyecto ShopsZX.
const firebaseConfig = {
  apiKey: "AIzaSyB7NBC1dKwpDeQ4AXzY8EPCskWIEhIhfgc",
  authDomain: "shopszx-c840b.firebaseapp.com",
  projectId: "shopszx-c840b",
  storageBucket: "shopszx-c840b.firebasestorage.app",
  messagingSenderId: "134284338087",
  appId: "1:134284338087:web:5f53954c4675a22b5bcc82",
  measurementId: "G-PSZ32KEE3D"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const cleanSlug = value => String(value || "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .trim()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "")
  .slice(0, 40);

export { auth, cleanSlug, onAuthStateChanged, signOut };

export async function registerBusiness({ email, password, name, slug, whatsapp }) {
  slug = cleanSlug(slug);
  if (!String(name || "").trim() || !slug) {
    throw new Error("Escribe el nombre y el enlace de tu negocio.");
  }

  const existing = await getDocs(query(collection(db, "shops"), where("slug", "==", slug)));
  if (!existing.empty) throw new Error("Ese enlace ya está ocupado. Prueba con otro.");

  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;

  await setDoc(doc(db, "shops", uid), {
    ownerUid: uid,
    name: name.trim(),
    slug,
    whatsapp: String(whatsapp || "").replace(/\D/g, ""),
    description: "",
    logoUrl: "",
    published: true,
    createdAt: serverTimestamp()
  });

  return { user: credential.user, shopId: uid, slug };
}

export async function getOwnerShop(uid) {
  const snapshot = await getDoc(doc(db, "shops", uid));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function chooseShopPlan(uid, planId) {
  const plans = {
    weekly: { id: "weekly", name: "Semanal", price: 5000, currency: "COP", duration: "1 semana" },
    monthly: { id: "monthly", name: "Mensual", price: 15000, currency: "COP", duration: "1 mes" },
    yearly: { id: "yearly", name: "Anual", price: 120000, currency: "COP", duration: "1 año" }
  };

  const plan = plans[planId];
  if (!plan) throw new Error("El plan seleccionado no es válido.");

  const shopRef = doc(db, "shops", uid);
  const snapshot = await getDoc(shopRef);
  if (!snapshot.exists()) throw new Error("No encontramos el negocio asociado a esta cuenta.");

  const existing = snapshot.data().membership;
  if (existing && ["weekly", "monthly", "yearly"].includes(existing.id)) {
    return existing;
  }

  const membership = {
    ...plan,
    status: "selected",
    paymentStatus: "not_integrated",
    selectedAt: serverTimestamp()
  };

  await setDoc(shopRef, { membership }, { merge: true });
  return membership;
}

export async function getShopBySlug(slug) {
  const result = await getDocs(query(
    collection(db, "shops"),
    where("slug", "==", cleanSlug(slug)),
    where("published", "==", true)
  ));
  if (result.empty) return null;
  const item = result.docs[0];
  return { id: item.id, ...item.data() };
}

export async function getProducts(shopId) {
  const snapshot = await getDocs(collection(db, "shops", shopId, "products"));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function saveProduct(shopId, product) {
  const id = String(product.id || crypto.randomUUID());
  await setDoc(doc(db, "shops", shopId, "products", id), {
    ...product, id, updatedAt: serverTimestamp()
  });
  return id;
}

export async function removeProduct(shopId, id) {
  await deleteDoc(doc(db, "shops", shopId, "products", String(id)));
}

export async function getOrders(shopId) {
  const snapshot = await getDocs(collection(db, "shops", shopId, "orders"));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function createOrder(shopId, order) {
  const result = await addDoc(collection(db, "shops", shopId, "orders"), {
    ...order, createdAt: serverTimestamp()
  });
  return result.id;
}

export async function updateShop(shopId, data) {
  await setDoc(doc(db, "shops", shopId), data, { merge: true });
}
