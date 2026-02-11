import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Store, Coffee, ShoppingBag, Utensils, Laptop, Fuel, Gift, Heart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { supabase, Brand } from '@/lib/supabase';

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

export default function RewardsScreen() {
  const router = useRouter();
  const insets = Platform.OS === 'web' ? { bottom: 0, top: 0, left: 0, right: 0 } : useSafeAreaInsets();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      // Fetch from brands table
      const { data: brandsData, error: brandsError } = await supabase
        .from('brands')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (brandsError) throw brandsError;

      // Fetch from settings table
      const { data: settingsData, error: settingsError } = await supabase
        .from('settings')
        .select('*, tenant_id')
        .eq('is_active', true)
        .eq('is_hidden', false)
        .order('business_name');

      if (settingsError) throw settingsError;

      // Transform settings data to match Brand interface
      const transformedSettings = (settingsData || [])
        .filter((setting: any) => setting.tenant_id) // Only include settings with tenant_id
        .map((setting: any) => ({
          id: setting.tenant_id, // Use tenant_id instead of settings id
          name: setting.business_name,
          logo_url: setting.logo_url,
          description: setting.about_store,
          category: setting.business_category,
          points_multiplier: '1.0',
          is_active: setting.is_active,
          icon_name: setting.icon_name || 'store',
          created_at: setting.created_at,
          updated_at: setting.updated_at,
        }));

      // Combine both datasets
      const allBrands = [...(brandsData || []), ...transformedSettings];
      setBrands(allBrands);
    } catch (error) {
      console.error('Error fetching brands:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>Partner Brands</Text>
        <Text style={styles.subtitle}>
          Discover our partner merchants and start earning rewards
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        ) : brands.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Store size={48} color="#9ca3af" />
            <Text style={styles.emptyText}>No brands available yet</Text>
            <Text style={styles.emptySubtext}>Check back soon for partner brands</Text>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>All Brands</Text>
            {brands.map((brand) => {
              const IconComponent = ICON_MAP[brand.icon_name] || Store;
              return (
                <TouchableOpacity
                  key={brand.id}
                  style={styles.brandCard}
                  onPress={() => router.push(`/brands/${brand.id}`)}
                >
                  <View style={styles.brandContent}>
                    <View style={styles.iconContainer}>
                      <IconComponent size={28} color="#6366f1" />
                    </View>
                    <View style={styles.brandInfo}>
                      <Text style={styles.brandName}>{brand.name}</Text>
                      <Text style={styles.brandCategory}>{brand.category}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  section: {
    marginTop: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  brandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  brandContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandInfo: {
    flex: 1,
  },
  brandName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  brandCategory: {
    fontSize: 13,
    color: '#6b7280',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
});
