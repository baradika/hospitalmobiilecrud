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
