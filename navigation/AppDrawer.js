import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
    createDrawerNavigator,
    DrawerContentScrollView, // Componente para hacer scroll en el menú
    DrawerItemList,          // Renderiza tus <Drawer.Screen> automáticamente
    } from '@react-navigation/drawer';

    // --- Tus pantallas ---
    import Insumos from '../screens/Insumos';
    import AppTabs from './AppTabs';

    // --- Lógica de Firebase Auth ---
    import { auth } from '../src/config/firebaseConfig'; 
    import { signOut } from 'firebase/auth';
    import  { useToast } from '../componentes/Alert'; 
    // --- (Opcional) Icono para el botón ---
    import Ionicons from 'react-native-vector-icons/Ionicons';

    const Drawer = createDrawerNavigator();

    // -----------------------------------------------------------------
    // 1. CREA EL COMPONENTE DE CONTENIDO DEL MENÚ PERSONALIZADO
    // -----------------------------------------------------------------
    function CustomDrawerContent(props) {
            const { show: showToast } = useToast();
            const handleLogOut = async () => {
                try {
                    await signOut(auth);
                    showToast({ type: "success", text: "Se cerro sesión correctamente" }); 
                    props.navigation.replace('Login');
                } catch (error) {
                    showToast({ type: "error", text: "No se pudo cerrar sesión" });
                }
            };

    return (
        <View style={{ flex: 1 }}>
        {/* Parte 1: El contenido normal del menú (Insumos, Productos, etc.) */}
        <DrawerContentScrollView {...props}>
            <DrawerItemList {...props} />
        </DrawerContentScrollView>

        {/* Parte 2: Tu botón de "Cerrar Sesión" personalizado */}
        <View style={styles.logoutSection}>
            <TouchableOpacity onPress={handleLogOut} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={22} color="#000000ff" />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
            </TouchableOpacity>
        </View>
        </View>
    );
    }

    export default function AppDrawer() {
    return (
        <Drawer.Navigator
        initialRouteName="Insumos"
        screenOptions={{
            headerShown: true,
            headerTitleAlign: 'center',
            drawerStyle: {
            backgroundColor: '#ffffffff', 
            width: 300, 
            },
            drawerActiveTintColor: '#ffffff',
            drawerInactiveTintColor: '#000000ff', 
            drawerActiveBackgroundColor: '#000000de',
            drawerLabelStyle: {
            fontSize: 16, 
            },
        }}

        drawerContent={(props) => <CustomDrawerContent {...props} />}
        >
        {/* Estas pantallas se renderizarán automáticamente por 'DrawerItemList' */}
        <Drawer.Screen name="Insumos" component={Insumos} options={{
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="brush-outline" size={size} color={color} />
                    )
                }} />
        <Drawer.Screen name="Productos" component={'productos'} options={{
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="cube-outline" size={size} color={color} />
                    )
                }} /> 
        <Drawer.Screen name="Proveedores" component={'proveedores'} options={{
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="people-outline" size={size} color={color} />
                    )
                }} />
        <Drawer.Screen name="Pedidos" component={'pedidos'} options={{
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="receipt-outline" size={size} color={color} />
                    )
                }} />
        <Drawer.Screen 
            name="Inicio" 
            component={AppTabs} 
            options={{ headerShown: false,
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="home-outline" size={size} color={color} />
                    ) }} 
        />
        </Drawer.Navigator>
    );
    }

    // --- (Opcional) Estilos para el botón de logout ---
    const styles = StyleSheet.create({
    logoutSection: {
        padding: 20,
        borderTopWidth: 1.5,
        borderTopColor: '#e0e0e0',
        marginBottom:26,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    logoutText: {
        marginLeft: 15,
        fontSize: 16,
        fontWeight: '600',
        color: '#000000ff',
    }
});