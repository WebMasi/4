import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, deleteUser, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, getDocs, collection, query, where,
  addDoc, deleteDoc, serverTimestamp, runTransaction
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
  name = String(name || "").trim();
  if (!name || !slug) {
    throw new Error("Escribe el nombre del negocio y el enlace que quieres para tu tienda.");
  }

  // Primero se crea la cuenta. La reserva del enlace y la tienda se guardan
  // juntas en una transacción, sin consultar/listar la colección completa.
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;
  const slugRef = doc(db, "shopSlugs", slug);
  const shopRef = doc(db, "shops", uid);

  try {
    await runTransaction(db, async transaction => {
      const slugSnapshot = await transaction.get(slugRef);
      if (slugSnapshot.exists()) {
        throw new Error("Ese enlace ya está ocupado. Prueba con otro.");
      }

      transaction.set(slugRef, {
        ownerUid: uid,
        slug,
        createdAt: serverTimestamp()
      });

      transaction.set(shopRef, {
        ownerUid: uid,
        name,
        slug,
        whatsapp: String(whatsapp || "").replace(/\\D/g, ""),
        description: "",
        logoUrl: "",
        published: true,
        createdAt: serverTimestamp()
      });
    });
  } catch (error) {
    // Si no se pudo reservar el enlace/crear la tienda, no dejamos una
    // cuenta de autenticación incompleta.
    try { await deleteUser(credential.user); } catch (_) {}
    throw error;
  }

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
  const clean = cleanSlug(slug);
  if (!clean) return null;

  // El índice de enlaces permite localizar una tienda sin listar datos privados.
  const slugSnapshot = await getDoc(doc(db, "shopSlugs", clean));
  if (!slugSnapshot.exists()) return null;

  const ownerUid = slugSnapshot.data().ownerUid;
  if (!ownerUid) return null;

  const shopSnapshot = await getDoc(doc(db, "shops", ownerUid));
  if (!shopSnapshot.exists()) return null;

  const shop = { id: shopSnapshot.id, ...shopSnapshot.data() };
  return shop.published === true ? shop : null;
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
