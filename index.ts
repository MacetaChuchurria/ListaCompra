export interface ShoppingItem {
    id: string;
    name: string;
    is_completed: boolean;
    created_at: string;
    group_code: string;
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'connecting';

export interface UseShoppingListReturn {
    items: ShoppingItem[];
    loading: boolean;
    error: string | null;
    connectionStatus: ConnectionStatus;
    addItem: (name: string) => Promise<void>;
    toggleItem: (id: string, currentStatus: boolean) => Promise<void>;
    deleteItem: (id: string) => Promise<void>;
    resetList: () => Promise<void>;
}

export interface ValidationResult {
    isValid: boolean;
    errorMessage?: string;
}

export type RootStackParamList = {
    Welcome: undefined;
    List: { groupCode: string };
};
