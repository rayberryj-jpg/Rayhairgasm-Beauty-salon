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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          admin_notes: string
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string
          duration_minutes: number
          ends_at: string
          id: string
          notes: string | null
          price: number
          reference: string
          service_id: string | null
          service_name: string
          staff_id: string | null
          starts_at: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          duration_minutes: number
          ends_at: string
          id?: string
          notes?: string | null
          price?: number
          reference: string
          service_id?: string | null
          service_name: string
          staff_id?: string | null
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          duration_minutes?: number
          ends_at?: string
          id?: string
          notes?: string | null
          price?: number
          reference?: string
          service_id?: string | null
          service_name?: string
          staff_id?: string | null
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      closures: {
        Row: {
          closed_on: string
          created_at: string
          id: string
          reason: string
        }
        Insert: {
          closed_on: string
          created_at?: string
          id?: string
          reason?: string
        }
        Update: {
          closed_on?: string
          created_at?: string
          id?: string
          reason?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          before_url: string
          category: string
          created_at: string
          id: string
          is_featured: boolean
          media_type: string
          media_url: string
          sort_order: number
          title: string
        }
        Insert: {
          before_url?: string
          category?: string
          created_at?: string
          id?: string
          is_featured?: boolean
          media_type?: string
          media_url: string
          sort_order?: number
          title?: string
        }
        Update: {
          before_url?: string
          category?: string
          created_at?: string
          id?: string
          is_featured?: boolean
          media_type?: string
          media_url?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      opening_hours: {
        Row: {
          close_time: string
          is_open: boolean
          open_time: string
          weekday: number
        }
        Insert: {
          close_time?: string
          is_open?: boolean
          open_time?: string
          weekday: number
        }
        Update: {
          close_time?: string
          is_open?: boolean
          open_time?: string
          weekday?: number
        }
        Relationships: []
      }
      promotions: {
        Row: {
          badge: string
          created_at: string
          description: string
          ends_on: string | null
          id: string
          is_active: boolean
          sort_order: number
          starts_on: string | null
          terms: string
          title: string
        }
        Insert: {
          badge?: string
          created_at?: string
          description?: string
          ends_on?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          starts_on?: string | null
          terms?: string
          title: string
        }
        Update: {
          badge?: string
          created_at?: string
          description?: string
          ends_on?: string | null
          id?: string
          is_active?: boolean
          sort_order?: number
          starts_on?: string | null
          terms?: string
          title?: string
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          created_at: string
          description: string
          id: string
          image_url: string
          name: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      services: {
        Row: {
          category_id: string | null
          created_at: string
          description: string
          duration_minutes: number
          id: string
          image_url: string
          is_active: boolean
          is_featured: boolean
          name: string
          price: number
          price_from: boolean
          sort_order: number
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string
          duration_minutes?: number
          id?: string
          image_url?: string
          is_active?: boolean
          is_featured?: boolean
          name: string
          price?: number
          price_from?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string
          duration_minutes?: number
          id?: string
          image_url?: string
          is_active?: boolean
          is_featured?: boolean
          name?: string
          price?: number
          price_from?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          about_care: string
          about_image: string
          about_philosophy: string
          about_story: string
          accent_color: string
          address_line: string
          booking_enabled: boolean
          booking_notice_hours: number
          booking_policy: string
          booking_window_days: number
          city: string
          currency: string
          email: string
          facebook_url: string
          google_reviews_url: string
          hero_image: string
          hero_subtitle: string
          hero_title: string
          id: number
          instagram_url: string
          intro_text: string
          intro_title: string
          logo_url: string
          map_query: string
          phone: string
          postcode: string
          require_email: boolean
          salon_name: string
          slot_interval_minutes: number
          tagline: string
          tiktok_url: string
          timezone: string
          updated_at: string
          whatsapp: string
          years_experience: number
        }
        Insert: {
          about_care?: string
          about_image?: string
          about_philosophy?: string
          about_story?: string
          accent_color?: string
          address_line?: string
          booking_enabled?: boolean
          booking_notice_hours?: number
          booking_policy?: string
          booking_window_days?: number
          city?: string
          currency?: string
          email?: string
          facebook_url?: string
          google_reviews_url?: string
          hero_image?: string
          hero_subtitle?: string
          hero_title?: string
          id?: number
          instagram_url?: string
          intro_text?: string
          intro_title?: string
          logo_url?: string
          map_query?: string
          phone?: string
          postcode?: string
          require_email?: boolean
          salon_name?: string
          slot_interval_minutes?: number
          tagline?: string
          tiktok_url?: string
          timezone?: string
          updated_at?: string
          whatsapp?: string
          years_experience?: number
        }
        Update: {
          about_care?: string
          about_image?: string
          about_philosophy?: string
          about_story?: string
          accent_color?: string
          address_line?: string
          booking_enabled?: boolean
          booking_notice_hours?: number
          booking_policy?: string
          booking_window_days?: number
          city?: string
          currency?: string
          email?: string
          facebook_url?: string
          google_reviews_url?: string
          hero_image?: string
          hero_subtitle?: string
          hero_title?: string
          id?: number
          instagram_url?: string
          intro_text?: string
          intro_title?: string
          logo_url?: string
          map_query?: string
          phone?: string
          postcode?: string
          require_email?: boolean
          salon_name?: string
          slot_interval_minutes?: number
          tagline?: string
          tiktok_url?: string
          timezone?: string
          updated_at?: string
          whatsapp?: string
          years_experience?: number
        }
        Relationships: []
      }
      staff: {
        Row: {
          bio: string
          category_ids: string[]
          created_at: string
          id: string
          is_active: boolean
          is_bookable: boolean
          name: string
          photo_url: string
          role: string
          sort_order: number
          working_days: number[]
        }
        Insert: {
          bio?: string
          category_ids?: string[]
          created_at?: string
          id?: string
          is_active?: boolean
          is_bookable?: boolean
          name: string
          photo_url?: string
          role?: string
          sort_order?: number
          working_days?: number[]
        }
        Update: {
          bio?: string
          category_ids?: string[]
          created_at?: string
          id?: string
          is_active?: boolean
          is_bookable?: boolean
          name?: string
          photo_url?: string
          role?: string
          sort_order?: number
          working_days?: number[]
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_published: boolean
          quote: string
          service: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          is_published?: boolean
          quote: string
          service?: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_published?: boolean
          quote?: string
          service?: string
          sort_order?: number
        }
        Relationships: []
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
      admin_exists: { Args: never; Returns: boolean }
      create_booking: {
        Args: {
          _date: string
          _email: string
          _name: string
          _notes: string
          _phone: string
          _service_id: string
          _staff_id: string
          _time: string
        }
        Returns: Json
      }
      get_available_slots: {
        Args: { _date: string; _service_id: string; _staff_id?: string }
        Returns: {
          slot_time: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      reschedule_appointment: {
        Args: { _date: string; _id: string; _staff_id?: string; _time: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "staff"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "staff"],
    },
  },
} as const
