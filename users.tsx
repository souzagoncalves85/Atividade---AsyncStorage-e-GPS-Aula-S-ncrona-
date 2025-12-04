import React, { useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  Modal,
  TextInput,
  SafeAreaView,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useClients, Client } from '../context/clients';
import { useRouter } from 'expo-router';

export default function UsersScreen() {
  const { clients, addClient, deleteClient } = useClients();
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);

  // form
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setNome('');
    setTelefone('');
    setEndereco('');
    setLat(null);
    setLng(null);
  };

  const handleAdd = async () => {
    if (!nome.trim()) {
      Alert.alert('Validação', 'Nome é obrigatório.');
      return;
    }
    setSaving(true);
    try {
      await addClient({ nome: nome.trim(), telefone: telefone.trim(), endereco: endereco.trim(), lat: lat ?? undefined, lng: lng ?? undefined });
      setModalVisible(false);
      resetForm();
    } catch (e) {
      console.error('Erro ao adicionar cliente via contexto', e);
      Alert.alert('Erro', 'Não foi possível salvar o usuário.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Confirmar', 'Excluir usuário?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteClient(id);
          } catch (e) {
            console.error('Erro ao deletar cliente via contexto', e);
            Alert.alert('Erro', 'Não foi possível excluir o usuário.');
          }
        },
      },
    ]);
  };

  const captureLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão', 'Permissão de localização negada.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLat(pos.coords.latitude);
      setLng(pos.coords.longitude);
      Alert.alert('Localização', 'Localização capturada com sucesso.');
    } catch (e) {
      console.error('Erro GPS:', e);
      Alert.alert('Erro', 'Não foi possível capturar localização.');
    }
  };

  const renderItem = ({ item }: { item: Client }) => (
    <View style={styles.itemRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemTitle}>{item.nome}</Text>
        {item.telefone ? <Text style={styles.itemSub}>{item.telefone}</Text> : null}
        {item.endereco ? <Text style={styles.itemSub}>{item.endereco}</Text> : null}
        {item.lat && item.lng ? (
          <Text style={styles.itemSub}>📍 {item.lat.toFixed(6)}, {item.lng.toFixed(6)}</Text>
        ) : null}
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
        <Text style={{ color: '#fff' }}>Excluir</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={clients}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum usuário cadastrado.</Text>}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal criação */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Novo Usuário</Text>

            <TextInput placeholder="Nome *" value={nome} onChangeText={setNome} style={styles.input} />
            <TextInput placeholder="Telefone" value={telefone} onChangeText={setTelefone} style={styles.input} />
            <TextInput placeholder="Endereço" value={endereco} onChangeText={setEndereco} style={styles.input} />

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TouchableOpacity style={styles.locBtn} onPress={captureLocation}>
                <Text style={styles.locBtnText}>📍 Capturar Local</Text>
              </TouchableOpacity>
              <View style={{ justifyContent: 'center', paddingLeft: 8 }}>
                <Text style={{ color: '#555' }}>{lat ? lat.toFixed(4) : '-'}</Text>
                <Text style={{ color: '#555' }}>{lng ? lng.toFixed(4) : '-'}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.btn, styles.btnCancel]}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}>
                <Text style={styles.btnText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, styles.btnSave, saving && { opacity: 0.7 }]}
                onPress={handleAdd}
                disabled={saving}>
                <Text style={[styles.btnText, { color: '#fff' }]}>{saving ? 'Salvando...' : 'Salvar'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  empty: { textAlign: 'center', marginTop: 40, color: '#666' },
  itemRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
    alignItems: 'center',
  },
  itemTitle: { fontWeight: '700', fontSize: 16 },
  itemSub: { color: '#666', marginTop: 4 },
  deleteBtn: {
    backgroundColor: '#D9534F',
    padding: 8,
    borderRadius: 6,
    marginLeft: 12,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 28 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.38)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    backgroundColor: '#fff',
  },
  locBtn: {
    backgroundColor: '#eee',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  locBtnText: { color: '#333' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  btn: {
    padding: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  btnCancel: { backgroundColor: '#eee' },
  btnSave: { backgroundColor: '#007AFF' },
  btnText: { fontWeight: '700' },
});
