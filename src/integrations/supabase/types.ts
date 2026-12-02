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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      achievement_definitions: {
        Row: {
          code: string
          description: string
          icon: string
          metric: string
          sort_order: number
          target: number
          title: string
          tokens_reward: number
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          code: string
          description: string
          icon?: string
          metric: string
          sort_order?: number
          target: number
          title: string
          tokens_reward?: number
          xp_reward?: number
        }
        Update: {
          code?: string
          description?: string
          icon?: string
          metric?: string
          sort_order?: number
          target?: number
          title?: string
          tokens_reward?: number
          xp_reward?: number
        }
        Relationships: []
      }
      achievements: {
        Row: {
          code: string
          id: string
          tokens_awarded: number
          unlocked_at: string
          user_id: string
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          tokens_awarded?: number
          unlocked_at?: string
          user_id: string
          xp_awarded?: number
        }
        Update: {
          code?: string
          id?: string
          tokens_awarded?: number
          unlocked_at?: string
          user_id?: string
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "achievements_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "achievement_definitions"
            referencedColumns: ["code"]
          },
        ]
      }
      campaign_details: {
        Row: {
          absence_policy: string | null
          campaign_objectives: string | null
          combat_rules: string | null
          created_at: string
          discord_webhook_url: string | null
          frequency: string | null
          house_rules: string | null
          id: string
          lateness_policy: string | null
          next_session_date: string | null
          progression_expectation: string | null
          pvp_rules: string | null
          restricted_classes: string | null
          restricted_races: string | null
          restricted_spells: string | null
          safety_lines: string | null
          safety_veils: string | null
          schedule_time: string | null
          table_id: string
          timezone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          absence_policy?: string | null
          campaign_objectives?: string | null
          combat_rules?: string | null
          created_at?: string
          discord_webhook_url?: string | null
          frequency?: string | null
          house_rules?: string | null
          id?: string
          lateness_policy?: string | null
          next_session_date?: string | null
          progression_expectation?: string | null
          pvp_rules?: string | null
          restricted_classes?: string | null
          restricted_races?: string | null
          restricted_spells?: string | null
          safety_lines?: string | null
          safety_veils?: string | null
          schedule_time?: string | null
          table_id: string
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          absence_policy?: string | null
          campaign_objectives?: string | null
          combat_rules?: string | null
          created_at?: string
          discord_webhook_url?: string | null
          frequency?: string | null
          house_rules?: string | null
          id?: string
          lateness_policy?: string | null
          next_session_date?: string | null
          progression_expectation?: string | null
          pvp_rules?: string | null
          restricted_classes?: string | null
          restricted_races?: string | null
          restricted_spells?: string | null
          safety_lines?: string | null
          safety_veils?: string | null
          schedule_time?: string | null
          table_id?: string
          timezone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_details_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: true
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      character_sheets: {
        Row: {
          ancestry: string | null
          archetype: string | null
          attributes: string | null
          character_name: string
          created_at: string
          defense: string | null
          external_url: string | null
          health: string | null
          id: string
          image_paths: string[]
          level: number | null
          notes: string | null
          owner_id: string
          pdf_path: string | null
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ancestry?: string | null
          archetype?: string | null
          attributes?: string | null
          character_name: string
          created_at?: string
          defense?: string | null
          external_url?: string | null
          health?: string | null
          id?: string
          image_paths?: string[]
          level?: number | null
          notes?: string | null
          owner_id: string
          pdf_path?: string | null
          table_id: string
          updated_at?: string
        }
        Update: {
          ancestry?: string | null
          archetype?: string | null
          attributes?: string | null
          character_name?: string
          created_at?: string
          defense?: string | null
          external_url?: string | null
          health?: string | null
          id?: string
          image_paths?: string[]
          level?: number | null
          notes?: string | null
          owner_id?: string
          pdf_path?: string | null
          table_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_sheets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_sheets_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_reports: {
        Row: {
          created_at: string
          id: string
          message_id: string
          reason: string | null
          reported_user_id: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          reason?: string | null
          reported_user_id: string
          reporter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          reason?: string | null
          reported_user_id?: string
          reporter_id?: string
        }
        Relationships: []
      }
      combat_entries: {
        Row: {
          conditions: string[]
          created_at: string
          hp: number | null
          id: string
          initiative: number
          is_hidden: boolean
          is_player: boolean
          max_hp: number | null
          name: string
          sheet_id: string | null
          sort_order: number
          table_id: string
          tracker_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conditions?: string[]
          created_at?: string
          hp?: number | null
          id?: string
          initiative?: number
          is_hidden?: boolean
          is_player?: boolean
          max_hp?: number | null
          name: string
          sheet_id?: string | null
          sort_order?: number
          table_id: string
          tracker_id: string
          updated_at?: string
        }
        Update: {
          conditions?: string[]
          created_at?: string
          hp?: number | null
          id?: string
          initiative?: number
          is_hidden?: boolean
          is_player?: boolean
          max_hp?: number | null
          name?: string
          sheet_id?: string | null
          sort_order?: number
          table_id?: string
          tracker_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_entries_sheet_id_fkey"
            columns: ["sheet_id"]
            isOneToOne: false
            referencedRelation: "character_sheets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_entries_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_entries_tracker_id_fkey"
            columns: ["tracker_id"]
            isOneToOne: false
            referencedRelation: "combat_trackers"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_trackers: {
        Row: {
          active: boolean
          created_at: string
          current_index: number
          id: string
          round: number
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          current_index?: number
          id?: string
          round?: number
          table_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          current_index?: number
          id?: string
          round?: number
          table_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_trackers_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: true
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      cosmetic_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          kind: Database["public"]["Enums"]["cosmetic_kind"]
          linked_theme_slug: string | null
          name: string
          preview_url: string | null
          price_tokens: number | null
          rarity: Database["public"]["Enums"]["cosmetic_rarity"]
          season: string | null
          slug: string
          sort_order: number
          theme_tokens: Json | null
          unlock_rule: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          kind: Database["public"]["Enums"]["cosmetic_kind"]
          linked_theme_slug?: string | null
          name: string
          preview_url?: string | null
          price_tokens?: number | null
          rarity?: Database["public"]["Enums"]["cosmetic_rarity"]
          season?: string | null
          slug: string
          sort_order?: number
          theme_tokens?: Json | null
          unlock_rule?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          kind?: Database["public"]["Enums"]["cosmetic_kind"]
          linked_theme_slug?: string | null
          name?: string
          preview_url?: string | null
          price_tokens?: number | null
          rarity?: Database["public"]["Enums"]["cosmetic_rarity"]
          season?: string | null
          slug?: string
          sort_order?: number
          theme_tokens?: Json | null
          unlock_rule?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      dice_rolls: {
        Row: {
          created_at: string
          crit: string | null
          formula: string
          id: string
          is_secret: boolean
          results: NonNullable<Json>
          table_id: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          crit?: string | null
          formula: string
          id?: string
          is_secret?: boolean
          results: NonNullable<Json>
          table_id: string
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          crit?: string | null
          formula?: string
          id?: string
          is_secret?: boolean
          results?: NonNullable<Json>
          table_id?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dice_rolls_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      global_chat: {
        Row: {
          content: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      handouts: {
        Row: {
          body: string | null
          created_at: string
          created_by: string
          fog_enabled: boolean
          fog_mask: NonNullable<Json>
          id: string
          image_path: string | null
          kind: string
          recipients: string[] | null
          revealed_at: string | null
          table_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          created_by: string
          fog_enabled?: boolean
          fog_mask?: NonNullable<Json>
          id?: string
          image_path?: string | null
          kind: string
          recipients?: string[] | null
          revealed_at?: string | null
          table_id: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          created_by?: string
          fog_enabled?: boolean
          fog_mask?: NonNullable<Json>
          id?: string
          image_path?: string | null
          kind?: string
          recipients?: string[] | null
          revealed_at?: string | null
          table_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "handouts_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      lore_codex: {
        Row: {
          created_at: string
          definition: string
          id: string
          table_id: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          definition?: string
          id?: string
          table_id: string
          term: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          definition?: string
          id?: string
          table_id?: string
          term?: string
          updated_at?: string
        }
        Relationships: []
      }
      lore_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          lore_id: string
          lore_kind: string
          table_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          lore_id: string
          lore_kind: string
          table_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          lore_id?: string
          lore_kind?: string
          table_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lore_comments_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lore_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lore_deities: {
        Row: {
          alignment: string | null
          created_at: string
          description: string | null
          domain: string | null
          id: string
          name: string
          symbol_url: string | null
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alignment?: string | null
          created_at?: string
          description?: string | null
          domain?: string | null
          id?: string
          name: string
          symbol_url?: string | null
          table_id: string
          updated_at?: string
        }
        Update: {
          alignment?: string | null
          created_at?: string
          description?: string | null
          domain?: string | null
          id?: string
          name?: string
          symbol_url?: string | null
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      lore_factions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          reputation: number
          symbol_url: string | null
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          reputation?: number
          symbol_url?: string | null
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          reputation?: number
          symbol_url?: string | null
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      lore_items: {
        Row: {
          created_at: string
          description: string | null
          holder: string | null
          id: string
          image_url: string | null
          name: string
          status: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          holder?: string | null
          id?: string
          image_url?: string | null
          name: string
          status?: string
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          holder?: string | null
          id?: string
          image_url?: string | null
          name?: string
          status?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      lore_likes: {
        Row: {
          created_at: string
          id: string
          lore_id: string
          lore_kind: string
          table_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lore_id: string
          lore_kind: string
          table_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lore_id?: string
          lore_kind?: string
          table_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lore_likes_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lore_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lore_locations: {
        Row: {
          created_at: string
          description: string | null
          id: string
          kind: string | null
          map_url: string | null
          name: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          kind?: string | null
          map_url?: string | null
          name: string
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          kind?: string | null
          map_url?: string | null
          name?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      lore_npcs: {
        Row: {
          created_at: string
          description: string | null
          faction: string | null
          id: string
          name: string
          portrait_url: string | null
          relationship: string | null
          status: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          faction?: string | null
          id?: string
          name: string
          portrait_url?: string | null
          relationship?: string | null
          status?: string
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          faction?: string | null
          id?: string
          name?: string
          portrait_url?: string | null
          relationship?: string | null
          status?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      lore_timeline: {
        Row: {
          created_at: string
          description: string | null
          event_date: string | null
          event_order: number
          id: string
          table_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_order?: number
          id?: string
          table_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_order?: number
          id?: string
          table_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      master_prep_notes: {
        Row: {
          checklist: NonNullable<Json>
          created_at: string
          id: string
          master_id: string
          notes: string
          session_date: string | null
          table_id: string
          template: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checklist?: NonNullable<Json>
          created_at?: string
          id?: string
          master_id: string
          notes?: string
          session_date?: string | null
          table_id: string
          template?: string
          title?: string
          updated_at?: string
        }
        Update: {
          checklist?: NonNullable<Json>
          created_at?: string
          id?: string
          master_id?: string
          notes?: string
          session_date?: string | null
          table_id?: string
          template?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      mesa_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          table_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          table_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          table_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mesa_chat_messages_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      mesa_chat_reads: {
        Row: {
          id: string
          last_read_at: string
          table_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_read_at?: string
          table_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          last_read_at?: string
          table_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mesa_chat_reads_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link: string | null
          message: string | null
          read: boolean
          related_table_id: string | null
          related_user_id: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string | null
          read?: boolean
          related_table_id?: string | null
          related_user_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string | null
          read?: boolean
          related_table_id?: string | null
          related_user_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_rewards: {
        Row: {
          created_at: string
          id: string
          step_key: string
          tokens_awarded: number
          user_id: string
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          step_key: string
          tokens_awarded?: number
          user_id: string
          xp_awarded?: number
        }
        Update: {
          created_at?: string
          id?: string
          step_key?: string
          tokens_awarded?: number
          user_id?: string
          xp_awarded?: number
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_cents: number
          application_id: string | null
          commission_cents: number
          created_at: string
          currency: string
          escrow_at: string | null
          id: string
          master_id: string
          master_payout_cents: number
          payer_id: string
          provider: string | null
          provider_metadata: NonNullable<Json>
          provider_payment_id: string | null
          refunded_at: string | null
          released_at: string | null
          status: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          application_id?: string | null
          commission_cents: number
          created_at?: string
          currency?: string
          escrow_at?: string | null
          id?: string
          master_id: string
          master_payout_cents: number
          payer_id: string
          provider?: string | null
          provider_metadata?: NonNullable<Json>
          provider_payment_id?: string | null
          refunded_at?: string | null
          released_at?: string | null
          status?: string
          table_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          application_id?: string | null
          commission_cents?: number
          created_at?: string
          currency?: string
          escrow_at?: string | null
          id?: string
          master_id?: string
          master_payout_cents?: number
          payer_id?: string
          provider?: string | null
          provider_metadata?: NonNullable<Json>
          provider_payment_id?: string | null
          refunded_at?: string | null
          released_at?: string | null
          status?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "table_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      player_reports: {
        Row: {
          character_avatar_url: string | null
          character_name: string
          content: string
          created_at: string
          id: string
          player_id: string
          session_log_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_avatar_url?: string | null
          character_name?: string
          content: string
          created_at?: string
          id?: string
          player_id: string
          session_log_id: string
          updated_at?: string
        }
        Update: {
          character_avatar_url?: string | null
          character_name?: string
          content?: string
          created_at?: string
          id?: string
          player_id?: string
          session_log_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_reports_session_log_id_fkey"
            columns: ["session_log_id"]
            isOneToOne: false
            referencedRelation: "session_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active_tables_count: number | null
          apps_used: string[] | null
          availability_days: string[]
          availability_periods: string[]
          avatar_url: string | null
          bio: string | null
          created_at: string
          discord_link: string | null
          display_name: string | null
          experience_years: number | null
          id: string
          master_systems: string[] | null
          onboarding_completed: boolean
          plays_in_person: boolean | null
          preferred_themes: string[] | null
          privacy_accepted_at: string | null
          privacy_version: string | null
          signup_bonus_claimed: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          tokens_balance: number
          updated_at: string
          user_type: Database["public"]["Enums"]["user_type"]
          xp: number
        }
        ComputedFields: never
        Insert: {
          active_tables_count?: number | null
          apps_used?: string[] | null
          availability_days?: string[]
          availability_periods?: string[]
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          discord_link?: string | null
          display_name?: string | null
          experience_years?: number | null
          id: string
          master_systems?: string[] | null
          onboarding_completed?: boolean
          plays_in_person?: boolean | null
          preferred_themes?: string[] | null
          privacy_accepted_at?: string | null
          privacy_version?: string | null
          signup_bonus_claimed?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          tokens_balance?: number
          updated_at?: string
          user_type: Database["public"]["Enums"]["user_type"]
          xp?: number
        }
        Update: {
          active_tables_count?: number | null
          apps_used?: string[] | null
          availability_days?: string[]
          availability_periods?: string[]
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          discord_link?: string | null
          display_name?: string | null
          experience_years?: number | null
          id?: string
          master_systems?: string[] | null
          onboarding_completed?: boolean
          plays_in_person?: boolean | null
          preferred_themes?: string[] | null
          privacy_accepted_at?: string | null
          privacy_version?: string | null
          signup_bonus_claimed?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          tokens_balance?: number
          updated_at?: string
          user_type?: Database["public"]["Enums"]["user_type"]
          xp?: number
        }
        Relationships: []
      }
      report_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          report_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          report_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          report_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_reactions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "player_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          reason: string
          reporter_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          table_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          reason: string
          reporter_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          table_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          table_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      session_attendance: {
        Row: {
          created_at: string
          id: string
          next_session_date: string
          note: string | null
          player_id: string
          status: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          next_session_date: string
          note?: string | null
          player_id: string
          status?: string
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          next_session_date?: string
          note?: string | null
          player_id?: string
          status?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      session_feedback: {
        Row: {
          comment: string | null
          compliments: string[] | null
          created_at: string
          id: string
          rating_1: number
          rating_2: number
          rating_3: number
          reviewed_id: string
          reviewer_id: string
          reviewer_role: string
          session_log_id: string | null
          session_number: number
          table_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          compliments?: string[] | null
          created_at?: string
          id?: string
          rating_1?: number
          rating_2?: number
          rating_3?: number
          reviewed_id: string
          reviewer_id: string
          reviewer_role?: string
          session_log_id?: string | null
          session_number?: number
          table_id: string
        }
        Update: {
          comment?: string | null
          compliments?: string[] | null
          created_at?: string
          id?: string
          rating_1?: number
          rating_2?: number
          rating_3?: number
          reviewed_id?: string
          reviewer_id?: string
          reviewer_role?: string
          session_log_id?: string | null
          session_number?: number
          table_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_feedback_session_log_id_fkey"
            columns: ["session_log_id"]
            isOneToOne: false
            referencedRelation: "session_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_feedback_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      session_logs: {
        Row: {
          ai_epic_summary: string | null
          created_at: string
          id: string
          master_narrative: string | null
          notify_players: boolean
          pinned_report_id: string | null
          sent_to_discord: boolean
          session_date: string
          session_number: number
          table_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_epic_summary?: string | null
          created_at?: string
          id?: string
          master_narrative?: string | null
          notify_players?: boolean
          pinned_report_id?: string | null
          sent_to_discord?: boolean
          session_date?: string
          session_number?: number
          table_id: string
          title?: string
          updated_at?: string
        }
        Update: {
          ai_epic_summary?: string | null
          created_at?: string
          id?: string
          master_narrative?: string | null
          notify_players?: boolean
          pinned_report_id?: string | null
          sent_to_discord?: boolean
          session_date?: string
          session_number?: number
          table_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_pinned_report"
            columns: ["pinned_report_id"]
            isOneToOne: false
            referencedRelation: "player_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_logs_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      session_presence: {
        Row: {
          created_at: string
          had_prior_notice: boolean
          id: string
          justification_status: string | null
          marked_by: string
          master_note: string | null
          player_id: string
          player_justification: string | null
          session_log_id: string
          status: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          had_prior_notice?: boolean
          id?: string
          justification_status?: string | null
          marked_by: string
          master_note?: string | null
          player_id: string
          player_justification?: string | null
          session_log_id: string
          status?: string
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          had_prior_notice?: boolean
          id?: string
          justification_status?: string | null
          marked_by?: string
          master_note?: string | null
          player_id?: string
          player_justification?: string | null
          session_log_id?: string
          status?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      slot_boosts: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          slots_added: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          slots_added?: number
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          slots_added?: number
          user_id?: string
        }
        Relationships: []
      }
      table_applications: {
        Row: {
          created_at: string
          id: string
          is_priority: boolean
          message: string | null
          player_id: string
          priority_at: string | null
          status: string
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_priority?: boolean
          message?: string | null
          player_id: string
          priority_at?: string | null
          status?: string
          table_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_priority?: boolean
          message?: string | null
          player_id?: string
          priority_at?: string | null
          status?: string
          table_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "table_applications_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "table_applications_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      table_boosts: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          master_id: string
          table_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          master_id: string
          table_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          master_id?: string
          table_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "table_boosts_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      table_favorites: {
        Row: {
          created_at: string
          id: string
          table_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          table_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          table_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "table_favorites_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      tables: {
        Row: {
          commission_pct: number
          cover_url: string | null
          created_at: string
          description: string | null
          disabled_at: string | null
          disabled_reason: string | null
          duration: string
          id: string
          is_adult_only: boolean
          master_id: string
          max_players: number
          platform: string
          price_cents: number
          status: string
          system: string
          theme: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commission_pct?: number
          cover_url?: string | null
          created_at?: string
          description?: string | null
          disabled_at?: string | null
          disabled_reason?: string | null
          duration: string
          id?: string
          is_adult_only?: boolean
          master_id: string
          max_players?: number
          platform: string
          price_cents?: number
          status?: string
          system: string
          theme: string
          title: string
          updated_at?: string
        }
        Update: {
          commission_pct?: number
          cover_url?: string | null
          created_at?: string
          description?: string | null
          disabled_at?: string | null
          disabled_reason?: string | null
          duration?: string
          id?: string
          is_adult_only?: boolean
          master_id?: string
          max_players?: number
          platform?: string
          price_cents?: number
          status?: string
          system?: string
          theme?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tables_master_id_fkey"
            columns: ["master_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      token_transactions: {
        Row: {
          created_at: string
          delta: number
          id: string
          reason: string
          related_table_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delta: number
          id?: string
          reason: string
          related_table_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          delta?: number
          id?: string
          reason?: string
          related_table_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_cosmetic_equipped: {
        Row: {
          cover_id: string | null
          frame_id: string | null
          glimer_id: string | null
          theme_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cover_id?: string | null
          frame_id?: string | null
          glimer_id?: string | null
          theme_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cover_id?: string | null
          frame_id?: string | null
          glimer_id?: string | null
          theme_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_cosmetic_equipped_cover_id_fkey"
            columns: ["cover_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_cosmetic_equipped_frame_id_fkey"
            columns: ["frame_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_cosmetic_equipped_glimer_id_fkey"
            columns: ["glimer_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_cosmetic_equipped_theme_id_fkey"
            columns: ["theme_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
            referencedColumns: ["id"]
          },
        ]
      }
      user_cosmetics: {
        Row: {
          acquired_at: string
          acquired_via: Database["public"]["Enums"]["cosmetic_acquisition"]
          id: string
          item_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acquired_at?: string
          acquired_via?: Database["public"]["Enums"]["cosmetic_acquisition"]
          id?: string
          item_id: string
          user_id: string
        }
        Update: {
          acquired_at?: string
          acquired_via?: Database["public"]["Enums"]["cosmetic_acquisition"]
          id?: string
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_cosmetics_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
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
        ComputedFields: never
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
      admin_disable_table: {
        Args: { _reason: string; _table_id: string }
        Returns: boolean
      }
      admin_list_users: {
        Args: { _limit?: number; _search?: string }
        Returns: {
          applications_count: number
          avatar_url: string
          created_at: string
          display_name: string
          has_created_tables: boolean
          has_player_activity: boolean
          id: string
          is_admin: boolean
          tables_count: number
          tokens_balance: number
          xp: number
        }[]
      }
      admin_resolve_report: {
        Args: { _new_status: string; _report_id: string }
        Returns: boolean
      }
      admin_set_user_role: {
        Args: {
          _grant: boolean
          _role: Database["public"]["Enums"]["app_role"]
          _target_user_id: string
        }
        Returns: boolean
      }
      apply_priority_to_application: {
        Args: { _application_id: string }
        Returns: boolean
      }
      boost_table: { Args: { _table_id: string }; Returns: string }
      buy_slot_boost: { Args: Record<PropertyKey, never>; Returns: string }
      can_access_character_sheet: {
        Args: { _owner_id: string; _table_id: string }
        Returns: boolean
      }
      can_create_session_feedback: {
        Args: {
          _reviewed_id: string
          _reviewer_id: string
          _reviewer_role: string
          _table_id: string
        }
        Returns: boolean
      }
      can_manage_character_sheet: {
        Args: { _owner_id: string; _table_id: string }
        Returns: boolean
      }
      character_sheet_file_readable: {
        Args: { _name: string }
        Returns: boolean
      }
      character_sheet_file_writable: {
        Args: { _name: string }
        Returns: boolean
      }
      check_and_unlock_achievements: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      claim_onboarding_reward: { Args: { _step_key: string }; Returns: Json }
      close_table_session: {
        Args: {
          _feedback?: Json
          _master_narrative: string
          _notify_players?: boolean
          _presence?: Json
          _session_date: string
          _table_id: string
          _title: string
        }
        Returns: Json
      }
      compute_achievement_metric: {
        Args: { _metric: string; _user: string }
        Returns: number
      }
      count_pending_applications: {
        Args: { _user_id: string }
        Returns: number
      }
      current_pending_slots: { Args: { _user_id: string }; Returns: number }
      equip_cosmetic: { Args: { _item_id: string }; Returns: boolean }
      get_achievements_progress: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          current_value: number
          description: string
          icon: string
          metric: string
          sort_order: number
          target: number
          title: string
          tokens_reward: number
          unlocked: boolean
          unlocked_at: string
          xp_reward: number
        }[]
      }
      get_admin_metrics: { Args: Record<PropertyKey, never>; Returns: Json }
      get_admin_recent_activity: {
        Args: { _limit?: number }
        Returns: {
          kind: string
          link: string
          occurred_at: string
          related_id: string
          subtitle: string
          title: string
        }[]
      }
      get_combat_entries: {
        Args: { _table_id: string }
        Returns: {
          conditions: string[]
          created_at: string
          hp: number
          id: string
          initiative: number
          is_hidden: boolean
          is_player: boolean
          max_hp: number
          name: string
          sheet_id: string
          sort_order: number
          table_id: string
          tracker_id: string
        }[]
      }
      get_my_campaign_discord_webhook: {
        Args: { _table_id: string }
        Returns: string
      }
      get_my_master_finance_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          commission_pct: number
          created_at: string
          id: string
          max_players: number
          price_cents: number
          status: string
          title: string
        }[]
      }
      get_my_onboarding_status: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      get_my_profile_contact: {
        Args: Record<PropertyKey, never>
        Returns: {
          apps_used: string[]
          discord_link: string
        }[]
      }
      get_my_profile_private: {
        Args: Record<PropertyKey, never>
        Returns: {
          onboarding_completed: boolean
          privacy_accepted_at: string
          privacy_version: string
          signup_bonus_claimed: boolean
          terms_accepted_at: string
          terms_version: string
          tokens_balance: number
          xp: number
        }[]
      }
      get_my_tokens_balance: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_my_xp: { Args: Record<PropertyKey, never>; Returns: number }
      get_player_reliability: {
        Args: { _player_id: string }
        Returns: {
          attended: number
          excused: number
          no_shows: number
          reliability_pct: number
          total_sessions: number
        }[]
      }
      get_public_profile: {
        Args: { _user_id: string }
        Returns: {
          active_tables_count: number
          apps_used: string[]
          availability_days: string[]
          availability_periods: string[]
          avatar_url: string
          bio: string
          created_at: string
          discord_link: string
          display_name: string
          experience_years: number
          id: string
          master_systems: string[]
          plays_in_person: boolean
          preferred_themes: string[]
          updated_at: string
          user_type: Database["public"]["Enums"]["user_type"]
        }[]
      }
      get_public_profiles: {
        Args: { _user_ids: string[] }
        Returns: {
          avatar_url: string
          display_name: string
          id: string
        }[]
      }
      get_public_table: {
        Args: { _table_id: string }
        Returns: {
          cover_url: string
          created_at: string
          description: string
          duration: string
          frequency: string
          id: string
          is_adult_only: boolean
          master_avatar_url: string
          master_display_name: string
          master_id: string
          max_players: number
          next_session_date: string
          platform: string
          price_cents: number
          schedule_time: string
          status: string
          system: string
          theme: string
          timezone: string
          title: string
        }[]
      }
      get_table_dice_rolls: {
        Args: { _limit?: number; _table_id: string }
        Returns: {
          created_at: string
          crit: string
          formula: string
          id: string
          is_masked: boolean
          is_secret: boolean
          results: Json
          table_id: string
          total: number
          user_id: string
        }[]
      }
      get_user_equipped_cosmetics: {
        Args: { _user_id: string }
        Returns: {
          cover_image_url: string
          cover_slug: string
          frame_image_url: string
          frame_slug: string
          glimer_image_url: string
          glimer_slug: string
          theme_slug: string
          theme_tokens: Json
        }[]
      }
      grant_cosmetic_internal: {
        Args: {
          _item_id: string
          _user_id: string
          _via: Database["public"]["Enums"]["cosmetic_acquisition"]
        }
        Returns: boolean
      }
      grant_tokens: {
        Args: {
          _amount: number
          _reason: string
          _related_table_id?: string
          _user_id: string
        }
        Returns: number
      }
      handout_file_readable: { Args: { _name: string }; Returns: boolean }
      handout_file_writable: { Args: { _name: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_global_chat_message_hidden: {
        Args: { _message_id: string }
        Returns: boolean
      }
      is_session_log_participant: {
        Args: { _session_log_id: string; _user_id: string }
        Returns: boolean
      }
      is_table_participant: {
        Args: { _table_id: string; _user_id: string }
        Returns: boolean
      }
      lore_item_exists: {
        Args: { _lore_id: string; _lore_kind: string; _table_id: string }
        Returns: boolean
      }
      public_accepted_count: { Args: { _table_id: string }; Returns: number }
      purchase_cosmetic: { Args: { _item_id: string }; Returns: Json }
      roll_dice: {
        Args: { _formula: string; _is_secret?: boolean; _table_id: string }
        Returns: {
          created_at: string
          crit: string | null
          formula: string
          id: string
          is_secret: boolean
          results: NonNullable<Json>
          table_id: string
          total: number
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "dice_rolls"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      spend_tokens: {
        Args: { _amount: number; _reason: string; _related_table_id?: string }
        Returns: number
      }
      unequip_cosmetic: {
        Args: { _kind: Database["public"]["Enums"]["cosmetic_kind"] }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      cosmetic_acquisition:
        | "signup"
        | "xp"
        | "achievement"
        | "purchase"
        | "admin"
        | "season"
      cosmetic_kind: "glimer" | "frame" | "cover" | "theme"
      cosmetic_rarity: "common" | "rare" | "epic" | "legendary"
      user_type: "player" | "master"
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
      app_role: ["admin", "moderator", "user"],
      cosmetic_acquisition: [
        "signup",
        "xp",
        "achievement",
        "purchase",
        "admin",
        "season",
      ],
      cosmetic_kind: ["glimer", "frame", "cover", "theme"],
      cosmetic_rarity: ["common", "rare", "epic", "legendary"],
      user_type: ["player", "master"],
    },
  },
} as const
