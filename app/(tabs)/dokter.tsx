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
import { dokterAPI } from '../../services/api';
import { Dokter } from '../../types/api';

export default function DokterScreen() {
  const [dokter, setDokter] = useState<Dokter[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDokter, setEditingDokter] = useState<Dokter | null>(null);
  const [formData, setFormData] = useState({
    kodeDokter: '',
    namaDokter: '',
    spesialis: '',
    noTelp: '',
    email: '',
    alamat: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDokter = async () => {
    try {
      setError(null);
      const data = await dokterAPI.getAll();
      setDokter(data);
    } catch (err: any) {
      console.error('Error in fetchDokter:', err);
      setError(err.message || 'Gagal memuat data dokter');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDokter();
  };

  const resetForm = () => {
    setFormData({
      kodeDokter: '',
      namaDokter: '',
      spesialis: '',
      noTelp: '',
      email: '',
      alamat: ''
    });
    setFormErrors({});
    setEditingDokter(null);
  };

  const openCreateModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (item: Dokter) => {
    setFormData({
      kodeDokter: item.kodeDokter,
      namaDokter: item.namaDokter,
      spesialis: item.spesialis,
      noTelp: item.noTelp,
      email: item.email || '',
      alamat: item.alamat || ''
    });
    setEditingDokter(item);
    setModalVisible(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.kodeDokter.trim()) {
      errors.kodeDokter = 'Kode dokter harus diisi';
    }

    if (!formData.namaDokter.trim()) {
      errors.namaDokter = 'Nama dokter harus diisi';
    }

    if (!formData.spesialis.trim()) {
      errors.spesialis = 'Spesialis harus diisi';
    }

    if (!formData.noTelp.trim()) {
      errors.noTelp = 'No. Telepon harus diisi';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const submitData = {
        kodeDokter: formData.kodeDokter.trim(),
        namaDokter: formData.namaDokter.trim(),
        spesialis: formData.spesialis.trim(),
        noTelp: formData.noTelp.trim(),
        email: formData.email.trim() || undefined,
        alamat: formData.alamat.trim() || undefined
      };

      if (editingDokter) {
        // Update existing dokter
        const updated = await dokterAPI.update(editingDokter.id, submitData);
        setDokter(prev => prev.map(item =>
          item.id === editingDokter.id ? updated : item
        ));
        Alert.alert('Berhasil', 'Dokter berhasil diperbarui');
      } else {
        // Create new dokter
        const created = await dokterAPI.create(submitData);
        setDokter(prev => [created, ...prev]);
        Alert.alert('Berhasil', 'Dokter berhasil ditambahkan');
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

  const handleDelete = (id: number, namaDokter: string) => {
    Alert.alert(
      'Hapus Dokter',
      `Apakah Anda yakin ingin menghapus dokter ${namaDokter}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await dokterAPI.delete(id);
              setDokter(prev => prev.filter(item => item.id !== id));
              Alert.alert('Berhasil', 'Dokter berhasil dihapus');
            } catch (err: any) {
              console.error('Error in handleDelete:', err);
              Alert.alert('Error', err.message || 'Gagal menghapus dokter');
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchDokter();
  }, []);

  const renderItem = ({ item }: { item: Dokter }) => (
    <View style={styles.dokterCard}>
      <View style={styles.dokterHeader}>
        <Text style={styles.dokterName}>{item.namaDokter}</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(item)}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item.id, item.namaDokter)}
          >
            <Text style={styles.deleteButtonText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.dokterCode}>Kode: {item.kodeDokter}</Text>
      <Text style={styles.dokterSpecialty}>Spesialis: {item.spesialis}</Text>
      <Text style={styles.dokterPhone}>Telp: {item.noTelp}</Text>
      {item.email && <Text style={styles.dokterEmail}>Email: {item.email}</Text>}
      {item.alamat && <Text style={styles.dokterAddress}>Alamat: {item.alamat}</Text>}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Memuat data dokter...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CRUD Dokter Hospital 🏥</Text>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchDokter}>
            <Text style={styles.retryButtonText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={dokter}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !error ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Tidak ada data dokter</Text>
              <Text style={styles.emptySubtext}>Tekan tombol + untuk menambah dokter baru</Text>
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
                {editingDokter ? 'Edit Dokter' : 'Tambah Dokter Baru'}
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Kode Dokter</Text>
                <TextInput
                  style={[styles.input, formErrors.kodeDokter && styles.inputError]}
                  value={formData.kodeDokter}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, kodeDokter: text }))}
                  placeholder="Masukkan kode dokter"
                />
                {formErrors.kodeDokter && (
                  <Text style={styles.errorText}>{formErrors.kodeDokter}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Dokter</Text>
                <TextInput
                  style={[styles.input, formErrors.namaDokter && styles.inputError]}
                  value={formData.namaDokter}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, namaDokter: text }))}
                  placeholder="Masukkan nama dokter"
                />
                {formErrors.namaDokter && (
                  <Text style={styles.errorText}>{formErrors.namaDokter}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Spesialis</Text>
                <TextInput
                  style={[styles.input, formErrors.spesialis && styles.inputError]}
                  value={formData.spesialis}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, spesialis: text }))}
                  placeholder="Masukkan spesialis dokter"
                />
                {formErrors.spesialis && (
                  <Text style={styles.errorText}>{formErrors.spesialis}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>No. Telepon</Text>
                <TextInput
                  style={[styles.input, formErrors.noTelp && styles.inputError]}
                  value={formData.noTelp}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, noTelp: text }))}
                  placeholder="Masukkan nomor telepon"
                  keyboardType="phone-pad"
                />
                {formErrors.noTelp && (
                  <Text style={styles.errorText}>{formErrors.noTelp}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email (Opsional)</Text>
                <TextInput
                  style={[styles.input, formErrors.email && styles.inputError]}
                  value={formData.email}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                  placeholder="Masukkan email dokter"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {formErrors.email && (
                  <Text style={styles.errorText}>{formErrors.email}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Alamat (Opsional)</Text>
                <TextInput
                  style={[styles.input, formErrors.alamat && styles.inputError]}
                  value={formData.alamat}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, alamat: text }))}
                  placeholder="Masukkan alamat dokter"
                  multiline
                />
                {formErrors.alamat && (
                  <Text style={styles.errorText}>{formErrors.alamat}</Text>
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
                      {editingDokter ? 'Perbarui' : 'Tambah'}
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
  dokterCard: {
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
  dokterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dokterName: {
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
  dokterCode: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dokterSpecialty: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dokterPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dokterEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dokterAddress: {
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
