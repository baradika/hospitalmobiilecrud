import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { ruanganAPI } from '../../services/api';
import { Ruangan } from '../../types/api';

export default function HomeScreen() {
  const [ruangan, setRuangan] = useState<Ruangan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRuangan, setEditingRuangan] = useState<Ruangan | null>(null);
  const [formData, setFormData] = useState({
    kodeRuangan: '',
    namaRuangan: '',
    dayaTampung: '',
    lokasi: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRuangan = async () => {
    try {
      setError(null);
      const data = await ruanganAPI.getAll();
      setRuangan(data);
    } catch (err: any) {
      console.error('Error in fetchRuangan:', err);
      setError(err.message || 'Gagal memuat data ruangan');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRuangan();
  };

  const resetForm = () => {
    setFormData({
      kodeRuangan: '',
      namaRuangan: '',
      dayaTampung: '',
      lokasi: ''
    });
    setFormErrors({});
    setEditingRuangan(null);
  };

  const openCreateModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (item: Ruangan) => {
    setFormData({
      kodeRuangan: item.kodeRuangan,
      namaRuangan: item.namaRuangan,
      dayaTampung: item.dayaTampung.toString(),
      lokasi: item.lokasi
    });
    setEditingRuangan(item);
    setModalVisible(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.kodeRuangan.trim()) {
      errors.kodeRuangan = 'Kode ruangan harus diisi';
    }

    if (!formData.namaRuangan.trim()) {
      errors.namaRuangan = 'Nama ruangan harus diisi';
    }

    if (!formData.dayaTampung.trim()) {
      errors.dayaTampung = 'Daya tampung harus diisi';
    } else if (isNaN(Number(formData.dayaTampung)) || Number(formData.dayaTampung) <= 0) {
      errors.dayaTampung = 'Daya tampung harus berupa angka positif';
    }

    if (!formData.lokasi.trim()) {
      errors.lokasi = 'Lokasi harus diisi';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const submitData = {
        kodeRuangan: formData.kodeRuangan.trim(),
        namaRuangan: formData.namaRuangan.trim(),
        dayaTampung: parseInt(formData.dayaTampung),
        lokasi: formData.lokasi.trim()
      };

      if (editingRuangan) {
        // Update existing ruangan
        const updated = await ruanganAPI.update(editingRuangan.id, submitData);
        setRuangan(prev => prev.map(item =>
          item.id === editingRuangan.id ? updated : item
        ));
        Alert.alert('Berhasil', 'Ruangan berhasil diperbarui');
      } else {
        // Create new ruangan
        const created = await ruanganAPI.create(submitData);
        setRuangan(prev => [created, ...prev]);
        Alert.alert('Berhasil', 'Ruangan berhasil ditambahkan');
      }

      setModalVisible(false);
      resetForm();
    } catch (err: any) {
      console.error('Error in handleSubmit:', err);
      Alert.alert('Error', err.message || 'Terjadi kesalahan saat menyimpan data');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: number, namaRuangan: string) => {
    Alert.alert(
      'Hapus Ruangan',
      `Apakah Anda yakin ingin menghapus ruangan ${namaRuangan}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await ruanganAPI.delete(id);
              setRuangan(prev => prev.filter(item => item.id !== id));
              Alert.alert('Berhasil', 'Ruangan berhasil dihapus');
            } catch (err: any) {
              console.error('Error in handleDelete:', err);
              Alert.alert('Error', err.message || 'Gagal menghapus ruangan');
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchRuangan();
  }, []);

  const renderItem = ({ item }: { item: Ruangan }) => (
    <View style={styles.ruanganCard}>
      <View style={styles.ruanganHeader}>
        <Text style={styles.ruanganName}>{item.namaRuangan}</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(item)}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item.id, item.namaRuangan)}
          >
            <Text style={styles.deleteButtonText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.ruanganCode}>Kode: {item.kodeRuangan}</Text>
      <Text style={styles.ruanganCapacity}>Kapasitas: {item.dayaTampung} orang</Text>
      <Text style={styles.ruanganLocation}>Lokasi: {item.lokasi}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Memuat data ruangan...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CRUD Ruangan Hospital 🏥</Text>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchRuangan}>
            <Text style={styles.retryButtonText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={ruangan}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !error ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Tidak ada data ruangan</Text>
              <Text style={styles.emptySubtext}>Tekan tombol + untuk menambah ruangan baru</Text>
            </View>
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal Form */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingRuangan ? 'Edit Ruangan' : 'Tambah Ruangan Baru'}
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Kode Ruangan</Text>
                <TextInput
                  style={[styles.input, formErrors.kodeRuangan && styles.inputError]}
                  value={formData.kodeRuangan}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, kodeRuangan: text }))}
                  placeholder="Masukkan kode ruangan"
                />
                {formErrors.kodeRuangan && (
                  <Text style={styles.errorText}>{formErrors.kodeRuangan}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Ruangan</Text>
                <TextInput
                  style={[styles.input, formErrors.namaRuangan && styles.inputError]}
                  value={formData.namaRuangan}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, namaRuangan: text }))}
                  placeholder="Masukkan nama ruangan"
                />
                {formErrors.namaRuangan && (
                  <Text style={styles.errorText}>{formErrors.namaRuangan}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Daya Tampung</Text>
                <TextInput
                  style={[styles.input, formErrors.dayaTampung && styles.inputError]}
                  value={formData.dayaTampung}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, dayaTampung: text }))}
                  placeholder="Masukkan daya tampung"
                  keyboardType="numeric"
                />
                {formErrors.dayaTampung && (
                  <Text style={styles.errorText}>{formErrors.dayaTampung}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Lokasi</Text>
                <TextInput
                  style={[styles.input, formErrors.lokasi && styles.inputError]}
                  value={formData.lokasi}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, lokasi: text }))}
                  placeholder="Masukkan lokasi ruangan"
                />
                {formErrors.lokasi && (
                  <Text style={styles.errorText}>{formErrors.lokasi}</Text>
                )}
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}
                  disabled={isSubmitting}
                >
                  <Text style={styles.cancelButtonText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.submitButton, isSubmitting && styles.disabledButton]}
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {editingRuangan ? 'Perbarui' : 'Tambah'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  ruanganCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ruanganHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ruanganName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  ruanganCode: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  ruanganCapacity: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  ruanganLocation: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: '#007AFF',
    borderRadius: 28,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#f44336',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
});
//heynamakuudhiuwinarnoyapitpitpitpitpitpit