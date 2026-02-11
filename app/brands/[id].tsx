import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Store, Coffee, ShoppingBag, Utensils, Laptop, Fuel, Gift, Heart, TrendingUp } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

const ICON_MAP: Record<string, any> = {
  coffee: Coffee,
  utensils: Utensils,
  laptop: Laptop,
  shopping_bag: ShoppingBag,
  fuel: Fuel,
  gift: Gift,
  heart: Heart,
  store: Store,
};

interface TenantDetails {
  id: string;
  name: string;
  description: string;
  category: string;
  icon_name: string;
  logo_url?: string;
}

export default function BrandDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = Platform.OS === 'web' ? { bottom: 0, top: 0, left: 0, right: 0 } : useSafeAreaInsets();
  const [brand, setBrand] = useState<TenantDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBrand();
  }, [id]);

  const fetchBrand = async () => {
    try {
      console.log('Fetching brand with ID:', id);

      // First, try to find in brands table
      const { data: brandData, error: brandError } = await supabase
        .from('brands')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      console.log('Brand query result:', { brandData, brandError });

      if (brandData) {
        // Found in brands table
        setBrand({
          id: brandData.id,
          name: brandData.name,
          description: brandData.description || 'A valued partner in our loyalty rewards program.',
          category: brandData.category || 'Retail',
          icon_name: brandData.icon_name || 'store',
          logo_url: brandData.logo_url,
        });
        return;
      }

      // If not found in brands, try tenants table
      const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name, email, phone, address')
        .eq('id', id)
        .maybeSingle();

      console.log('Tenant query result:', { tenant, tenantError });

      if (tenantError) {
        console.error('Tenant error:', tenantError);
        throw tenantError;
      }

      if (tenant) {
        const { data: settings, error: settingsError } = await supabase
          .from('settings')
          .select('business_name, about_store, business_category, icon_name, logo_url')
          .eq('tenant_id', tenant.id)
          .maybeSingle();

        console.log('Settings query result:', { settings, settingsError });

        if (settingsError) console.error('Error fetching settings:', settingsError);

        setBrand({
          id: tenant.id,
          name: settings?.business_name || tenant.name,
          description: settings?.about_store || 'A valued partner in our loyalty rewards program.',
          category: settings?.business_category || 'Retail',
          icon_name: settings?.icon_name || 'store',
          logo_url: settings?.logo_url,
        });
      } else {
        console.log('No brand or tenant found with ID:', id);
      }
    } catch (error) {
      console.error('Error fetching brand:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!brand) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Brand not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const IconComponent = ICON_MAP[brand.icon_name] || Store;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Brand Details</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        <View style={styles.brandHeader}>
          <View style={styles.brandLogoPlaceholder}>
            <IconComponent size={64} color="#6366f1" />
          </View>

          <Text style={styles.brandName}>{brand.name}</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{brand.category}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <TrendingUp size={24} color="#6366f1" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Rewards Program</Text>
              <Text style={styles.infoValue}>Active</Text>
              <Text style={styles.infoDescription}>
                Earn points on every purchase
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.descriptionText}>{brand.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Visit Store</Text>
              <Text style={styles.stepDescription}>
                Visit any {brand.name} location
              </Text>
            </View>
          </View>
          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Show QR Code</Text>
              <Text style={styles.stepDescription}>
                Show your loyalty QR code at checkout
              </Text>
            </View>
          </View>
          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Earn Points</Text>
              <Text style={styles.stepDescription}>
                Get rewarded points on your purchase
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1f2937',
  },
  placeholder: {
    width: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#6366f1',
    borderRadius: 10,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  brandHeader: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  brandLogoLarge: {
    width: 120,
    height: 120,
    borderRadius: 24,
    marginBottom: 20,
  },
  brandLogoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  categoryBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6366f1',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4b5563',
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
});
