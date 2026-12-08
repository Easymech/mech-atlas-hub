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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      checklist_completed_items: {
        Row: {
          checklist_id: string
          completed_at: string
          id: string
          item_id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          checklist_id: string
          completed_at?: string
          id?: string
          item_id: string
          notes?: string | null
        }
        Update: {
          checklist_id?: string
          completed_at?: string
          id?: string
          item_id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checklist_completed_items_checklist_id_fkey"
            columns: ["checklist_id"]
            isOneToOne: false
            referencedRelation: "user_maintenance_checklists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checklist_completed_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "maintenance_items"
            referencedColumns: ["id"]
          },
        ]
      }
      contents: {
        Row: {
          brand: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          image_url: string | null
          machine_type: string | null
          model: string | null
          system: string | null
          title: string
          type: string
          updated_at: string
          views: number | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          image_url?: string | null
          machine_type?: string | null
          model?: string | null
          system?: string | null
          title: string
          type: string
          updated_at?: string
          views?: number | null
          year?: number | null
        }
        Update: {
          brand?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          image_url?: string | null
          machine_type?: string | null
          model?: string | null
          system?: string | null
          title?: string
          type?: string
          updated_at?: string
          views?: number | null
          year?: number | null
        }
        Relationships: []
      }
      diagnostics: {
        Row: {
          brand: string | null
          content: string
          created_at: string
          detected_codes: string[] | null
          fault_code: string | null
          id: string
          mode: string
          model: string | null
          severity: string | null
          symptoms: string | null
          title: string
          updated_at: string
          user_id: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          content: string
          created_at?: string
          detected_codes?: string[] | null
          fault_code?: string | null
          id?: string
          mode?: string
          model?: string | null
          severity?: string | null
          symptoms?: string | null
          title: string
          updated_at?: string
          user_id: string
          year?: string | null
        }
        Update: {
          brand?: string | null
          content?: string
          created_at?: string
          detected_codes?: string[] | null
          fault_code?: string | null
          id?: string
          mode?: string
          model?: string | null
          severity?: string | null
          symptoms?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          year?: string | null
        }
        Relationships: []
      }
      fault_codes: {
        Row: {
          brand: string | null
          code: string
          code_type: string | null
          created_at: string
          data_source: string
          description: string
          id: string
          impact: string | null
          machine_type: string | null
          model: string | null
          module: string | null
          probable_causes: string[] | null
          recommended_tests: string[] | null
          repair_time: string | null
          risk_level: string | null
          severity: string | null
          solutions: string[] | null
          step_by_step_diagnosis: string[] | null
          symptoms: string[] | null
          system: string
          tools_needed: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          code: string
          code_type?: string | null
          created_at?: string
          data_source?: string
          description: string
          id?: string
          impact?: string | null
          machine_type?: string | null
          model?: string | null
          module?: string | null
          probable_causes?: string[] | null
          recommended_tests?: string[] | null
          repair_time?: string | null
          risk_level?: string | null
          severity?: string | null
          solutions?: string[] | null
          step_by_step_diagnosis?: string[] | null
          symptoms?: string[] | null
          system: string
          tools_needed?: string[] | null
          updated_at?: string
        }
        Update: {
          brand?: string | null
          code?: string
          code_type?: string | null
          created_at?: string
          data_source?: string
          description?: string
          id?: string
          impact?: string | null
          machine_type?: string | null
          model?: string | null
          module?: string | null
          probable_causes?: string[] | null
          recommended_tests?: string[] | null
          repair_time?: string | null
          risk_level?: string | null
          severity?: string | null
          solutions?: string[] | null
          step_by_step_diagnosis?: string[] | null
          symptoms?: string[] | null
          system?: string
          tools_needed?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          content_description: string | null
          content_id: string
          content_image: string | null
          content_title: string
          content_type: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_description?: string | null
          content_id: string
          content_image?: string | null
          content_title: string
          content_type: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          content_description?: string | null
          content_id?: string
          content_image?: string | null
          content_title?: string
          content_type?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      maintenance_items: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          item_name: string
          notes: string | null
          order_index: number | null
          part_number: string | null
          plan_id: string
          quantity: string | null
          specifications: string | null
          torque_value: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          item_name: string
          notes?: string | null
          order_index?: number | null
          part_number?: string | null
          plan_id: string
          quantity?: string | null
          specifications?: string | null
          torque_value?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          item_name?: string
          notes?: string | null
          order_index?: number | null
          part_number?: string | null
          plan_id?: string
          quantity?: string | null
          specifications?: string | null
          torque_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_items_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "maintenance_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_plans: {
        Row: {
          brand: string
          created_at: string
          id: string
          interval_hours: number | null
          interval_km: number | null
          interval_months: number | null
          machine_type: string | null
          model: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand: string
          created_at?: string
          id?: string
          interval_hours?: number | null
          interval_km?: number | null
          interval_months?: number | null
          machine_type?: string | null
          model: string
          name: string
          updated_at?: string
        }
        Update: {
          brand?: string
          created_at?: string
          id?: string
          interval_hours?: number | null
          interval_km?: number | null
          interval_months?: number | null
          machine_type?: string | null
          model?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      search_history: {
        Row: {
          created_at: string
          filters: Json | null
          id: string
          search_term: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: Json | null
          id?: string
          search_term: string
          user_id: string
        }
        Update: {
          created_at?: string
          filters?: Json | null
          id?: string
          search_term?: string
          user_id?: string
        }
        Relationships: []
      }
      user_maintenance_checklists: {
        Row: {
          created_at: string
          current_hours: number | null
          current_km: number | null
          id: string
          machine_identifier: string | null
          notes: string | null
          plan_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_hours?: number | null
          current_km?: number | null
          id?: string
          machine_identifier?: string | null
          notes?: string | null
          plan_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_hours?: number | null
          current_km?: number | null
          id?: string
          machine_identifier?: string | null
          notes?: string | null
          plan_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_maintenance_checklists_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "maintenance_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          environment: string | null
          expires_at: string | null
          id: string
          payment_reference: string | null
          plan: Database["public"]["Enums"]["subscription_plan"]
          price_id: string | null
          started_at: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          environment?: string | null
          expires_at?: string | null
          id?: string
          payment_reference?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          price_id?: string | null
          started_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          environment?: string | null
          expires_at?: string | null
          id?: string
          payment_reference?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"]
          price_id?: string | null
          started_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      fault_code_stats: {
        Row: {
          code_types: number | null
          systems: number | null
          total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      current_user_has_plan: {
        Args: { _required: Database["public"]["Enums"]["subscription_plan"] }
        Returns: boolean
      }
      get_fault_code_details: {
        Args: { _ids: string[] }
        Returns: {
          id: string
          impact: string
          probable_causes: string[]
          recommended_tests: string[]
          repair_time: string
          solutions: string[]
          step_by_step_diagnosis: string[]
          symptoms: string[]
          tools_needed: string[]
        }[]
      }
      search_by_symptoms: {
        Args: { max_results?: number; terms: string[] }
        Returns: {
          id: string
          matched: string[]
          score: number
        }[]
      }
    }
    Enums: {
      subscription_plan: "free" | "pro" | "elite"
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
      subscription_plan: ["free", "pro", "elite"],
    },
  },
} as const
