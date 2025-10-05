export interface Dokter {
  id: number;
  kodeDokter: string;
  namaDokter: string;
  spesialis: string;
  noTelp: string;
  email?: string;
  alamat?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Pasien {
  id: number;
  kodePasien: string;
  namaPasien: string;
  tanggalLahir: string;
  jenisKelamin: 'L' | 'P';
  alamat: string;
  noTelp: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Ruangan {
  id: number;
  kodeRuangan: string;
  namaRuangan: string;
  dayaTampung: number;
  lokasi: string;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}
