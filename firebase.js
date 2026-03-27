import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDdnx_a8hvjzulIsZQomgM3cs7o3owo_qw",
    authDomain: "sabor-brasileiro-ee892.firebaseapp.com",
    projectId: "sabor-brasileiro-ee892",
    storageBucket: "sabor-brasileiro-ee892.firebasestorage.app",
    messagingSenderId: "177053033727",
    appId: "1:177053033727:web:da265f4185cd6b0b9bd8ca",
    measurementId: "G-XWLCR3ENDC"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export async function salvarPedidoFirebase(pedidoData) {
    try {
        await addDoc(collection(db, "pedidos"), {
            ...pedidoData,
            criadoEm: serverTimestamp()
        });
        return true;
    } catch (e) {
        console.error("Erro Firebase:", e);
        return false;
    }
}

export async function salvarClienteFirebase(clienteData) {
    try {
        await addDoc(collection(db, "clientes"), {
            ...clienteData,
            dataCadastro: serverTimestamp()
        });
        return true;
    } catch (e) {
        console.error("Erro Firebase:", e);
        return false;
    }
}