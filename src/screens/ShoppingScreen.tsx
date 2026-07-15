import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    Alert,
    StyleSheet,
    ActivityIndicator,
    StatusBar,
    SafeAreaView,
    ListRenderItem
} from 'react-native';
import { ShoppingItem } from '../types';
import { useShoppingList } from '../hooks/useShoppingList';
import { Ionicons } from '@expo/vector-icons';

export const ShoppingScreen: React.FC = () => {
    const {
        items,
        loading,
        error,
        connectionStatus,
        addItem,
        toggleItem,
        deleteItem,
        resetList,
        refetch
    } = useShoppingList();

    const [newItem, setNewItem] = useState<string>('');
    const [isAdding, setIsAdding] = useState<boolean>(false);

    const handleAdd = useCallback(async (): Promise<void> => {
        if (!newItem.trim()) return;

        setIsAdding(true);
        try {
            await addItem(newItem);
            setNewItem('');
        } catch (err: any) {
            Alert.alert('Error', err.message || 'No se pudo añadir el artículo');
        } finally {
            setIsAdding(false);
        }
    }, [newItem, addItem]);

    const handleReset = useCallback((): void => {
        Alert.alert(
            'Confirmar Reset',
            '¿Estás seguro de que quieres borrar todos los artículos de la lista?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Sí, limpiar lista',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await resetList();
                        } catch (err: any) {
                            Alert.alert('Error', err.message || 'No se pudo resetear la lista');
                        }
                    }
                }
            ],
            { cancelable: true }
        );
    }, [resetList]);

    const sortedItems: ShoppingItem[] = [...items].sort((a: ShoppingItem, b: ShoppingItem) => {
        if (a.is_completed === b.is_completed) {
            return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        return a.is_completed ? 1 : -1;
    });

    const renderItem: ListRenderItem<ShoppingItem> = useCallback(({ item }) => (
        <View style={[styles.itemRow, item.is_completed && styles.itemCompleted]}>
            <TouchableOpacity
                onPress={() => toggleItem(item.id, item.is_completed)}
                style={styles.checkboxContainer}
            >
                <Ionicons
                    name={item.is_completed ? "checkbox" : "square-outline"}
                    size={28}
                    color={item.is_completed ? "#98D98E" : "#5A6B5C"}
                />
            </TouchableOpacity>

            <Text style={[styles.itemText, item.is_completed && styles.itemTextCompleted]}>
                {item.name}
            </Text>

            <TouchableOpacity
                onPress={() => deleteItem(item.id)}
                style={styles.deleteButton}
            >
                <Ionicons name="trash-outline" size={24} color="#FF6B6B" />
            </TouchableOpacity>
        </View>
    ), [toggleItem, deleteItem]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#98D98E" />
                <Text style={styles.loadingText}>Cargando lista...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Ionicons name="alert-circle-outline" size={48} color="#FF6B6B" />
                <Text style={styles.errorText}>Error: {error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                    <Text style={styles.retryText}>Reintentar</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#98D98E" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Lista de la Compra Compartida</Text>
                {connectionStatus === 'disconnected' && (
                    <View style={styles.connectionWarning}>
                        <Text style={styles.warningText}>Sin conexión en tiempo real</Text>
                    </View>
                )}
            </View>

            <View style={styles.inputRow}>
                <TextInput
                    style={styles.input}
                    placeholder="Añadir artículo (ej: Leche)"
                    value={newItem}
                    onChangeText={setNewItem}
                    maxLength={100}
                    editable={!isAdding}
                />
                <TouchableOpacity
                    style={[styles.addButton, isAdding && styles.addButtonDisabled]}
                    onPress={handleAdd}
                    disabled={isAdding || !newItem.trim()}
                >
                    {isAdding ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Ionicons name="add" size={28} color="#fff" />
                    )}
                </TouchableOpacity>
            </View>

            <FlatList
                data={sortedItems}
                keyExtractor={(item: ShoppingItem) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cart-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>La lista está vacía</Text>
                        <Text style={styles.emptySubtext}>Añade tu primer artículo arriba</Text>
                    </View>
                }
            />

            {items.length > 0 && (
                <TouchableOpacity
                    style={styles.resetButton}
                    onPress={handleReset}
                    activeOpacity={0.8}
                >
                    <Ionicons name="trash-outline" size={20} color="#fff" />
                    <Text style={styles.resetText}>Resetear Lista</Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F0F9F4' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0F9F4', padding: 20 },
    loadingText: { marginTop: 10, fontSize: 16, color: '#5A6B5C' },
    errorText: { fontSize: 16, color: '#FF6B6B', textAlign: 'center', marginTop: 10, marginBottom: 20 },
    retryButton: { backgroundColor: '#98D98E', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    retryText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    header: { padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2F0E7', alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#2D3E30' },
    connectionWarning: { backgroundColor: '#FFE3E3', padding: 6, borderRadius: 6, marginTop: 8, alignItems: 'center', width: '100%' },
    warningText: { color: '#FF6B6B', fontSize: 12, fontWeight: '600' },
    inputRow: { flexDirection: 'row', padding: 16, alignItems: 'center' },
    input: { flex: 1, backgroundColor: '#FFF', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E2F0E7', fontSize: 16, color: '#2D3E30', marginRight: 10 },
    addButton: { backgroundColor: '#98D98E', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
    addButtonDisabled: { backgroundColor: '#C2D9C5' },
    listContent: { padding: 16, paddingBottom: 80 },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
    emptyText: { fontSize: 18, fontWeight: 'bold', color: '#8E9E91', marginTop: 16 },
    emptySubtext: { fontSize: 14, color: '#A2B0A5', marginTop: 8 },
    resetButton: { flexDirection: 'row', backgroundColor: '#FF6B6B', padding: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center', margin: 16, position: 'absolute', bottom: 0, left: 0, right: 0 },
    resetText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
    itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 8, marginBottom: 10, elevation: 1 },
    itemCompleted: { backgroundColor: '#F5FDF8', borderColor: '#E2F0E7', borderWidth: 1 },
    checkboxContainer: { paddingRight: 12 },
    itemText: { flex: 1, fontSize: 16, color: '#2D3E30' },
    itemTextCompleted: { textDecorationLine: 'line-through', color: '#8E9E91' },
    deleteButton: { paddingLeft: 12 },
});
