import axios from "axios";

export const uploadToCloudinary = async (imageUri) => {
    try {
    // 🔧 Datos de configuración de tu cuenta Cloudinary
    const CLOUD_NAME = "de1bsp2sl"; 
    const UPLOAD_PRESET = "perfil_upload"; 

    const data = new FormData();
    data.append("file", {
        uri: imageUri,
        type: "image/jpeg",
        name: "profile.jpg",
        });
        data.append("upload_preset", UPLOAD_PRESET);
        const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        data,
        {
            headers: { "Content-Type": "multipart/form-data" },
        }
        );

        return res.data.secure_url;
    } catch (error) {
        console.error("Error al subir imagen a Cloudinary:", error);
        throw error;
    }
};
