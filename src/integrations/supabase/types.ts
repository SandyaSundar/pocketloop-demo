export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      coin_entries: {
        Row: {
          amount: number;
          created_at: string;
          expires_at: string | null;
          icon: string;
          id: string;
          kind: string;
          ref_key: string;
          subtitle: string;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          expires_at?: string | null;
          icon?: string;
          id?: string;
          kind: string;
          ref_key: string;
          subtitle?: string;
          title: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          expires_at?: string | null;
          icon?: string;
          id?: string;
          kind?: string;
          ref_key?: string;
          subtitle?: string;
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      combos: {
        Row: {
          id: string;
          is_pool_only: boolean;
          items: NonNullable<Json>;
          meal_time: string;
          price: number;
          regular_total: number;
          serves: number;
          title: string;
          venue_id: string;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          is_pool_only?: boolean;
          items: NonNullable<Json>;
          meal_time: string;
          price: number;
          regular_total: number;
          serves?: number;
          title: string;
          venue_id: string;
        };
        Update: {
          id?: string;
          is_pool_only?: boolean;
          items?: NonNullable<Json>;
          meal_time?: string;
          price?: number;
          regular_total?: number;
          serves?: number;
          title?: string;
          venue_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "combos_venue_id_fkey";
            columns: ["venue_id"];
            isOneToOne: false;
            referencedRelation: "venues";
            referencedColumns: ["id"];
          },
        ];
      };
      coupons: {
        Row: {
          code: string;
          description: string;
          discount_type: string;
          discount_value: number;
          is_pool_only: boolean;
          max_discount: number;
          min_order: number;
          sort_order: number;
          terms: string;
          title: string;
          valid_days: string[];
          venue_ids: string[];
        };
        ComputedFields: never;
        Insert: {
          code: string;
          description: string;
          discount_type: string;
          discount_value: number;
          is_pool_only?: boolean;
          max_discount: number;
          min_order: number;
          sort_order?: number;
          terms?: string;
          title: string;
          valid_days?: string[];
          venue_ids?: string[];
        };
        Update: {
          code?: string;
          description?: string;
          discount_type?: string;
          discount_value?: number;
          is_pool_only?: boolean;
          max_discount?: number;
          min_order?: number;
          sort_order?: number;
          terms?: string;
          title?: string;
          valid_days?: string[];
          venue_ids?: string[];
        };
        Relationships: [];
      };
      dineout_bills: {
        Row: {
          bill_total: number;
          coins_used: number;
          created_at: string;
          id: string;
          paid: number;
          share: number;
          user_id: string;
          venue_id: string;
        };
        ComputedFields: never;
        Insert: {
          bill_total: number;
          coins_used?: number;
          created_at?: string;
          id?: string;
          paid: number;
          share: number;
          user_id: string;
          venue_id: string;
        };
        Update: {
          bill_total?: number;
          coins_used?: number;
          created_at?: string;
          id?: string;
          paid?: number;
          share?: number;
          user_id?: string;
          venue_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dineout_bills_venue_id_fkey";
            columns: ["venue_id"];
            isOneToOne: false;
            referencedRelation: "venues";
            referencedColumns: ["id"];
          },
        ];
      };
      dineout_venues: {
        Row: {
          ambience_tags: string[];
          avg_bill_for_4: number;
          dining_type: string;
          hours_summary: string;
          max_coins: number;
          offers: NonNullable<Json>;
          seating_capacity: number;
          signature_dishes: NonNullable<Json>;
          student_banner: string;
          venue_id: string;
        };
        ComputedFields: never;
        Insert: {
          ambience_tags?: string[];
          avg_bill_for_4: number;
          dining_type: string;
          hours_summary?: string;
          max_coins?: number;
          offers?: NonNullable<Json>;
          seating_capacity?: number;
          signature_dishes?: NonNullable<Json>;
          student_banner?: string;
          venue_id: string;
        };
        Update: {
          ambience_tags?: string[];
          avg_bill_for_4?: number;
          dining_type?: string;
          hours_summary?: string;
          max_coins?: number;
          offers?: NonNullable<Json>;
          seating_capacity?: number;
          signature_dishes?: NonNullable<Json>;
          student_banner?: string;
          venue_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dineout_venues_venue_id_fkey";
            columns: ["venue_id"];
            isOneToOne: true;
            referencedRelation: "venues";
            referencedColumns: ["id"];
          },
        ];
      };
      fee_tiers: {
        Row: {
          id: string;
          label: string;
          pool3: number;
          pool4: number;
          pool5: number;
          pool6: number;
          solo_fee: number;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          label: string;
          pool3: number;
          pool4: number;
          pool5: number;
          pool6: number;
          solo_fee: number;
        };
        Update: {
          id?: string;
          label?: string;
          pool3?: number;
          pool4?: number;
          pool5?: number;
          pool6?: number;
          solo_fee?: number;
        };
        Relationships: [];
      };
      gates: {
        Row: {
          hint: string;
          id: string;
          name: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          hint?: string;
          id: string;
          name: string;
          sort_order?: number;
        };
        Update: {
          hint?: string;
          id?: string;
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      menu_items: {
        Row: {
          category: string;
          coins_eligible: boolean;
          description: string;
          id: string;
          in_stock: boolean;
          is_bestseller: boolean;
          is_pocket_pick: boolean;
          is_veg: boolean;
          mrp: number;
          name: string;
          portion: string;
          price: number;
          sort_order: number;
          venue_id: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          coins_eligible?: boolean;
          description?: string;
          id: string;
          in_stock?: boolean;
          is_bestseller?: boolean;
          is_pocket_pick?: boolean;
          is_veg: boolean;
          mrp: number;
          name: string;
          portion?: string;
          price: number;
          sort_order?: number;
          venue_id: string;
        };
        Update: {
          category?: string;
          coins_eligible?: boolean;
          description?: string;
          id?: string;
          in_stock?: boolean;
          is_bestseller?: boolean;
          is_pocket_pick?: boolean;
          is_veg?: boolean;
          mrp?: number;
          name?: string;
          portion?: string;
          price?: number;
          sort_order?: number;
          venue_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_items_venue_id_fkey";
            columns: ["venue_id"];
            isOneToOne: false;
            referencedRelation: "venues";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          cancelled_at: string | null;
          code: string;
          coins_basis: number;
          coins_earned: number;
          coins_settled: boolean;
          coupon_code: string | null;
          delivered_at: string | null;
          delivery_fee: number;
          discount: number;
          discount_pool_only: boolean;
          gate_id: string;
          handed_at: string | null;
          id: string;
          items: NonNullable<Json>;
          kind: string;
          packed_at: string | null;
          placed_at: string;
          platform_fee: number;
          pod_id: string | null;
          pool_id: string | null;
          scanned: string[];
          solo_fee: number;
          start_at: string | null;
          state: string;
          student_name: string;
          subtotal: number;
          total: number;
          user_id: string;
          venue_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          cancelled_at?: string | null;
          code: string;
          coins_basis?: number;
          coins_earned?: number;
          coins_settled?: boolean;
          coupon_code?: string | null;
          delivered_at?: string | null;
          delivery_fee?: number;
          discount?: number;
          discount_pool_only?: boolean;
          gate_id: string;
          handed_at?: string | null;
          id?: string;
          items: NonNullable<Json>;
          kind: string;
          packed_at?: string | null;
          placed_at?: string;
          platform_fee?: number;
          pod_id?: string | null;
          pool_id?: string | null;
          scanned?: string[];
          solo_fee?: number;
          start_at?: string | null;
          state?: string;
          student_name?: string;
          subtotal: number;
          total: number;
          user_id: string;
          venue_id?: string | null;
        };
        Update: {
          cancelled_at?: string | null;
          code?: string;
          coins_basis?: number;
          coins_earned?: number;
          coins_settled?: boolean;
          coupon_code?: string | null;
          delivered_at?: string | null;
          delivery_fee?: number;
          discount?: number;
          discount_pool_only?: boolean;
          gate_id?: string;
          handed_at?: string | null;
          id?: string;
          items?: NonNullable<Json>;
          kind?: string;
          packed_at?: string | null;
          placed_at?: string;
          platform_fee?: number;
          pod_id?: string | null;
          pool_id?: string | null;
          scanned?: string[];
          solo_fee?: number;
          start_at?: string | null;
          state?: string;
          student_name?: string;
          subtotal?: number;
          total?: number;
          user_id?: string;
          venue_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_gate_id_fkey";
            columns: ["gate_id"];
            isOneToOne: false;
            referencedRelation: "gates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_pod_id_fkey";
            columns: ["pod_id"];
            isOneToOne: false;
            referencedRelation: "pods";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_pool_id_fkey";
            columns: ["pool_id"];
            isOneToOne: false;
            referencedRelation: "pools";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_venue_id_fkey";
            columns: ["venue_id"];
            isOneToOne: false;
            referencedRelation: "venues";
            referencedColumns: ["id"];
          },
        ];
      };
      pod_partner_codes: {
        Row: {
          code: string;
          pod_id: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          pod_id: string;
        };
        Update: {
          code?: string;
          pod_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pod_partner_codes_pod_id_fkey";
            columns: ["pod_id"];
            isOneToOne: true;
            referencedRelation: "pods";
            referencedColumns: ["id"];
          },
        ];
      };
      pod_skus: {
        Row: {
          avg_daily_demand: number;
          category: string;
          earn_coins: boolean;
          id: string;
          name: string;
          price: number;
          sort_order: number;
          student_tag: string;
        };
        ComputedFields: never;
        Insert: {
          avg_daily_demand?: number;
          category: string;
          earn_coins?: boolean;
          id: string;
          name: string;
          price: number;
          sort_order?: number;
          student_tag?: string;
        };
        Update: {
          avg_daily_demand?: number;
          category?: string;
          earn_coins?: boolean;
          id?: string;
          name?: string;
          price?: number;
          sort_order?: number;
          student_tag?: string;
        };
        Relationships: [];
      };
      pod_staff: {
        Row: {
          created_at: string;
          pod_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          pod_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          pod_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pod_staff_pod_id_fkey";
            columns: ["pod_id"];
            isOneToOne: false;
            referencedRelation: "pods";
            referencedColumns: ["id"];
          },
        ];
      };
      pod_stock: {
        Row: {
          capacity: number;
          on_hand: number;
          place: string;
          pod_id: string;
          restock_requested: boolean;
          sku_id: string;
        };
        ComputedFields: never;
        Insert: {
          capacity: number;
          on_hand: number;
          place?: string;
          pod_id: string;
          restock_requested?: boolean;
          sku_id: string;
        };
        Update: {
          capacity?: number;
          on_hand?: number;
          place?: string;
          pod_id?: string;
          restock_requested?: boolean;
          sku_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pod_stock_pod_id_fkey";
            columns: ["pod_id"];
            isOneToOne: false;
            referencedRelation: "pods";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pod_stock_sku_id_fkey";
            columns: ["sku_id"];
            isOneToOne: false;
            referencedRelation: "pod_skus";
            referencedColumns: ["id"];
          },
        ];
      };
      pods: {
        Row: {
          gate_id: string;
          id: string;
          name: string;
          pick_fee: number;
          shelf_fee: number;
          shop_name: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          gate_id: string;
          id: string;
          name: string;
          pick_fee?: number;
          shelf_fee?: number;
          shop_name: string;
          status?: string;
        };
        Update: {
          gate_id?: string;
          id?: string;
          name?: string;
          pick_fee?: number;
          shelf_fee?: number;
          shop_name?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pods_gate_id_fkey";
            columns: ["gate_id"];
            isOneToOne: false;
            referencedRelation: "gates";
            referencedColumns: ["id"];
          },
        ];
      };
      pools: {
        Row: {
          closes_at: string;
          cluster_id: string;
          code: string;
          final_size: number | null;
          gate_id: string;
          id: string;
          locked_at: string | null;
          opened_at: string;
          state: string;
        };
        ComputedFields: never;
        Insert: {
          closes_at: string;
          cluster_id: string;
          code: string;
          final_size?: number | null;
          gate_id: string;
          id?: string;
          locked_at?: string | null;
          opened_at?: string;
          state?: string;
        };
        Update: {
          closes_at?: string;
          cluster_id?: string;
          code?: string;
          final_size?: number | null;
          gate_id?: string;
          id?: string;
          locked_at?: string | null;
          opened_at?: string;
          state?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pools_gate_id_fkey";
            columns: ["gate_id"];
            isOneToOne: false;
            referencedRelation: "gates";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          campus_zone: string | null;
          created_at: string;
          cuisine_tags: string[];
          diet: string | null;
          drop_point: string | null;
          full_name: string;
          id: string;
          setup_completed: boolean;
          updated_at: string;
          weekly_budget: number;
        };
        ComputedFields: never;
        Insert: {
          campus_zone?: string | null;
          created_at?: string;
          cuisine_tags?: string[];
          diet?: string | null;
          drop_point?: string | null;
          full_name?: string;
          id: string;
          setup_completed?: boolean;
          updated_at?: string;
          weekly_budget?: number;
        };
        Update: {
          campus_zone?: string | null;
          created_at?: string;
          cuisine_tags?: string[];
          diet?: string | null;
          drop_point?: string | null;
          full_name?: string;
          id?: string;
          setup_completed?: boolean;
          updated_at?: string;
          weekly_budget?: number;
        };
        Relationships: [];
      };
      shop_applications: {
        Row: {
          created_at: string;
          id: string;
          location: string;
          mobile: string;
          owner_name: string;
          photo_name: string | null;
          rack_size: string;
          shop_name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          location: string;
          mobile: string;
          owner_name: string;
          photo_name?: string | null;
          rack_size: string;
          shop_name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          location?: string;
          mobile?: string;
          owner_name?: string;
          photo_name?: string | null;
          rack_size?: string;
          shop_name?: string;
        };
        Relationships: [];
      };
      venues: {
        Row: {
          address: string;
          area: string;
          category: string;
          cluster_id: string;
          coins_eligible: boolean;
          cost_for_two: number;
          cuisines: string[];
          delivery_mins: number;
          dietary_type: string;
          distance_km: number;
          fee_tier_id: string;
          highlights: string[];
          hours_summary: string;
          id: string;
          image_slug: string;
          is_dineout_eligible: boolean;
          is_pool_eligible: boolean;
          name: string;
          offer_banner: string | null;
          prep_mins: number;
          rating: number;
          rating_count: number;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          area: string;
          category: string;
          cluster_id: string;
          coins_eligible?: boolean;
          cost_for_two: number;
          cuisines?: string[];
          delivery_mins: number;
          dietary_type: string;
          distance_km: number;
          fee_tier_id: string;
          highlights?: string[];
          hours_summary?: string;
          id: string;
          image_slug: string;
          is_dineout_eligible?: boolean;
          is_pool_eligible?: boolean;
          name: string;
          offer_banner?: string | null;
          prep_mins: number;
          rating: number;
          rating_count?: number;
          sort_order?: number;
        };
        Update: {
          address?: string;
          area?: string;
          category?: string;
          cluster_id?: string;
          coins_eligible?: boolean;
          cost_for_two?: number;
          cuisines?: string[];
          delivery_mins?: number;
          dietary_type?: string;
          distance_km?: number;
          fee_tier_id?: string;
          highlights?: string[];
          hours_summary?: string;
          id?: string;
          image_slug?: string;
          is_dineout_eligible?: boolean;
          is_pool_eligible?: boolean;
          name?: string;
          offer_banner?: string | null;
          prep_mins?: number;
          rating?: number;
          rating_count?: number;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "venues_fee_tier_id_fkey";
            columns: ["fee_tier_id"];
            isOneToOne: false;
            referencedRelation: "fee_tiers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      orderable_items: {
        Row: {
          coins_eligible: boolean | null;
          id: string | null;
          in_stock: boolean | null;
          name: string | null;
          price: number | null;
          sort_order: number | null;
          venue_id: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      cancel_order: { Args: { p_id: string }; Returns: undefined };
      coin_balance: { Args: { p_user: string }; Returns: number };
      my_active_order: { Args: Record<PropertyKey, never>; Returns: Json };
      my_pod: { Args: Record<PropertyKey, never>; Returns: string };
      my_pool: { Args: Record<PropertyKey, never>; Returns: Json };
      my_wallet: { Args: Record<PropertyKey, never>; Returns: Json };
      pay_dineout_share: {
        Args: {
          p_bill: number;
          p_coins: number;
          p_share: number;
          p_venue: string;
        };
        Returns: Json;
      };
      place_order: {
        Args: { p_coupon?: string; p_items: Json; p_pool?: boolean };
        Returns: Json;
      };
      pool_fee: { Args: { p_size: number; p_tier: string }; Returns: number };
      pool_json: { Args: { p_pool: string; p_user: string }; Returns: Json };
      set_weekly_budget: { Args: { p_cap: number }; Returns: undefined };
      shop_board: { Args: Record<PropertyKey, never>; Returns: Json };
      shop_claim: { Args: { p_code: string }; Returns: string };
      shop_pack: { Args: { p_order: string }; Returns: undefined };
      shop_receive: { Args: { p_skus: string[] }; Returns: number };
      shop_request_restock: { Args: { p_sku: string }; Returns: undefined };
      shop_scan: {
        Args: { p_order: string; p_sku: string };
        Returns: undefined;
      };
      tick: { Args: Record<PropertyKey, never>; Returns: undefined };
      user_gate: { Args: { p_user: string }; Returns: string };
      week_start: { Args: Record<PropertyKey, never>; Returns: string };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
