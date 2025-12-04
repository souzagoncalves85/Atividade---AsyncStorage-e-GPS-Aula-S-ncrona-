import React, { useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Text, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import * as Location from 'expo-location';
import { useClients } from '../context/clients';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';

export default function UserDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { clients, updateClient, deleteClient } = useClients();
  
  const client = clients.find(c => c.id === id);
  const [editMode, setEditMode] = useState(false);
  const [nome, setNome] = useState(client?.nome || '');
  const [telefone, setTelefone] = useState(client?.telefone || '');
  const [endereco, setEndereco] = useState(client?.endereco || '');
  const [lat, setLat] = useState<number | null>(client?.lat || null);
  const [lng, setLng] = useState<number | null>(client?.lng || null);
  const [loading, setLoading] = useState(false);

  if (!client) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Usuário não encontrado</ThemedText>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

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
      const updateData: any = { nome, telefone, endereco };
      if (lat != null && lng != null) {
        updateData.lat = lat;
        updateData.lng = lng;
      }
      await updateClient(id!, updateData);
      Alert.alert('Sucesso', 'Usuário atualizado com sucesso!');
      router.replace('/(tabs)/users' as any);
    } catch (e) {
      console.error('Erro ao atualizar usuário:', e);
      Alert.alert('Erro', 'Não foi possível atualizar o usuário.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Confirmar', 'Deseja excluir este usuário?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await deleteClient(id!);
            Alert.alert('Sucesso', 'Usuário excluído com sucesso!');
            router.replace('/(tabs)/users' as any);
          } catch (e) {
            console.error('Erro ao deletar usuário:', e);
            Alert.alert('Erro', 'Não foi possível excluir o usuário.');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          {editMode ? 'Editar Usuário' : 'Detalhes do Usuário'}
        </ThemedText>
      </ThemedView>

      {!editMode ? (
        <View style={styles.content}>
          <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>Nome</ThemedText>
          <ThemedText style={styles.fieldValue}>{client.nome}</ThemedText>

          <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>Telefone</ThemedText>
          <ThemedText style={styles.fieldValue}>{client.telefone}</ThemedText>

          <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>Endereço</ThemedText>
          <ThemedText style={styles.fieldValue}>{client.endereco}</ThemedText>

          {lat != null && lng != null ? (
            <>
              <ThemedText type="defaultSemiBold" style={styles.fieldLabel}>📍 Localização</ThemedText>
              <ThemedText style={styles.fieldValue}>
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </ThemedText>
            </>
          ) : null}

          <TouchableOpacity style={styles.editBtn} onPress={() => setEditMode(true)}>
            <Text style={styles.editBtnText}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteBtnText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      ) : (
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
          />

          <TouchableOpacity style={styles.locationBtn} onPress={captureLocation}>
            <Text style={styles.locationBtnText}>📍 Capturar Localização</Text>
          </TouchableOpacity>

          {lat != null && lng != null ? (
            <Text style={styles.locationText}>
              Local: {lat.toFixed(6)}, {lng.toFixed(6)}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.saveBtn, loading && styles.disabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveBtnText}>{loading ? 'Salvando...' : 'Salvar'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditMode(false)}>
            <Text style={styles.cancelBtnText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>Voltar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7FB',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 22,
    color: '#8B4513',
  },
  content: {
    padding: 16,
  },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 4,
    fontSize: 14,
  },
  fieldValue: {
    fontSize: 16,
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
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
  locationBtn: {
    backgroundColor: '#7fc7d9',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  locationBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  locationText: {
    marginBottom: 10,
    fontSize: 12,
    color: '#666',
  },
  editBtn: {
    backgroundColor: '#7fc7d9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  editBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  saveBtn: {
    backgroundColor: '#7fc7d9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  deleteBtn: {
    backgroundColor: '#ff4d4d',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  deleteBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cancelBtn: {
    alignItems: 'center',
    marginTop: 12,
  },
  cancelBtnText: {
    color: '#D2691E',
    fontWeight: '600',
  },
  backBtn: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  backText: {
    color: '#666',
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  },
});
