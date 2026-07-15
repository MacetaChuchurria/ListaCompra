import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { ShoppingItem, ConnectionStatus, UseShoppingListReturn } from '../types';

export const useShoppingList = (): UseShoppingListReturn => {
    const [items, setItems] = useState<ShoppingItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

    const fetchItems = useCallback(async (): Promise<void> => {
        try {
            setLoading(true);
            setError(null);

            const { data, error: fetchError } = await supabase
                .from('shopping_items')
                .select('*')
                .order('created_at', { ascending: true });

            if (fetchError) {
                throw new Error(`Error al cargar items: ${fetchError.message}`);
            }

            setItems(data ? (data as ShoppingItem[]) : []);
        } catch (err: any) {
            setError(err.message || 'Error desconocido al cargar la lista');
            console.error('Fetch items error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let channel: ReturnType<typeof supabase.channel> | null = null;

        fetchItems();

        try {
            channel = supabase
                .channel('shopping-global')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'shopping_items',
                    },
                    (payload: any) => {
                        if (payload.eventType === 'INSERT') {
                            setItems((prev: ShoppingItem[]) => {
                                if (prev.some(item => item.id === payload.new.id)) return prev;
                                return [...prev, payload.new as ShoppingItem];
                            });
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
    }, [fetchItems]);

    const addItem = useCallback(async (name: string): Promise<void> => {
        if (!name || !name.trim()) {
            throw new Error('El artículo no puede estar vacío');
        }

        const trimmedName: string = name.trim();
        if (trimmedName.length > 100) {
            throw new Error('El nombre no puede exceder 100 caracteres');
        }

        const { data, error: insertError } = await supabase
            .from('shopping_items')
            .insert({ name: trimmedName, is_completed: false })
            .select()
            .single();

        if (insertError) {
            throw new Error(`Error al añadir: ${insertError.message}`);
        }

        if (data) {
            setItems((prev: ShoppingItem[]) => {
                if (prev.some(item => item.id === data.id)) return prev;
                return [...prev, data as ShoppingItem];
            });
        }
    }, []);

    const toggleItem = useCallback(async (id: string, currentStatus: boolean): Promise<void> => {
        setItems((prev: ShoppingItem[]) =>
            prev.map((item: ShoppingItem) =>
                item.id === id ? { ...item, is_completed: !currentStatus } : item
            )
        );

        const { error: updateError } = await supabase
            .from('shopping_items')
            .update({ is_completed: !currentStatus })
            .eq('id', id);

        if (updateError) {
            setItems((prev: ShoppingItem[]) =>
                prev.map((item: ShoppingItem) =>
                    item.id === id ? { ...item, is_completed: currentStatus } : item
                )
            );
            throw new Error(`Error al actualizar: ${updateError.message}`);
        }
    }, []);

    const deleteItem = useCallback(async (id: string): Promise<void> => {
        setItems((prev: ShoppingItem[]) => prev.filter((item: ShoppingItem) => item.id !== id));

        const { error: deleteError } = await supabase
            .from('shopping_items')
            .delete()
            .eq('id', id);

        if (deleteError) {
            fetchItems();
            throw new Error(`Error al eliminar: ${deleteError.message}`);
        }
    }, [fetchItems]);

    const resetList = useCallback(async (): Promise<void> => {
        setItems([]);

        const { error: resetError } = await supabase
            .from('shopping_items')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000');

        if (resetError) {
            fetchItems();
            throw new Error(`Error al resetear: ${resetError.message}`);
        }
    }, [fetchItems]);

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
