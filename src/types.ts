// types.ts

export interface ShoppingItem {
    id: string;
    group_code: string;
    name: string;
    is_completed: boolean;
    created_at: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

export interface UseShoppingListReturn {
    items: ShoppingItem[];
    loading: boolean;
    error: string | null;
    connectionStatus: ConnectionStatus;
    addItem: (name: string) => Promise<void>;
    toggleItem: (id: string, currentStatus: boolean) => Promise<void>;
    deleteItem: (id: string) => Promise<void>;
    resetList: () => Promise<void>;
    refetch: () => Promise<void>; // Para solucionar el reintento sin window.location.reload
}

export type RootStackParamList = {
    Home: undefined;
    List: { groupCode: string };
};

export interface ValidationResult {
    isValid: boolean;
    errorMessage?: string;
}
