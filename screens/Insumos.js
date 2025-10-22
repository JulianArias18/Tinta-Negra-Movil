import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
    obtenerInsumos,
    eliminarInsumo,
    crearInsumo,
    actualizarInsumo,
    } from '../src/servicios/InsumosService'
    import InsumoFormModal from '../componentes/InsumoFormModal'; // <-- Crearemos este componente a continuación

    export default function Insumos() {
    const [insumos, setInsumos] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedInsumo, setSelectedInsumo] = useState(null);

    // Función para cargar los datos
    const fetchInsumos = async () => {
        const data = await obtenerInsumos();
        setInsumos(data);
    };

    // useFocusEffect se ejecuta cada vez que la pantalla vuelve a estar en foco
    useFocusEffect(
        useCallback(() => {
        fetchInsumos();
        }, [])
    );

    // --- MANEJADORES DE ACCIONES ---

    // 1. Abrir modal para CREAR
    const handleCreate = () => {
        setSelectedInsumo(null); // No hay ningún insumo seleccionado
        setModalVisible(true);
    };

    // 2. Abrir modal para ACTUALIZAR
    const handleEdit = (insumo) => {
        setSelectedInsumo(insumo); // Guarda el insumo que queremos editar
        setModalVisible(true);
    };

    // 3. Manejador para ELIMINAR
    const handleDelete = (id) => {
        Alert.alert(
        'Confirmar Eliminación',
        '¿Estás seguro de que quieres eliminar este insumo?',
        [
            { text: 'Cancelar', style: 'cancel' },
            {
            text: 'Eliminar',
            style: 'destructive',
            onPress: async () => {
                await eliminarInsumo(id);
                await fetchInsumos(); // Refresca la lista
            },
            },
        ]
        );
    };

    // 4. Manejador para GUARDAR (Crea o Actualiza)
    const handleSave = async (insumoData) => {
        try {
        if (selectedInsumo) {
            // Si hay un insumo seleccionado, estamos actualizando
            await actualizarInsumo(selectedInsumo.id, insumoData);
        } else {
            // Si no, estamos creando uno nuevo
            await crearInsumo(insumoData);
        }
        await fetchInsumos(); // Refresca la lista
        setModalVisible(false); // Cierra el modal
        } catch (error) {
        console.error('Error al guardar:', error);
        Alert.alert('Error', 'No se pudo guardar el insumo.');
        }
    };

    // --- RENDERIZADO ---

    const renderInsumo = ({ item }) => (
        <View style={styles.itemContainer}>
        <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{item.nombre}</Text>
            <Text style={styles.itemSubtitle}>Cantidad: {item.stock}</Text>
        </View>
        <View style={styles.itemActions}>
            <Button title="Editar" onPress={() => handleEdit(item)} color="#000000ff" />
            <Button title="Borrar" onPress={() => handleDelete(item.id)} color="#000000ff" />
        </View>
        </View>
    );

    return (
        <View style={styles.container}>
        <Button title="Agregar Nuevo Insumo" onPress={handleCreate} color="#000000ff" />
        <FlatList
            data={insumos}
            renderItem={renderInsumo}
            keyExtractor={(item) => item.id}
            style={styles.list}
        />
        <InsumoFormModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            onSave={handleSave}
            insumoActual={selectedInsumo} // Pasa el insumo a editar (o null si es nuevo)
        />
        </View>
    );
    }

    // --- ESTILOS ---
    const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
        backgroundColor: '#ffffffff',

    },
    list: {
        marginTop: 10,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 15,
        marginVertical: 5,
        borderRadius: 8,
        elevation: 2,
    },
    itemInfo: {
        flex: 1,
    },
    itemTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    itemSubtitle: {
        fontSize: 14,
        color: '#666',
    },
    itemActions: {
        flexDirection: 'row',
        gap: 5,
    },
});