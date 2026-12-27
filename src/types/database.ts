/**
 * Database types mirroring supabase/migrations/0001_initial_schema.sql.
 * Used for type-safe Supabase client and server queries.
 */

import type { WebsiteSchema } from './website';

export type ProjectStatus = 'draft' | 'published' | 'archived';
export type GenerationStatus = 'pending' | 'succeeded' | 'failed';

export interface ProfileRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  thumbnail_url: string | null;
  current_version_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface WebsiteVersionRow {
  id: string;
  project_id: string;
  version_number: number;
  website_schema: WebsiteSchema;
  created_at: string;
}

export interface GenerationRow {
  id: string;
  project_id: string;
  user_id: string;
  prompt: string;
  response: WebsiteSchema | null;
  status: GenerationStatus;
  error_message: string | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, 'created_at' | 'updated_at'>;
        Update: Partial<Pick<ProfileRow, 'full_name' | 'avatar_url'>>;
      };
      projects: {
        Row: ProjectRow;
        Insert: Omit<ProjectRow, 'id' | 'created_at' | 'updated_at' | 'current_version_id'> & {
          id?: string;
          current_version_id?: string | null;
        };
        Update: Partial<
          Pick<ProjectRow, 'name' | 'description' | 'status' | 'thumbnail_url' | 'current_version_id'>
        >;
      };
      website_versions: {
        Row: WebsiteVersionRow;
        Insert: Omit<WebsiteVersionRow, 'id' | 'created_at'> & { id?: string };
        Update: never;
      };
      generations: {
        Row: GenerationRow;
        Insert: Omit<GenerationRow, 'id' | 'created_at'> & { id?: string };
        Update: Partial<Pick<GenerationRow, 'response' | 'status' | 'error_message'>>;
      };
    };
  };
}
