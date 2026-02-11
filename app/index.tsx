import { useContext, useEffect, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { AuthContext } from '@/components/AuthContext';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Index() {
  const { session, loading } = useContext(AuthContext);
  const router = useRouter();
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');

        if (!loading) {
          if (session) {
            router.replace('/(tabs)');
          } else if (hasSeenOnboarding === 'true') {
            router.replace('/auth/login');
          } else {
            router.replace('/onboarding');
          }
        }
      } catch (error) {
        console.error('Error checking onboarding:', error);
        if (!loading && !session) {
          router.replace('/auth/login');
        }
      } finally {
        setCheckingOnboarding(false);
      }
    }

    checkOnboarding();
  }, [session, loading, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
});
