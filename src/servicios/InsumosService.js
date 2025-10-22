import { 
    collection, 
    addDoc, 
    getDocs, 
    updateDoc, 
    deleteDoc, 
    doc 
    } from "firebase/firestore";
    import { db } from "../config/firebaseConfig";

    const INSUMOS_COLLECTION = "insumos";

    // 🟢 Crear
    export const crearInsumo = async (nuevoInsumo) => {
    try {
        await addDoc(collection(db, INSUMOS_COLLECTION), nuevoInsumo);
    } catch (error) {
        console.error("Error al crear insumo:", error);
    }
    };

    // 🟡 Leer todos
    export const obtenerInsumos = async () => {
    try {
        const snapshot = await getDocs(collection(db, INSUMOS_COLLECTION));
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error al obtener insumos:", error);
        return [];
    }
    };

    // 🟠 Actualizar
    export const actualizarInsumo = async (id, datosActualizados) => {
    try {
        const ref = doc(db, INSUMOS_COLLECTION, id);
        await updateDoc(ref, datosActualizados);
    } catch (error) {
        console.error("Error al actualizar insumo:", error);
    }
    };

    // 🔴 Eliminar
    export const eliminarInsumo = async (id) => {
    try {
        const ref = doc(db, INSUMOS_COLLECTION, id);
        await deleteDoc(ref);
    } catch (error) {
        console.error("Error al eliminar insumo:", error);
    }
    };