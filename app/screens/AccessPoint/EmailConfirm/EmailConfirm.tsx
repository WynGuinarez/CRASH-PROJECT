import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../../utils/supabase';

const EmailConfirm: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f5f5f5',
      padding: 20,
    },
    loadingText: {
      marginTop: 20,
      fontSize: 16,
      color: '#666',
      textAlign: 'center',
    },
    successText: {
      fontSize: 18,
      color: '#4CAF50',
      textAlign: 'center',
      fontWeight: '600',
    },
    errorText: {
      fontSize: 16,
      color: '#F44336',
      textAlign: 'center',
      marginBottom: 20,
    },
    linkText: {
      fontSize: 16,
      color: '#007AFF',
      textDecorationLine: 'underline',
    },
  });

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      try {
        console.log('Email confirmation params:', params);
        
        // Extract tokens from URL parameters
        const { access_token, refresh_token, type, error_description } = params;

        // Check for error in URL parameters
        if (error_description) {
          setError(`Confirmation failed: ${error_description}`);
          return;
        }

        if (type === 'signup' && access_token && refresh_token) {
          // Set the session with the tokens from email confirmation
          const { data, error } = await supabase.auth.setSession({
            access_token: access_token as string,
            refresh_token: refresh_token as string,
          });

          if (error) {
            console.error('Email confirmation error:', error);
            setError(`Failed to confirm email: ${error.message}`);
            return;
          }

          if (data.user) {
            // Email confirmed successfully, redirect to home
            Alert.alert(
              'Email Confirmed!',
              'Your email has been successfully confirmed. You are now logged in.',
              [
                {
                  text: 'OK',
                  onPress: () => router.replace('/screens/Home/Home'),
                },
              ]
            );
          }
        } else if (type === 'recovery' && access_token && refresh_token) {
          // Handle password recovery
          const { data, error } = await supabase.auth.setSession({
            access_token: access_token as string,
            refresh_token: refresh_token as string,
          });

          if (error) {
            console.error('Password recovery error:', error);
            setError(`Failed to reset password: ${error.message}`);
            return;
          }

          if (data.user) {
            Alert.alert(
              'Password Reset!',
              'You can now set a new password.',
              [
                {
                  text: 'OK',
                  onPress: () => router.replace('/screens/Home/Home'),
                },
              ]
            );
          }
        } else {
          setError('Invalid confirmation link. Please try again.');
        }
      } catch (err) {
        console.error('Email confirmation error:', err);
        setError('An error occurred during email confirmation.');
      } finally {
        setLoading(false);
      }
    };

    handleEmailConfirmation();
  }, [params, router]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Confirming your email...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <Text 
          style={styles.linkText}
          onPress={() => router.replace('/screens/AccessPoint/Login/Login')}
        >
          Go to Login
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.successText}>Email confirmed successfully!</Text>
    </View>
  );
};

export default EmailConfirm;
