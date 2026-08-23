export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      academic_sessions: {
        Row: {
          created_at: string
          id: string
          is_current: boolean
          label: string
          start_year: number
        }
        Insert: {
          created_at?: string
          id?: string
          is_current?: boolean
          label: string
          start_year: number
        }
        Update: {
          created_at?: string
          id?: string
          is_current?: boolean
          label?: string
          start_year?: number
        }
        Relationships: []
      }
      activity_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string | null
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_label: string | null
          entity_type: string
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_label?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          attend_date: string
          class_id: string | null
          created_at: string
          id: string
          marked_by: string | null
          marked_by_name: string | null
          remarks: string | null
          section_id: string | null
          status: string
          student_id: string
        }
        Insert: {
          attend_date?: string
          class_id?: string | null
          created_at?: string
          id?: string
          marked_by?: string | null
          marked_by_name?: string | null
          remarks?: string | null
          section_id?: string | null
          status?: string
          student_id: string
        }
        Update: {
          attend_date?: string
          class_id?: string | null
          created_at?: string
          id?: string
          marked_by?: string | null
          marked_by_name?: string | null
          remarks?: string | null
          section_id?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          monthly_guide_fee: number
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          monthly_guide_fee?: number
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          monthly_guide_fee?: number
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      exam_marks: {
        Row: {
          created_at: string
          entered_by: string | null
          exam_id: string
          exam_subject_id: string
          id: string
          is_absent: boolean
          marks_obtained: number | null
          remarks: string | null
          student_id: string
        }
        Insert: {
          created_at?: string
          entered_by?: string | null
          exam_id: string
          exam_subject_id: string
          id?: string
          is_absent?: boolean
          marks_obtained?: number | null
          remarks?: string | null
          student_id: string
        }
        Update: {
          created_at?: string
          entered_by?: string | null
          exam_id?: string
          exam_subject_id?: string
          id?: string
          is_absent?: boolean
          marks_obtained?: number | null
          remarks?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_marks_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_exam_subject_id_fkey"
            columns: ["exam_subject_id"]
            isOneToOne: false
            referencedRelation: "exam_subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_subjects: {
        Row: {
          created_at: string
          exam_id: string
          id: string
          max_marks: number
          name: string
          pass_marks: number
          sort_order: number
        }
        Insert: {
          created_at?: string
          exam_id: string
          id?: string
          max_marks?: number
          name: string
          pass_marks?: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          exam_id?: string
          id?: string
          max_marks?: number
          name?: string
          pass_marks?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "exam_subjects_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          class_id: string | null
          created_at: string
          created_by: string | null
          exam_type: string
          id: string
          is_published: boolean
          name: string
          session_id: string | null
          start_date: string | null
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          exam_type?: string
          id?: string
          is_published?: boolean
          name: string
          session_id?: string | null
          start_date?: string | null
        }
        Update: {
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          exam_type?: string
          id?: string
          is_published?: boolean
          name?: string
          session_id?: string | null
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exams_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exams_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_invoices: {
        Row: {
          class_id: string | null
          created_at: string
          created_by: string | null
          discount: number
          due_date: string | null
          extra_guide_fee: number
          guide_fee: number
          hostel_fee: number
          id: string
          notes: string | null
          other_fee: number
          period_month: string
          session_id: string | null
          status: string
          student_id: string
          total_amount: number
          traveling_fee: number
          updated_at: string
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          discount?: number
          due_date?: string | null
          extra_guide_fee?: number
          guide_fee?: number
          hostel_fee?: number
          id?: string
          notes?: string | null
          other_fee?: number
          period_month: string
          session_id?: string | null
          status?: string
          student_id: string
          total_amount?: number
          traveling_fee?: number
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          discount?: number
          due_date?: string | null
          extra_guide_fee?: number
          guide_fee?: number
          hostel_fee?: number
          id?: string
          notes?: string | null
          other_fee?: number
          period_month?: string
          session_id?: string | null
          status?: string
          student_id?: string
          total_amount?: number
          traveling_fee?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_invoices_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_invoices_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_invoices_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_payments: {
        Row: {
          amount: number
          cancelled_at: string | null
          cancelled_reason: string | null
          collected_by: string | null
          collected_by_name: string | null
          created_at: string
          id: string
          invoice_id: string | null
          is_cancelled: boolean
          mode: string
          paid_on: string
          receipt_no: string
          reference: string | null
          remarks: string | null
          student_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          cancelled_at?: string | null
          cancelled_reason?: string | null
          collected_by?: string | null
          collected_by_name?: string | null
          created_at?: string
          id?: string
          invoice_id?: string | null
          is_cancelled?: boolean
          mode?: string
          paid_on?: string
          receipt_no: string
          reference?: string | null
          remarks?: string | null
          student_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cancelled_at?: string | null
          cancelled_reason?: string | null
          collected_by?: string | null
          collected_by_name?: string | null
          created_at?: string
          id?: string
          invoice_id?: string | null
          is_cancelled?: boolean
          mode?: string
          paid_on?: string
          receipt_no?: string
          reference?: string | null
          remarks?: string | null
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "fee_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      guardian_students: {
        Row: {
          created_at: string
          guardian_profile_id: string
          id: string
          relation: string | null
          student_id: string
        }
        Insert: {
          created_at?: string
          guardian_profile_id: string
          id?: string
          relation?: string | null
          student_id: string
        }
        Update: {
          created_at?: string
          guardian_profile_id?: string
          id?: string
          relation?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guardian_students_guardian_profile_id_fkey"
            columns: ["guardian_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guardian_students_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      homework: {
        Row: {
          assigned_by: string | null
          assigned_by_name: string | null
          class_id: string | null
          created_at: string
          details: string | null
          due_date: string | null
          given_date: string
          id: string
          section_id: string | null
          subject: string
          title: string
        }
        Insert: {
          assigned_by?: string | null
          assigned_by_name?: string | null
          class_id?: string | null
          created_at?: string
          details?: string | null
          due_date?: string | null
          given_date?: string
          id?: string
          section_id?: string | null
          subject: string
          title: string
        }
        Update: {
          assigned_by?: string | null
          assigned_by_name?: string | null
          class_id?: string | null
          created_at?: string
          details?: string | null
          due_date?: string | null
          given_date?: string
          id?: string
          section_id?: string | null
          subject?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "homework_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      id_counters: {
        Row: {
          kind: string
          last_value: number
          scope: string
        }
        Insert: {
          kind: string
          last_value?: number
          scope: string
        }
        Update: {
          kind?: string
          last_value?: number
          scope?: string
        }
        Relationships: []
      }
      org_settings: {
        Row: {
          address: string | null
          current_session_id: string | null
          email: string | null
          fee_due_day: number
          id: boolean
          late_fee_per_day: number
          logo_url: string | null
          mobile: string | null
          org_name: string
          tagline: string
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          current_session_id?: string | null
          email?: string | null
          fee_due_day?: number
          id?: boolean
          late_fee_per_day?: number
          logo_url?: string | null
          mobile?: string | null
          org_name?: string
          tagline?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          current_session_id?: string | null
          email?: string | null
          fee_due_day?: number
          id?: boolean
          late_fee_per_day?: number
          logo_url?: string | null
          mobile?: string | null
          org_name?: string
          tagline?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_settings_current_session_id_fkey"
            columns: ["current_session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sections: {
        Row: {
          class_id: string
          created_at: string
          id: string
          name: string
        }
        Insert: {
          class_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          class_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "sections_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      student_class_history: {
        Row: {
          class_id: string | null
          class_name: string | null
          created_at: string
          created_by: string | null
          effective_date: string
          event: string
          id: string
          roll_no: string | null
          section_name: string | null
          session_id: string | null
          session_label: string | null
          student_id: string
        }
        Insert: {
          class_id?: string | null
          class_name?: string | null
          created_at?: string
          created_by?: string | null
          effective_date?: string
          event?: string
          id?: string
          roll_no?: string | null
          section_name?: string | null
          session_id?: string | null
          session_label?: string | null
          student_id: string
        }
        Update: {
          class_id?: string | null
          class_name?: string | null
          created_at?: string
          created_by?: string | null
          effective_date?: string
          event?: string
          id?: string
          roll_no?: string | null
          section_name?: string | null
          session_id?: string | null
          session_label?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_class_history_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_class_history_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_class_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_documents: {
        Row: {
          created_at: string
          file_path: string
          id: string
          mime_type: string | null
          student_id: string
          title: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          mime_type?: string | null
          student_id: string
          title: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          student_id?: string
          title?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_documents_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          admission_date: string
          archived_at: string | null
          bus_number: string | null
          class_id: string | null
          created_at: string
          created_by: string | null
          discount: number
          district: string | null
          dob: string | null
          drop_stop_id: string | null
          drop_time: string | null
          extra_guide_fee: number
          father_name: string | null
          full_address: string | null
          full_name: string
          gender: string | null
          govt_school_class: string | null
          govt_school_id: string | null
          govt_school_name: string | null
          guardian_mobile: string | null
          guardian_name: string | null
          guardian_relation: string | null
          hostel_fee: number
          id: string
          monthly_guide_fee: number
          mother_name: string | null
          notes: string | null
          other_fee: number
          photo_url: string | null
          pickup_stop_id: string | null
          pickup_time: string | null
          pin_code: string | null
          police_station: string | null
          post_office: string | null
          profile_id: string | null
          roll_no: string | null
          route_id: string | null
          section_id: string | null
          session_id: string | null
          status: string
          student_code: string
          transport_required: boolean
          traveling_fee: number
          updated_at: string
          village: string | null
          whatsapp_number: string | null
        }
        Insert: {
          admission_date?: string
          archived_at?: string | null
          bus_number?: string | null
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          discount?: number
          district?: string | null
          dob?: string | null
          drop_stop_id?: string | null
          drop_time?: string | null
          extra_guide_fee?: number
          father_name?: string | null
          full_address?: string | null
          full_name: string
          gender?: string | null
          govt_school_class?: string | null
          govt_school_id?: string | null
          govt_school_name?: string | null
          guardian_mobile?: string | null
          guardian_name?: string | null
          guardian_relation?: string | null
          hostel_fee?: number
          id?: string
          monthly_guide_fee?: number
          mother_name?: string | null
          notes?: string | null
          other_fee?: number
          photo_url?: string | null
          pickup_stop_id?: string | null
          pickup_time?: string | null
          pin_code?: string | null
          police_station?: string | null
          post_office?: string | null
          profile_id?: string | null
          roll_no?: string | null
          route_id?: string | null
          section_id?: string | null
          session_id?: string | null
          status?: string
          student_code: string
          transport_required?: boolean
          traveling_fee?: number
          updated_at?: string
          village?: string | null
          whatsapp_number?: string | null
        }
        Update: {
          admission_date?: string
          archived_at?: string | null
          bus_number?: string | null
          class_id?: string | null
          created_at?: string
          created_by?: string | null
          discount?: number
          district?: string | null
          dob?: string | null
          drop_stop_id?: string | null
          drop_time?: string | null
          extra_guide_fee?: number
          father_name?: string | null
          full_address?: string | null
          full_name?: string
          gender?: string | null
          govt_school_class?: string | null
          govt_school_id?: string | null
          govt_school_name?: string | null
          guardian_mobile?: string | null
          guardian_name?: string | null
          guardian_relation?: string | null
          hostel_fee?: number
          id?: string
          monthly_guide_fee?: number
          mother_name?: string | null
          notes?: string | null
          other_fee?: number
          photo_url?: string | null
          pickup_stop_id?: string | null
          pickup_time?: string | null
          pin_code?: string | null
          police_station?: string | null
          post_office?: string | null
          profile_id?: string | null
          roll_no?: string | null
          route_id?: string | null
          section_id?: string | null
          session_id?: string | null
          status?: string
          student_code?: string
          transport_required?: boolean
          traveling_fee?: number
          updated_at?: string
          village?: string | null
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_drop_stop_id_fkey"
            columns: ["drop_stop_id"]
            isOneToOne: false
            referencedRelation: "transport_stops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_pickup_stop_id_fkey"
            columns: ["pickup_stop_id"]
            isOneToOne: false
            referencedRelation: "transport_stops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "transport_routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academic_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers: {
        Row: {
          address: string | null
          created_at: string
          created_by: string | null
          designation: string | null
          dob: string | null
          duty_time: string | null
          email: string | null
          employment_status: string
          experience_years: number | null
          full_name: string
          gender: string | null
          id: string
          joining_date: string | null
          mobile: string | null
          monthly_salary: number
          parent_name: string | null
          photo_url: string | null
          profile_id: string | null
          qualification: string | null
          salary_pay_day: number | null
          specialization: string | null
          status: string
          subject: string | null
          teacher_code: string
          updated_at: string
          whatsapp_number: string | null
          working_days: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          designation?: string | null
          dob?: string | null
          duty_time?: string | null
          email?: string | null
          employment_status?: string
          experience_years?: number | null
          full_name: string
          gender?: string | null
          id?: string
          joining_date?: string | null
          mobile?: string | null
          monthly_salary?: number
          parent_name?: string | null
          photo_url?: string | null
          profile_id?: string | null
          qualification?: string | null
          salary_pay_day?: number | null
          specialization?: string | null
          status?: string
          subject?: string | null
          teacher_code: string
          updated_at?: string
          whatsapp_number?: string | null
          working_days?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          designation?: string | null
          dob?: string | null
          duty_time?: string | null
          email?: string | null
          employment_status?: string
          experience_years?: number | null
          full_name?: string
          gender?: string | null
          id?: string
          joining_date?: string | null
          mobile?: string | null
          monthly_salary?: number
          parent_name?: string | null
          photo_url?: string | null
          profile_id?: string | null
          qualification?: string | null
          salary_pay_day?: number | null
          specialization?: string | null
          status?: string
          subject?: string | null
          teacher_code?: string
          updated_at?: string
          whatsapp_number?: string | null
          working_days?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teachers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_routes: {
        Row: {
          arrival_time: string | null
          bus_number: string | null
          created_at: string
          driver_mobile: string | null
          driver_name: string | null
          helper_mobile: string | null
          helper_name: string | null
          id: string
          is_active: boolean
          name: string
          pickup_time: string | null
          route_number: string
          staff_profile_id: string | null
          traveling_fee: number
          updated_at: string
        }
        Insert: {
          arrival_time?: string | null
          bus_number?: string | null
          created_at?: string
          driver_mobile?: string | null
          driver_name?: string | null
          helper_mobile?: string | null
          helper_name?: string | null
          id?: string
          is_active?: boolean
          name: string
          pickup_time?: string | null
          route_number: string
          staff_profile_id?: string | null
          traveling_fee?: number
          updated_at?: string
        }
        Update: {
          arrival_time?: string | null
          bus_number?: string | null
          created_at?: string
          driver_mobile?: string | null
          driver_name?: string | null
          helper_mobile?: string | null
          helper_name?: string | null
          id?: string
          is_active?: boolean
          name?: string
          pickup_time?: string | null
          route_number?: string
          staff_profile_id?: string | null
          traveling_fee?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_routes_staff_profile_id_fkey"
            columns: ["staff_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_stops: {
        Row: {
          created_at: string
          drop_time: string | null
          id: string
          name: string
          pickup_time: string | null
          route_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          drop_time?: string | null
          id?: string
          name: string
          pickup_time?: string | null
          route_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          drop_time?: string | null
          id?: string
          name?: string
          pickup_time?: string | null
          route_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "transport_stops_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "transport_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_receipt_no: { Args: { _year: number }; Returns: string }
      generate_student_code: { Args: { _year: number }; Returns: string }
      generate_teacher_code: { Args: { _year: number }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_finance: { Args: { _user_id: string }; Returns: boolean }
      is_my_child: { Args: { _student_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      next_code: {
        Args: { _kind: string; _pad: number; _prefix: string; _scope: string }
        Returns: string
      }
      super_admin_exists: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "office_admin"
        | "accountant"
        | "teacher"
        | "transport_staff"
        | "guardian"
        | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "office_admin",
        "accountant",
        "teacher",
        "transport_staff",
        "guardian",
        "student",
      ],
    },
  },
} as const
