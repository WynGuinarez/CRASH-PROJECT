import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../../utils/supabase';
import AuthHeader from '../components/AuthHeader/AuthHeader';
import ErrorText from '../components/ErrorText/ErrorText';
import InputField from '../components/InputField/InputField';
import LoaderOverlay from '../components/LoaderOverlay/LoaderOverlay';
import PrimaryButton from '../components/PrimaryButton/PrimaryButton';
import { styles } from './styles';

interface EmailVerificationProps {
  email: string;
  onVerificationSuccess: () => void;
  onBack: () => void;
}

const EmailVerification: React.FC<EmailVerificationProps> = ({
  email,
  onVerificationSuccess,
  onBack,
}) => {
  const router = useRouter();
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerifyCode = useCallback(async () => {
    if (!verificationCode.trim()) {
      setError('Please enter the verification code');
      return;
    }

    if (verificationCode.length !== 6) {
      setError('Verification code must be 6 digits');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Verify the email with the OTP code
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: verificationCode.trim(),
        type: 'signup',
      });

      if (error) {
        console.error('Email verification error:', error);
        setError(error.message || 'Invalid verification code. Please try again.');
        return;
      }

      if (data.user) {
        console.log('Email verification successful:', data.user);
        // Email verified successfully
        Alert.alert(
          'Email Verified!',
          'Your email has been successfully verified. You can now continue.',
          [
            {
              text: 'Continue',
              onPress: onVerificationSuccess,
            },
          ]
        );
      } else {
        console.log('No user data returned from verification');
        setError('Verification successful but no user data returned. Please try again.');
      }
    } catch (err) {
      console.error('Email verification error:', err);
      setError('An error occurred during verification. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [verificationCode, email, onVerificationSuccess]);

  const handleResendCode = useCallback(async () => {
    if (countdown > 0) return;

    setResendLoading(true);
    setError(null);

    try {
      // Resend the OTP verification code
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        console.error('Resend code error:', error);
        setError(error.message || 'Failed to resend verification code. Please try again.');
        return;
      }

      // Start countdown timer (60 seconds)
      setCountdown(60);
      Alert.alert(
        'Code Sent!',
        'A new verification code has been sent to your email.',
        [{ text: 'OK' }]
      );
    } catch (err) {
      console.error('Resend code error:', err);
      setError('An error occurred while resending the code. Please try again.');
    } finally {
      setResendLoading(false);
    }
  }, [email, countdown]);

  const handleBack = useCallback(() => {
    onBack();
  }, [onBack]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <AuthHeader 
            title="Verify Your Email" 
            subtitle={`We've sent a 6-digit code to ${email}`}
          />
          
          <View style={styles.form}>
            <View style={styles.codeContainer}>
              <Text style={styles.codeLabel}>Enter verification code</Text>
              <InputField
                placeholder="000000"
                value={verificationCode}
                onChangeText={setVerificationCode}
                keyboardType="number-pad"
                maxLength={6}
                error={error}
                icon={<Ionicons name="mail-outline" size={20} color="#666" />}
                style={styles.codeInput}
              />
            </View>

            <ErrorText message={error} />

            <PrimaryButton
              title="Verify Email"
              onPress={handleVerifyCode}
              loading={loading}
            />

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive the code? </Text>
              <TouchableOpacity 
                onPress={handleResendCode}
                disabled={countdown > 0 || resendLoading}
                style={styles.resendButton}
              >
                <Text style={[
                  styles.resendButtonText,
                  (countdown > 0 || resendLoading) && styles.resendButtonDisabled
                ]}>
                  {resendLoading 
                    ? 'Sending...' 
                    : countdown > 0 
                      ? `Resend in ${countdown}s` 
                      : 'Resend Code'
                  }
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity onPress={handleBack}>
                <Text style={styles.backLink}>← Back to Registration</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
      
      <LoaderOverlay visible={loading} message="Verifying your email..." />
    </KeyboardAvoidingView>
  );
};

export default EmailVerification;
