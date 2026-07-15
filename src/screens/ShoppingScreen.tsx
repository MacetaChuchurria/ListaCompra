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
    ListRenderItem
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
            'Confirmar Limpieza',
            '¿Estás seguro de que quieres borrar todos los artículos de la lista?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Borrar todo',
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
        <View style={[styles.itemCard, item.is_completed && styles.itemCardCompleted]}>
            <TouchableOpacity
                onPress={() => toggleItem(item.id, item.is_completed)}
                style={styles.checkboxContainer}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={item.is_completed ? "checkbox" : "square-outline"}
                    size={24}
                    color={item.is_completed ? "#10B981" : "#9CA3AF"}
                />
            </TouchableOpacity>

            <Text style={[styles.itemText, item.is_completed && styles.itemTextCompleted]}>
                {item.name}
            </Text>

            <TouchableOpacity
                onPress={() => deleteItem(item.id)}
                style={styles.deleteButton}
                activeOpacity={0.7}
            >
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
        </View>
    ), [toggleItem, deleteItem]);

    if (loading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator size="large" color="#10B981" />
                <Text style={styles.loadingText}>Cargando lista...</Text>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.center}>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text style={styles.errorText}>Error: {error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                    <Text style={styles.retryText}>Reintentar</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

            {/* Encabezado moderno adaptado a muescas y cámaras flotantes */}
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Ionicons name="basket-outline" size={26} color="#10B981" />
                    <Text style={styles.headerTitle}>Lista de la Compra</Text>
                </View>
                {connectionStatus === 'disconnected' && (
                    <View style={styles.connectionWarning}>
                        <Text style={styles.warningText}>Sin conexión en tiempo real</Text>
                    </View>
                )}
            </View>

            {/* Input flotante moderno */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="¿Qué falta comprar? (ej: Leche)"
                    placeholderTextColor="#9CA3AF"
                    value={newItem}
                    onChangeText={setNewItem}
                    maxLength={100}
                    editable={!isAdding}
                    onSubmitEditing={handleAdd}
                    returnKeyType="done"
                />
                <TouchableOpacity
                    style={[styles.addButton, (!newItem.trim() || isAdding) && styles.addButtonDisabled]}
                    onPress={handleAdd}
                    disabled={isAdding || !newItem.trim()}
                    activeOpacity={0.8}
                >
                    {isAdding ? (
                        <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                        <Ionicons name="add" size={24} color="#FFF" />
                    )}
                </TouchableOpacity>
            </View>

            {/* Lista de artículos */}
            <FlatList
                data={sortedItems}
                keyExtractor={(item: ShoppingItem) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cart-outline" size={72} color="#D1D5DB" />
                        <Text style={styles.emptyText}>La lista está vacía</Text>
                        <Text style={styles.emptySubtext}>Añade algo usando el campo de arriba</Text>
                    </View>
                }
            />

            {/* Botón flotante inferior para limpiar */}
            {items.length > 0 && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.resetButton}
                        onPress={handleReset}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="trash-bin-outline" size={18} color="#EF4444" />
                        <Text style={styles.resetText}>Vaciar lista completa</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB'
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        padding: 20
    },
    loadingText: {
        marginTop: 12,
        fontSize: 15,
        color: '#4B5563',
        fontWeight: '500'
    },
    errorText: {
        fontSize: 15,
        color: '#EF4444',
        textAlign: 'center',
        marginTop: 12,
        marginBottom: 20
    },
    retryButton: {
        backgroundColor: '#10B981',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 12
    },
    retryText: {
        color: '#FFF',
        fontWeight: '600',
        fontSize: 15
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 12,
        backgroundColor: '#F9FAFB'
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#111827',
        marginLeft: 10
    },
    connectionWarning: {
        backgroundColor: '#FEE2E2',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginTop: 8,
        alignSelf: 'flex-start'
    },
    warningText: {
        color: '#DC2626',
        fontSize: 12,
        fontWeight: '600'
    },
    inputContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 12,
        alignItems: 'center'
    },
    input: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        fontSize: 15,
        color: '#1F2937',
        marginRight: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1
    },
    addButton: {
        backgroundColor: '#10B981',
        width: 50,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3
    },
    addButtonDisabled: {
        backgroundColor: '#9CA3AF',
        shadowOpacity: 0
    },
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 100
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#374151',
        marginTop: 16
    },
    emptySubtext: {
        fontSize: 14,
        color: '#9CA3AF',
        marginTop: 6
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'transparent'
    },
    resetButton: {
        flexDirection: 'row',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FCA5A5',
        padding: 16,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2
    },
    resetText: {
        color: '#EF4444',
        fontWeight: '600',
        fontSize: 15,
        marginLeft: 8
    },
    itemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 2,
        elevation: 1
    },
    itemCardCompleted: {
        backgroundColor: '#F3F4F6',
        borderColor: '#E5E7EB',
        opacity: 0.8
    },
    checkboxContainer: {
        marginRight: 12
    },
    itemText: {
        flex: 1,
        fontSize: 16,
        color: '#1F2937',
        fontWeight: '500'
    },
    itemTextCompleted: {
        textDecorationLine: 'line-through',
        color: '#9CA3AF'
    },
    deleteButton: {
        padding: 6,
        marginLeft: 8
    }
});
