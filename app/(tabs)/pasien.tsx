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
import { pasienAPI } from '../../services/api';
import { Pasien } from '../../types/api';

export default function PasienScreen() {
  const [pasien, setPasien] = useState<Pasien[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPasien, setEditingPasien] = useState<Pasien | null>(null);
  const [formData, setFormData] = useState({
    kodePasien: '',
    namaPasien: '',
    tanggalLahir: '',
    jenisKelamin: 'L' as 'L' | 'P',
    alamat: '',
    noTelp: '',
    email: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPasien = async () => {
    try {
      setError(null);
      const data = await pasienAPI.getAll();
      setPasien(data);
    } catch (err: any) {
      console.error('Error in fetchPasien:', err);
      setError(err.message || 'Gagal memuat data pasien');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPasien();
  };

  const resetForm = () => {
    setFormData({
      kodePasien: '',
      namaPasien: '',
      tanggalLahir: '',
      jenisKelamin: 'L',
      alamat: '',
      noTelp: '',
      email: ''
    });
    setFormErrors({});
    setEditingPasien(null);
  };

  const openCreateModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (item: Pasien) => {
    setFormData({
      kodePasien: item.kodePasien,
      namaPasien: item.namaPasien,
      tanggalLahir: item.tanggalLahir,
      jenisKelamin: item.jenisKelamin,
      alamat: item.alamat,
      noTelp: item.noTelp,
      email: item.email || ''
    });
    setEditingPasien(item);
    setModalVisible(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.kodePasien.trim()) {
      errors.kodePasien = 'Kode pasien harus diisi';
    }

    if (!formData.namaPasien.trim()) {
      errors.namaPasien = 'Nama pasien harus diisi';
    }

    if (!formData.tanggalLahir.trim()) {
      errors.tanggalLahir = 'Tanggal lahir harus diisi';
    }

    if (!formData.alamat.trim()) {
      errors.alamat = 'Alamat harus diisi';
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
        kodePasien: formData.kodePasien.trim(),
        namaPasien: formData.namaPasien.trim(),
        tanggalLahir: formData.tanggalLahir.trim(),
        jenisKelamin: formData.jenisKelamin,
        alamat: formData.alamat.trim(),
        noTelp: formData.noTelp.trim(),
        email: formData.email.trim() || undefined
      };

      if (editingPasien) {
        // Update existing pasien
        const updated = await pasienAPI.update(editingPasien.id, submitData);
        setPasien(prev => prev.map(item =>
          item.id === editingPasien.id ? updated : item
        ));
        Alert.alert('Berhasil', 'Pasien berhasil diperbarui');
      } else {
        // Create new pasien
        const created = await pasienAPI.create(submitData);
        setPasien(prev => [created, ...prev]);
        Alert.alert('Berhasil', 'Pasien berhasil ditambahkan');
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

  const handleDelete = (id: number, namaPasien: string) => {
    Alert.alert(
      'Hapus Pasien',
      `Apakah Anda yakin ingin menghapus pasien ${namaPasien}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await pasienAPI.delete(id);
              setPasien(prev => prev.filter(item => item.id !== id));
              Alert.alert('Berhasil', 'Pasien berhasil dihapus');
            } catch (err: any) {
              console.error('Error in handleDelete:', err);
              Alert.alert('Error', err.message || 'Gagal menghapus pasien');
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchPasien();
  }, []);

  const renderItem = ({ item }: { item: Pasien }) => (
    <View style={styles.pasienCard}>
      <View style={styles.pasienHeader}>
        <Text style={styles.pasienName}>{item.namaPasien}</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(item)}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item.id, item.namaPasien)}
          >
            <Text style={styles.deleteButtonText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.pasienCode}>Kode: {item.kodePasien}</Text>
      <Text style={styles.pasienBirth}>Lahir: {item.tanggalLahir}</Text>
      <Text style={styles.pasienGender}>Gender: {item.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</Text>
      <Text style={styles.pasienPhone}>Telp: {item.noTelp}</Text>
      <Text style={styles.pasienAddress}>Alamat: {item.alamat}</Text>
      {item.email && <Text style={styles.pasienEmail}>Email: {item.email}</Text>}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Memuat data pasien...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CRUD Pasien Hospital 🏥</Text>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchPasien}>
            <Text style={styles.retryButtonText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={pasien}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !error ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Tidak ada data pasien</Text>
              <Text style={styles.emptySubtext}>Tekan tombol + untuk menambah pasien baru</Text>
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
                {editingPasien ? 'Edit Pasien' : 'Tambah Pasien Baru'}
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Kode Pasien</Text>
                <TextInput
                  style={[styles.input, formErrors.kodePasien && styles.inputError]}
                  value={formData.kodePasien}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, kodePasien: text }))}
                  placeholder="Masukkan kode pasien"
                />
                {formErrors.kodePasien && (
                  <Text style={styles.errorText}>{formErrors.kodePasien}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Pasien</Text>
                <TextInput
                  style={[styles.input, formErrors.namaPasien && styles.inputError]}
                  value={formData.namaPasien}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, namaPasien: text }))}
                  placeholder="Masukkan nama pasien"
                />
                {formErrors.namaPasien && (
                  <Text style={styles.errorText}>{formErrors.namaPasien}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Tanggal Lahir</Text>
                <TextInput
                  style={[styles.input, formErrors.tanggalLahir && styles.inputError]}
                  value={formData.tanggalLahir}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, tanggalLahir: text }))}
                  placeholder="YYYY-MM-DD"
                />
                {formErrors.tanggalLahir && (
                  <Text style={styles.errorText}>{formErrors.tanggalLahir}</Text>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Jenis Kelamin</Text>
                <View style={styles.genderContainer}>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      formData.jenisKelamin === 'L' && styles.genderButtonActive
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, jenisKelamin: 'L' }))}
                  >
                    <Text style={[
                      styles.genderButtonText,
                      formData.jenisKelamin === 'L' && styles.genderButtonTextActive
                    ]}>Laki-laki</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      formData.jenisKelamin === 'P' && styles.genderButtonActive
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, jenisKelamin: 'P' }))}
                  >
                    <Text style={[
                      styles.genderButtonText,
                      formData.jenisKelamin === 'P' && styles.genderButtonTextActive
                    ]}>Perempuan</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Alamat</Text>
                <TextInput
                  style={[styles.input, formErrors.alamat && styles.inputError]}
                  value={formData.alamat}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, alamat: text }))}
                  placeholder="Masukkan alamat pasien"
                  multiline
                />
                {formErrors.alamat && (
                  <Text style={styles.errorText}>{formErrors.alamat}</Text>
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
                  placeholder="Masukkan email pasien"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {formErrors.email && (
                  <Text style={styles.errorText}>{formErrors.email}</Text>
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
                      {editingPasien ? 'Perbarui' : 'Tambah'}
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
  pasienCard: {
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
  pasienHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pasienName: {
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
  pasienCode: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  pasienBirth: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  pasienGender: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  pasienPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  pasienAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  pasienEmail: {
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
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  genderButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  genderButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: '#fff',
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
