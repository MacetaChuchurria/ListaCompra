import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { generateGroupCode, validateCode } from '../utils/helpers';
import { useNavigation } from '@react-navigation/native';

export const WelcomeScreen = () => {
    const [codeInput, setCodeInput] = useState('');
    const navigation = useNavigation<any>();

    const handleCreate = () => {
        const newCode = generateGroupCode();
        navigation.navigate('List', { groupCode: newCode });
    };

    const handleJoin = () => {
        if (!validateCode(codeInput)) {
            Alert.alert('Error', 'El código debe ser de 6 caracteres (ej: XG72K9)');
            return;
        }
        navigation.navigate('List', { groupCode: codeInput.toUpperCase() });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Lista de Compra Colaborativa</Text>

            <View style={styles.card}>
                <Text style={styles.subtitle}>Crear una nueva lista</Text>
                <Button title="Crear Lista Nueva" onPress={handleCreate} color="#98D98E" />
            </View>

            <View style={styles.card}>
                <Text style={styles.subtitle}>Unirse a una lista existente</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Código de 6 dígitos"
                    value={codeInput}
                    onChangeText={setCodeInput}
                    maxLength={6}
                    autoCapitalize="characters"
                />
                <Button title="Unirse" onPress={handleJoin} color="#98D98E" disabled={codeInput.length < 6} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#F0F9F4', justifyContent: 'center' },
    title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 40, color: '#2D3E30' },
    card: { marginBottom: 30, padding: 20, backgroundColor: '#FFFFFF', borderRadius: 12, elevation: 3 },
    subtitle: { fontSize: 18, marginBottom: 15, color: '#5A6B5C' },
    input: { borderWidth: 1, borderColor: '#98D98E', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16, backgroundColor: '#FAFAFA' },
});
