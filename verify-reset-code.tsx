import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuthStore } from '@/services/auth-store';
import { authAPI } from '@/services/api-client';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function VerifyResetCodeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = params.email as string;
  const colorScheme = useColorScheme();
  const { setIsLoading, isLoading } = useAuthStore();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleVerifyCode = async () => {
    setError('');
    setSuccess('');

    if (!code.trim()) {
      setError('Please enter the verification code');
      return;
    }

    if (code.trim().length < 6) {
      setError('Verification code should be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.verifyResetCode({
        email,
        code: code.trim(),
      });

      if (response.success) {
        setSuccess('Code verified! Redirecting...');
        setTimeout(() => {
          router.push({
            pathname: '/reset-password',
            params: { email, code: code.trim() },
          });
        }, 1500);
      } else {
        setError(response.message || 'Invalid verification code');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const isDark = colorScheme === 'dark';
  const inputStyle = {
    backgroundColor: isDark ? '#333' : '#f0f0f0',
    color: isDark ? '#fff' : '#000',
    borderColor: isDark ? '#555' : '#ddd',
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText style={styles.backButton}>← Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="title" style={styles.title}>
            Verify Code
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Enter the code we sent to {email}
          </ThemedText>
        </View>

        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: isDark ? '#3d2c2c' : '#ffe6e6' }]}>
            <ThemedText style={[styles.errorText, { color: isDark ? '#ff6b6b' : '#d32f2f' }]}>
              {error}
            </ThemedText>
          </View>
        ) : null}

        {success ? (
          <View style={[styles.successContainer, { backgroundColor: isDark ? '#2c3d2c' : '#e6ffe6' }]}>
            <ThemedText style={[styles.successText, { color: isDark ? '#6bff6b' : '#2e7d32' }]}>
              {success}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Verification Code</ThemedText>
            <TextInput
              style={[styles.input, inputStyle]}
              placeholder="Enter 6-digit code"
              placeholderTextColor={isDark ? '#999' : '#999'}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={10}
              editable={!isLoading}
              autoCapitalize="characters"
            />
            <ThemedText style={styles.hint}>
              Check your email for the verification code
            </ThemedText>
          </View>

          <TouchableOpacity
            style={[styles.verifyButton, isLoading && styles.buttonDisabled]}
            onPress={handleVerifyCode}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.verifyButtonText}>Verify Code</ThemedText>
            )}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            <ThemedText style={styles.resendText}>Didn&apos;t receive the code? </ThemedText>
            <TouchableOpacity
              onPress={() => router.back()}
              disabled={isLoading}
            >
              <ThemedText style={styles.resendLink}>Resend</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    marginBottom: 30,
  },
  backButton: {
    color: '#007AFF',
    marginBottom: 15,
    fontSize: 14,
  },
  title: {
    marginBottom: 10,
  },
  subtitle: {
    opacity: 0.7,
  },
  errorContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
  },
  errorText: {
    fontSize: 14,
  },
  successContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2e7d32',
  },
  successText: {
    fontSize: 14,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    opacity: 0.6,
  },
  verifyButton: {
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  resendText: {
    fontSize: 14,
  },
  resendLink: {
    color: '#007AFF',
    fontWeight: '600',
  },
});
