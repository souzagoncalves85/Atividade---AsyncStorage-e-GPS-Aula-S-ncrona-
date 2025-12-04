import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Text, Alert, View, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useClients } from '../context/clients';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';

export default function CreateUserScreen() {
  const { addClient } = useClients();

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const captureLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        Alert.alert('Sucesso', 'Localização capturada!');
      } else {
        Alert.alert('Erro', 'Permissão de localização negada.');
      }
    } catch (e) {
      console.error('Erro ao capturar localização:', e);
      Alert.alert('Erro', 'Não foi possível capturar localização.');
    }
  };

  const handleSave = async () => {
    if (!nome || !telefone || !endereco) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const payload: any = { nome, telefone, endereco };
      if (lat != null && lng != null) {
        payload.lat = lat;
        payload.lng = lng;
      }

      await addClient(payload);
      Alert.alert('Sucesso', 'Usuário criado com sucesso!');
      router.replace('/(tabs)/users' as any);
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
      Alert.alert('Erro', 'Não foi possível salvar o usuário.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>Novo Usuário</ThemedText>
      </ThemedView>

      <View style={styles.content}>
        <Text style={styles.label}>Nome</Text>
        <TextInput 
          placeholder="Nome" 
          value={nome} 
          onChangeText={setNome} 
          style={styles.input} 
        />

        <Text style={styles.label}>Telefone</Text>
        <TextInput 
          placeholder="Telefone" 
          value={telefone} 
          onChangeText={setTelefone} 
          style={styles.input} 
        />

        <Text style={styles.label}>Endereço</Text>
        <TextInput 
          placeholder="Endereço" 
          value={endereco} 
          onChangeText={setEndereco} 
          style={styles.input} 
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity style={styles.localBtn} onPress={captureLocation}>
          <Text style={styles.localBtnText}>📍 Capturar Localização</Text>
        </TouchableOpacity>

        {lat != null && lng != null ? (
          <Text style={styles.locationText}>Local: {lat.toFixed(5)}, {lng.toFixed(5)}</Text>
        ) : null}

        <TouchableOpacity
          style={[styles.saveBtn, loading && styles.disabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveText}>{loading ? 'Criando...' : 'Criar'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FFF7FB' 
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: { 
    fontSize: 22, 
    color: '#8B4513' 
  },
  content: {
    padding: 16,
  },
  label: {
    marginTop: 12,
    marginBottom: 4,
    fontWeight: 'bold',
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    borderRadius: 8, 
    padding: 10, 
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  localBtn: {
    backgroundColor: '#eee',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 10,
  },
  localBtnText: { 
    color: '#333', 
    fontWeight: '600' 
  },
  locationText: {
    marginBottom: 10,
    fontSize: 12,
    color: '#666',
  },
  saveBtn: { 
    backgroundColor: '#7fc7d9', 
    padding: 12, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 16 
  },
  saveText: { 
    color: '#fff', 
    fontWeight: 'bold' 
  },
  cancelBtn: { 
    alignItems: 'center', 
    marginTop: 12,
    marginBottom: 20,
  },
  cancelText: { 
    color: '#D2691E',
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  },
});
