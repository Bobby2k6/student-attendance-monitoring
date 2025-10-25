export interface AttendanceRecord {
  id: number;
  regd_no: string;
  name: string;
  parent_email?: string;
  parent_phone?: string;
  semester: number;
  regulation: string;
  subject_code: string;
  subject_name: string;
  held: number;
  attended: number;
  percentage: number;
  dept: string;
  academic_year: string;
}

export interface StudentRecord {
  regd_no: string;
  name: string;
  parent_email?: string;
  parent_phone?: string;
  semester: number;
  regulation: string;
  dept: string;
  academic_year: string;
  subjects: Record<string, {
    subject_name: string;
    held: number;
    attended: number;
    percentage: number;
  }>;
  overall_percentage: number;
}




export interface StudentFilters {
  semester?: number;
  regulation?: string;
  subject?: string;
  regd_no?: string;
  academic_year?: string;
  percentage_range?: 'below_40' | '40_60' | '60_80' | 'above_80' | string; // Allow custom format: "min_max"
}

export interface UploadResponse {
  success: boolean;
  message: string;
  recordsCount?: number;
}

export interface StudentsResponse {
  students: StudentRecord[];
  total: number;
  subjects: Array<{ code: string; name: string }>; // List of all subjects with names for table headers
}

export interface FilterOptions {
  semesters: number[];
  regulations: string[];
  subjects: Array<{ code: string; name: string }>;
  academic_years: string[];
}

export interface DeleteResponse {
  success: boolean;
  message: string;
  deletedCount?: number;
}
