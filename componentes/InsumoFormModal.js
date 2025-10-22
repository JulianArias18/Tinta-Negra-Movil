// components/InsumoFormModal.js
import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TextInput, Button, StyleSheet, ScrollView, Alert } from 'react-native';

// Definimos la estructura inicial de tu insumo
const initialState = {
    nombre: '',
    descripcion: '',
    categoria: '',
    precio: '',
    stock: '',
    stock_minimo: '',
    unidad_medida: '',
    };

    export default function InsumoFormModal({ visible, onClose, onSave, insumoActual }) {
    const [formData, setFormData] = useState(initialState);

    // Este useEffect vigila si 'insumoActual' cambia
    useEffect(() => {
        if (insumoActual) {
        // Si estamos editando, rellenamos el formulario
        // Convertimos los números a string para los inputs
        setFormData({
            nombre: insumoActual.nombre || '',
            descripcion: insumoActual.descripcion || '',
            categoria: insumoActual.categoria || '',
            precio: String(insumoActual.precio || ''),
            stock: String(insumoActual.stock || ''),
            stock_minimo: String(insumoActual.stock_minimo || ''),
            unidad_medida: insumoActual.unidad_medida || '',
        });
        } else {
        // Si estamos creando, usamos el estado inicial vacío
        setFormData(initialState);
        }
    }, [insumoActual, visible]); // Se resetea si 'insumoActual' o 'visible' cambian

    // Función genérica para actualizar cualquier campo del formulario
    const handleChange = (name, value) => {
        setFormData(prevState => ({
        ...prevState,
        [name]: value,
        }));
    };

    const handleSaveClick = () => {
        // Validamos que los campos principales no estén vacíos
        if (!formData.nombre || !formData.precio || !formData.stock || !formData.stock_minimo) {
        Alert.alert('Campos incompletos', 'Por favor, completa nombre, precio, stock y stock mínimo.');
        return;
        }

        // Preparamos el objeto con los datos, convirtiendo a número los necesarios
        const insumoData = {
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        categoria: formData.categoria,
        precio: formData.precio, // Firestore maneja bien los strings de números
        stock: formData.stock,
        stock_minimo: formData.stock_minimo,
        unidad_medida: formData.unidad_medida,
        };

        onSave(insumoData); // Enviamos los datos a la pantalla principal
        handleClose(); // Cerramos el modal
    };

    const handleClose = () => {
        setFormData(initialState); // Reseteamos el formulario
        onClose();
    };

    return (
        <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={handleClose}
        style={styles.modal}
        >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
            {/* Usamos ScrollView por si el formulario es muy largo */}
            <ScrollView>
                <Text style={styles.modalTitle}>
                {insumoActual ? 'Editar Insumo' : 'Nuevo Insumo'}
                </Text>
                
                <Text style={styles.label}>Nombre</Text>
                <TextInput
                placeholder="Nombre del insumo"
                value={formData.nombre}
                onChangeText={(text) => handleChange('nombre', text)}
                style={styles.input}
                />

                <Text style={styles.label}>Descripción</Text>
                <TextInput
                placeholder="Descripcion del insumo"
                value={formData.descripcion}
                onChangeText={(text) => handleChange('descripcion', text)}
                style={styles.input}
                />

                <Text style={styles.label}>Categoría</Text>
                <TextInput
                placeholder="Categoria del insumo"
                value={formData.categoria}
                onChangeText={(text) => handleChange('categoria', text)}
                style={styles.input}
                />

                <Text style={styles.label}>Unidad de Medida</Text>
                <TextInput
                placeholder="Unidad de medida del insumo"
                value={formData.unidad_medida}
                onChangeText={(text) => handleChange('unidad_medida', text)}
                style={styles.input}
                />

                {/* --- Campos Numéricos --- */}
                <View style={styles.row}>
                <View style={styles.column}>
                    <Text style={styles.label}>Precio</Text>
                    <TextInput
                    placeholder="Precio del insumo"
                    value={formData.precio}
                    onChangeText={(text) => handleChange('precio', text)}
                    style={styles.input}
                    keyboardType="numeric"
                    />
                </View>
                <View style={styles.column}>
                    <Text style={styles.label}>Stock Actual</Text>
                    <TextInput
                    placeholder="Stock actual"
                    value={formData.stock}
                    onChangeText={(text) => handleChange('stock', text)}
                    style={styles.input}
                    keyboardType="numeric"
                    />
                </View>
                </View>
                
                <Text style={styles.label}>Stock Mínimo</Text>
                <TextInput
                placeholder="Stock minimo de reposicion"
                value={formData.stock_minimo}
                onChangeText={(text) => handleChange('stock_minimo', text)}
                style={styles.input}
                keyboardType="numeric"
                />
                
                {/* --- Botones --- */}
                <View style={styles.buttonContainer}>
                <Button title="Cancelar" onPress={handleClose} color="#ff3a3ad7" borderRadius='8px' />
                <Button title="Guardar" onPress={handleSaveClick} color="#000000ff"/>
                </View>
            </ScrollView>
            </View>
        </View>
        </Modal>
    );
    }

    // --- ESTILOS (Mejorados para el formulario) ---
    const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        width:"100%",
    },
    modalContent: {
        width: '90%',
        height:'90%',
        maxHeight: '90%', 
        backgroundColor: 'white',
        padding: 20,
        elevation: 5,
        width:"100%",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 5,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 10,
        borderRadius: 5,
        marginBottom: 15,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    column: {
        flex: 1,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
        
    },
});