import { Session, User } from '@supabase/supabase-js';
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UserData } from '../utils/storage';
import { supabase } from '../utils/supabase';

interface AuthContextType {
  user: UserData | null;
  isAuthenticated: boolean;
  login: (emailOrPhone: string, password: string) => Promise<boolean>;
  register: (userData: UserData) => Promise<boolean>;
  completeRegistration: (userData: UserData) => Promise<boolean>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateUser: (userData: UserData) => Promise<boolean>;
  refreshAuthState: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [, setSession] = useState<Session | null>(null);

  // Load user profile from Supabase
  const loadUserProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle(); // Use maybeSingle to handle missing profiles gracefully

      if (error) {
        console.error('Error loading user profile:', error);
        return false; // Return false to indicate profile doesn't exist or error occurred
      }

      if (data) {
        const userData: UserData = {
          email: data.email,
          phone: data.phone,
          firstName: data.first_name,
          lastName: data.last_name,
          gender: data.gender,
          age: data.age,
          emergencyContactName: data.emergency_contact_name,
          emergencyContactNumber: data.emergency_contact_number,
          region: data.region,
          city: data.city,
          barangay: data.barangay,
          password: '', // Don't store password in local state
          profilePicture: data.profile_picture,
        };
        setUser(userData);
        setIsAuthenticated(true);
        return true; // Return true to indicate profile was loaded successfully
      }
      
      // maybeSingle returns null data (not an error) when no rows found
      console.log('Profile does not exist yet for user:', userId);
      return false; // Profile doesn't exist
    } catch (error) {
      console.error('Error loading user profile:', error);
      return false;
    }
  }, []);

  // Initialize auth state listener
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session:', session?.user?.id);
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state change:', event, session?.user?.id);
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      
      if (event === 'SIGNED_IN' && session?.user) {
        console.log('User signed in, attempting to load profile for:', session.user.id);
        // Try to load profile, but don't fail if it doesn't exist yet
        // The profile will be created by completeRegistration
        const profileLoaded = await loadUserProfile(session.user.id);
        if (!profileLoaded) {
          console.log('Profile not found for signed-in user - will be created during registration completion');
        }
      } else if (event === 'SIGNED_OUT') {
        console.log('User signed out');
        setUser(null);
        setIsAuthenticated(false);
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        console.log('Token refreshed for user:', session.user.id);
        await loadUserProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadUserProfile]);

  const loadUser = useCallback(async () => {
    // This method is kept for compatibility but now handled by auth state listener
    if (supabaseUser) {
      await loadUserProfile(supabaseUser.id);
    }
  }, [supabaseUser, loadUserProfile]);

  const refreshAuthState = useCallback(async () => {
    try {
      console.log('Manually refreshing auth state...');
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error refreshing auth state:', error);
        return;
      }
      
      console.log('Refreshed session:', session?.user?.id);
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      
      if (session?.user) {
        console.log('Loading profile for refreshed user:', session.user.id);
        // Try to load profile, but don't fail if it doesn't exist yet
        await loadUserProfile(session.user.id);
      }
    } catch (error) {
      console.error('Error refreshing auth state:', error);
    }
  }, [loadUserProfile]);

  const login = useCallback(async (emailOrPhone: string, password: string): Promise<boolean> => {
    try {
      // Try to sign in with email first
      let { data, error } = await supabase.auth.signInWithPassword({
        email: emailOrPhone,
        password: password,
      });

      // If email login fails, try to find user by phone number
      if (error && emailOrPhone.includes('@') === false) {
        // This is likely a phone number, but we need to find the email first
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('email')
          .eq('phone', emailOrPhone)
          .single();

        if (profileData && !profileError) {
          // Try login with the found email
          const loginResult = await supabase.auth.signInWithPassword({
            email: profileData.email,
            password: password,
          });
          data = loginResult.data;
          error = loginResult.error;
        }
      }

      if (error) {
        console.error('Login error:', error.message);
        return false;
      }

      if (data.user) {
        // User profile will be loaded by the auth state listener
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error during login:', error);
      return false;
    }
  }, []);

  const register = useCallback(async (userData: UserData): Promise<boolean> => {
    try {
      // Use signUp with email confirmation to send OTP code
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          emailRedirectTo: undefined, // Don't use redirect URLs for OTP
        }
      });

      if (authError) {
        console.error('Auth registration error:', authError.message);
        return false;
      }

      if (authData.user) {
        // For OTP flow, we always need email verification
        // The user will be created but not confirmed until they verify the code
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error during registration:', error);
      return false;
    }
  }, []);


  const completeRegistration = useCallback(async (userData: UserData): Promise<boolean> => {
    try {
      console.log('Starting completeRegistration with userData:', userData);
      
      // Get the current session directly instead of relying on state
      // This ensures we have the latest session after OTP verification
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Error getting session:', sessionError);
        return false;
      }
      
      if (!session?.user) {
        console.error('No authenticated user to complete registration');
        console.log('Current session:', session);
        return false;
      }

      const userId = session.user.id;
      console.log('Creating profile for user ID:', userId);

      // Use upsert instead of insert to handle cases where profile might already exist
      const { data, error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          email: userData.email,
          phone: userData.phone,
          first_name: userData.firstName,
          last_name: userData.lastName,
          gender: userData.gender,
          age: userData.age,
          emergency_contact_name: userData.emergencyContactName,
          emergency_contact_number: userData.emergencyContactNumber,
          region: userData.region,
          city: userData.city,
          barangay: userData.barangay,
          profile_picture: userData.profilePicture,
        }, {
          onConflict: 'id'
        })
        .select();

      if (profileError) {
        console.error('Profile creation error:', profileError);
        console.error('Profile error details:', profileError.message, profileError.details, profileError.hint);
        return false;
      }

      console.log('Profile created/updated successfully:', data);
      
      // Update the supabaseUser state to keep it in sync
      setSupabaseUser(session.user);
      
      // Manually load the profile to update the user state immediately
      await loadUserProfile(userId);
      
      return true;
    } catch (error) {
      console.error('Error completing registration:', error);
      return false;
    }
  }, [loadUserProfile]);

  const logout = useCallback(async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Logout error:', error.message);
      }
      // User state will be cleared by the auth state listener
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }, []);

  const updateUser = useCallback(async (userData: UserData): Promise<boolean> => {
    try {
      if (!supabaseUser) {
        console.error('No authenticated user to update');
        return false;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          email: userData.email,
          phone: userData.phone,
          first_name: userData.firstName,
          last_name: userData.lastName,
          gender: userData.gender,
          age: userData.age,
          emergency_contact_name: userData.emergencyContactName,
          emergency_contact_number: userData.emergencyContactNumber,
          region: userData.region,
          city: userData.city,
          barangay: userData.barangay,
          profile_picture: userData.profilePicture,
          updated_at: new Date().toISOString(),
        })
        .eq('id', supabaseUser.id);

      if (error) {
        console.error('Error updating user profile:', error.message);
        return false;
      }

      // Reload user profile to get updated data
      await loadUserProfile(supabaseUser.id);
      return true;
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  }, [supabaseUser, loadUserProfile]);

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated,
      login,
      register,
      completeRegistration,
      logout,
      loadUser,
      updateUser,
      refreshAuthState,
    }),
    [user, isAuthenticated, login, register, completeRegistration, logout, loadUser, updateUser, refreshAuthState]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

