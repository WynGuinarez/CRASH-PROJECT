import { createClient } from '@supabase/supabase-js';

// Your Supabase project URL and anon key
const supabaseUrl = 'https://hqewyveercscskhmyjbx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxZXd5dmVlcmNzY3NraG15amJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzNTIzNDYsImV4cCI6MjA3NTkyODM0Nn0.y2I1qTRaRjbuTczbnqi43eVXT6yrPEK24enyBW5IAzE'; // Replace with your actual anon key from Supabase dashboard > Settings > API

// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Configure for Expo Go deep linking
    detectSessionInUrl: true,
    // This will be handled by the EmailConfirm component
    flowType: 'pkce'
  },
});

// Database types for TypeScript support
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          phone: string;
          first_name: string;
          last_name: string;
          gender: string;
          age: string;
          emergency_contact_name: string;
          emergency_contact_number: string;
          region: string;
          city: string;
          barangay: string;
          profile_picture?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          phone: string;
          first_name: string;
          last_name: string;
          gender: string;
          age: string;
          emergency_contact_name: string;
          emergency_contact_number: string;
          region: string;
          city: string;
          barangay: string;
          profile_picture?: string;
        };
        Update: {
          id?: string;
          email?: string;
          phone?: string;
          first_name?: string;
          last_name?: string;
          gender?: string;
          age?: string;
          emergency_contact_name?: string;
          emergency_contact_number?: string;
          region?: string;
          city?: string;
          barangay?: string;
          profile_picture?: string;
        };
      };
    };
  };
}
