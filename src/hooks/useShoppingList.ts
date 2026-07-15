import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { ShoppingItem, ConnectionStatus, UseShoppingListReturn } from '../types';

export const useShoppingList = (groupCode: string): UseShoppingListReturn => {
    const [items, setItems] = useState<ShoppingItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

    const fetchItems = useCallback(async (): Promise<void> => {
        if (!groupCode) {
            setError('Código de grupo no proporcionado');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const { data, error: fetchError } = await supabase
                .from('shopping_items')
                .select('*')
                .eq('group_code', groupCode)
                .order('created_at', { ascending: true });

            if (fetchError) {
                throw new Error(`Error al cargar items: ${fetchError.message}`);
            }

            if (!data) {
                setItems([]);
                return;
            }

            setItems(data as ShoppingItem[]);
        } catch (err: any) {
            setError(err.message || 'Error desconocido al cargar la lista');
            console.error('Fetch items error:', err);
        } finally {
            setLoading(false);
        }
    }, [groupCode]);

    useEffect(() => {
        if (!groupCode) return;

        let channel: ReturnType<typeof supabase.channel> | null = null;

        fetchItems();

        try {
            channel = supabase
                .channel(`shopping:${groupCode}`)
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'shopping_items',
                        filter: `group_code=eq.${groupCode}`
                    },
                    (payload: any) => {
                        if (payload.eventType === 'INSERT') {
                            setItems((prev: ShoppingItem[]) => [...prev, payload.new as ShoppingItem]);
                        } else if (payload.eventType === 'UPDATE') {
                            setItems((prev: ShoppingItem[]) =>
                                prev.map((item: ShoppingItem) =>
                                    item.id === payload.new.id ? (payload.new as ShoppingItem) : item
                                )
                            );
                        } else if (payload.eventType === 'DELETE') {
                            setItems((prev: ShoppingItem[]) =>
                                prev.filter((item: ShoppingItem) => item.id !== payload.old.id)
                            );
                        }
                    }
                )
                .subscribe((status: string) => {
                    setConnectionStatus(status === 'SUBSCRIBED' ? 'connected' : 'disconnected');
                });
        } catch (err: any) {
            setError(`Error en conexión en tiempo real: ${err.message}`);
            setConnectionStatus('disconnected');
        }

        return () => {
            if (channel) {
                supabase.removeChannel(channel);
            }
        };
    }, [groupCode, fetchItems]);

    const addItem = useCallback(async (name: string): Promise<void> => {
        if (!name || !name.trim()) {
            throw new Error('El nombre del artículo no puede estar vacío');
        }

        if (!groupCode) {
            throw new Error('No hay código de grupo activo');
        }

        const trimmedName: string = name.trim();

        if (trimmedName.length > 100) {
            throw new Error('El nombre no puede exceder 100 caracteres');
        }

        try {
            const { error: insertError } = await supabase
                .from('shopping_items')
                .insert({
                    group_code: groupCode,
                    name: trimmedName,
                    is_completed: false,
                });

            if (insertError) {
                throw new Error(`Error al añadir: ${insertError.message}`);
            }
        } catch (err: any) {
            console.error('Add item error:', err);
            throw err;
        }
    }, [groupCode]);

    const toggleItem = useCallback(async (id: string, currentStatus: boolean): Promise<void> => {
        if (!id) {
            throw new Error('ID de item no proporcionado');
        }

        try {
            const { error: updateError } = await supabase
                .from('shopping_items')
                .update({ is_completed: !currentStatus })
                .eq('id', id);

            if (updateError) {
                throw new Error(`Error al actualizar: ${updateError.message}`);
            }
        } catch (err: any) {
            console.error('Toggle item error:', err);
            throw err;
        }
    }, []);

    const deleteItem = useCallback(async (id: string): Promise<void> => {
        if (!id) {
            throw new Error('ID de item no proporcionado');
        }

        try {
            const { error: deleteError } = await supabase
                .from('shopping_items')
                .delete()
                .eq('id', id);

            if (deleteError) {
                throw new Error(`Error al eliminar: ${deleteError.message}`);
            }
        } catch (err: any) {
            console.error('Delete item error:', err);
            throw err;
        }
    }, []);

    const resetList = useCallback(async (): Promise<void> => {
        if (!groupCode) {
            throw new Error('No hay código de grupo activo para resetear');
        }

        try {
            const { error: resetError } = await supabase
                .from('shopping_items')
                .delete()
                .eq('group_code', groupCode);

            if (resetError) {
                throw new Error(`Error al resetear: ${resetError.message}`);
            }

            setItems([]);
        } catch (err: any) {
            console.error('Reset list error:', err);
            throw err;
        }
    }, [groupCode]);

    return {
        items,
        loading,
        error,
        connectionStatus,
        addItem,
        toggleItem,
        deleteItem,
        resetList,
        refetch: fetchItems
    };
};
