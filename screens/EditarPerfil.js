import React, { useState, useEffect, useMemo } from "react";
import {
    View,
    TextInput,
    Image,
    TouchableOpacity,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { uploadToCloudinary } from "../src/cloudinaryUpload";
import { db, auth } from "../src/config/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { MaterialIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

const patterns = {
    name: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,50}$/,
    city: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,50}$/,
    phone: /^\+?\d{7,15}$/,
};

export default function EditarPerfilScreen({ navigation }) {
    const [userData, setUserData] = useState({});
    const [image, setImage] = useState(null);
    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [touched, setTouched] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            const userRef = doc(db, "users", auth.currentUser.uid);
            const snap = await getDoc(userRef);
            if (snap.exists()) {
                const data = snap.data();
                setUserData(data);
                setImage(data.photoURL);
                // fecha
                if (data?.fechaNacimiento) {
                    const d =
                        typeof data.fechaNacimiento?.toDate === "function"
                            ? data.fechaNacimiento.toDate()
                            : new Date(data.fechaNacimiento);
                    if (!isNaN(d)) setDate(d);
                }
            }
        };
        fetchUser();
    }, []);

    const toggleDatePicker = () => setShowPicker(!showPicker);

    const onChangeDate = (_event, selectedDate) => {
        setShowPicker(false);
        if (selectedDate) {
            setDate(selectedDate);
            setUserData((prev) => ({ ...prev, fechaNacimiento: selectedDate }));
        }
    };

    const setField = (key, value) => {
        setUserData((prev) => ({ ...prev, [key]: value }));
        setTouched((prev) => ({ ...prev, [key]: true }));
    };

    const errors = useMemo(() => {
        const e = {};
        e.firstname =
            userData.firstname &&
            userData.firstname.trim() !== "" &&
            !patterns.name.test(userData.firstname.trim())
                ? "Nombre inválido (2–50, solo letras)"
                : "";
        e.lastname =
            userData.lastname &&
            userData.lastname.trim() !== "" &&
            !patterns.name.test(userData.lastname.trim())
                ? "Apellido inválido (2–50, solo letras)"
                : "";
        e.ciudad =
            userData.ciudad &&
            userData.ciudad.trim() !== "" &&
            !patterns.city.test(userData.ciudad.trim())
                ? "Ciudad inválida"
                : "";
        e.telefono =
            userData.telefono &&
            userData.telefono.trim() !== "" &&
            !patterns.phone.test(userData.telefono.trim())
                ? "Teléfono inválido (7–15 dígitos)"
                : "";
        return e;
    }, [userData]);

    const formIsValid = useMemo(
        () => Object.values(errors).every((x) => !x),
        [errors]
    );

    const pickImageAndUpload = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });
        if (!result.canceled) {
            const imageUri = result.assets[0].uri;
            const photoURL = await uploadToCloudinary(imageUri);
            setImage(photoURL);
        }
    };

    const confirmSave = () => {
        if (!formIsValid) {
            return Alert.alert(
                "Revisá los datos",
                "Hay campos con formato inválido."
            );
        }
        Alert.alert(
            "Confirmar cambios",
            "¿Estás segura/o de realizar esta modificación?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Guardar", style: "destructive", onPress: handleSave },
            ]
        );
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const userRef = doc(db, "users", auth.currentUser.uid);

            // Enviar solo campos con valor (no sobreescribir con vacío)
            const payload = {};
            const entries = {
                firstname: userData.firstname,
                lastname: userData.lastname,
                ciudad: userData.ciudad,
                telefono: userData.telefono,
                fechaNacimiento: userData.fechaNacimiento || date,
                photoURL: image,
            };
            Object.entries(entries).forEach(([k, v]) => {
                if (v !== undefined && v !== null && String(v).trim?.() !== "")
                    payload[k] = v;
            });

            await updateDoc(userRef, payload);
            Alert.alert("Listo", "Perfil actualizado correctamente");
            navigation.goBack();
        } catch (e) {
            console.error(e);
            Alert.alert("Error", "No se pudieron guardar los cambios.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={pickImageAndUpload}
                    style={styles.profileImageContainer}
                >
                    <Image
                        source={{
                            uri:
                                image ||
                                "https://cdn-icons-png.flaticon.com/512/149/149071.png",
                        }}
                        style={styles.profileImage}
                    />
                    <View style={styles.iconContainer}>
                        <MaterialIcons
                            name="camera-alt"
                            size={24}
                            color="white"
                        />
                    </View>
                </TouchableOpacity>
                <Text style={styles.editPrompt}>
                    Toca la imagen para cambiarla
                </Text>
            </View>

            {/* Nombre */}
            <Field
                label="Nombre"
                value={userData.firstname || ""}
                onChangeText={(t) => setField("firstname", t)}
                error={touched.firstname ? errors.firstname : ""}
                autoCapitalize="words"
            />

            {/* Apellido */}
            <Field
                label="Apellido"
                value={userData.lastname || ""}
                onChangeText={(t) => setField("lastname", t)}
                error={touched.lastname ? errors.lastname : ""}
                autoCapitalize="words"
            />

            {/* Ciudad */}
            <Field
                label="Ciudad"
                value={userData.ciudad || ""}
                onChangeText={(t) => setField("ciudad", t)}
                error={touched.ciudad ? errors.ciudad : ""}
                autoCapitalize="words"
            />

            {/* Fecha de nacimiento */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Fecha de nacimiento</Text>
                <TouchableOpacity onPress={toggleDatePicker}>
                    <TextInput
                        style={styles.input}
                        value={date.toLocaleDateString()}
                        editable={false}
                        placeholder="Selecciona tu fecha de nacimiento"
                    />
                </TouchableOpacity>
                {showPicker && (
                    <DateTimePicker
                        mode="date"
                        display="spinner"
                        value={date}
                        onChange={onChangeDate}
                    />
                )}
            </View>

            {/* Teléfono */}
            <Field
                label="Teléfono"
                value={userData.telefono || ""}
                onChangeText={(t) => setField("telefono", t)}
                error={touched.telefono ? errors.telefono : ""}
                keyboardType="phone-pad"
            />

            <TouchableOpacity
                style={[
                    styles.acceptButton,
                    !formIsValid || saving ? { opacity: 0.6 } : null,
                ]}
                onPress={confirmSave}
                disabled={!formIsValid || saving}
            >
                <Text style={styles.acceptButtonText}>
                    {saving ? "Guardando..." : "Guardar Cambios"}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

function Field({ label, error, style, ...props }) {
    return (
        <View style={styles.inputContainer}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                {...props}
                style={[styles.input, error ? styles.inputError : null, style]}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: "#fff",
        paddingHorizontal: 25,
        paddingTop: 20,
        paddingBottom: 40,
        alignItems: "center",
    },
    header: { alignItems: "center", marginBottom: 25 },
    profileImageContainer: { position: "relative" },
    profileImage: { width: 120, height: 120, borderRadius: 60 },
    iconContainer: {
        position: "absolute",
        bottom: 5,
        right: 5,
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 8,
        borderRadius: 20,
    },
    editPrompt: {
        fontSize: 14,
        fontWeight: "400",
        color: "#555",
        marginTop: 10,
    },
    inputContainer: { width: "100%", marginBottom: 20 },
    label: { fontSize: 14, fontWeight: "bold", color: "#333", marginBottom: 8 },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 12,
        color: "#333",
        backgroundColor: "#f9f9f9",
        fontSize: 16,
    },
    inputError: { borderColor: "#d02" },
    error: { color: "#d02", marginTop: 6, fontSize: 12 },
    acceptButton: {
        backgroundColor: "#000",
        borderRadius: 10,
        paddingVertical: 15,
        alignItems: "center",
        marginTop: 25,
        width: "100%",
    },
    acceptButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});