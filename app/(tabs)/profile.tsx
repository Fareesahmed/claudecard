import { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase, UserProfile } from '@/lib/supabase';
import { AuthContext } from '@/components/AuthContext';
import { LogOut, Edit2, Save, X, Mail, Phone, User, UserPlus, HelpCircle, Send } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedPhone, setEditedPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [submittingSupport, setSubmittingSupport] = useState(false);
  const [supportSuccess, setSupportSuccess] = useState(false);
  const { session, signOut } = useContext(AuthContext);
  const insets = Platform.OS === 'web' ? { bottom: 0, top: 0, left: 0, right: 0 } : useSafeAreaInsets();
  const router = useRouter();

  const fetchProfile = async () => {
    if (!session?.user?.email) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_profile_view')
        .select('*')
        .eq('email', session.user.email)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
      setEditedName(data?.name || '');
      setEditedPhone(data?.phone || '');
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [session]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error: any) {
      console.error('Sign out error:', error);
      Alert.alert('Error', error.message || 'Failed to sign out');
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('flutter')
        .update({
          name: editedName,
          phone: editedPhone,
        })
        .eq('id', profile.id);

      if (error) throw error;

      setProfile({ ...profile, name: editedName, phone: editedPhone });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSupportSubmit = async () => {
    console.log('=== handleSupportSubmit called ===');
    if (!supportSubject.trim() || !supportMessage.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    console.log('Setting submitting to true');
    setSubmittingSupport(true);

    try {
      console.log('About to insert into support_tickets');
      const insertData = {
        user_id: session?.user?.id,
        email: session?.user?.email || '',
        phone: profile?.phone || null,
        subject: supportSubject.trim(),
        message: supportMessage.trim(),
      };
      console.log('Insert data:', insertData);

      const { data, error } = await supabase
        .from('support_tickets')
        .insert(insertData)
        .select();

      console.log('Insert response - data:', data, 'error:', error);

      if (error) {
        console.error('Insert error:', error);
        setSubmittingSupport(false);
        Alert.alert('Error', error.message || 'Failed to submit support ticket');
        return;
      }

      console.log('Ticket submitted successfully, setting states');
      setSubmittingSupport(false);
      console.log('Set submitting to false');
      setSupportSuccess(true);
      console.log('Set success to true');

      setTimeout(() => {
        console.log('Auto-closing modal');
        setShowSupportModal(false);
        setSupportSubject('');
        setSupportMessage('');
        setSupportSuccess(false);
      }, 3000);
    } catch (error: any) {
      console.error('Caught error:', error);
      setSubmittingSupport(false);
      Alert.alert('Error', error.message || 'Failed to submit support ticket');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Text style={styles.title}>Profile</Text>
        </View>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        >
          <View style={styles.guestCard}>
            <View style={styles.guestIconContainer}>
              <UserPlus size={48} color="#6366f1" />
            </View>
            <Text style={styles.guestTitle}>Sign in to view your profile</Text>
            <Text style={styles.guestDescription}>
              Create an account or sign in to manage your profile, view your points, and track your rewards.
            </Text>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() => router.push('/auth/login')}
            >
              <Text style={styles.guestButtonText}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.guestButtonSecondary}
              onPress={() => router.push('/auth/signup')}
            >
              <Text style={styles.guestButtonSecondaryText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>Profile</Text>
        {!isEditing && (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(true)}
          >
            <Edit2 size={20} color="#6366f1" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <User size={32} color="#6366f1" />
            </View>
          </View>

          {isEditing ? (
            <View style={styles.editForm}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Full Name</Text>
                <View style={styles.inputContainer}>
                  <User size={18} color="#9ca3af" />
                  <TextInput
                    style={styles.input}
                    value={editedName}
                    onChangeText={setEditedName}
                    placeholder="Enter your name"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Phone</Text>
                <View style={styles.inputContainer}>
                  <Phone size={18} color="#9ca3af" />
                  <TextInput
                    style={styles.input}
                    value={editedPhone}
                    onChangeText={setEditedPhone}
                    placeholder="Enter your phone"
                    placeholderTextColor="#9ca3af"
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Save size={18} color="#fff" />
                      <Text style={styles.buttonText}>Save Changes</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setIsEditing(false);
                    setEditedName(profile?.name || '');
                    setEditedPhone(profile?.phone || '');
                  }}
                  disabled={saving}
                >
                  <X size={18} color="#6b7280" />
                  <Text style={[styles.buttonText, { color: '#6b7280' }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.infoContainer}>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <User size={18} color="#6366f1" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Full Name</Text>
                  <Text style={styles.infoValue}>{profile?.name || 'Not set'}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Mail size={18} color="#6366f1" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoValue}>{profile?.email}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Phone size={18} color="#6366f1" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>{profile?.phone || 'Not set'}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.supportButton}
            onPress={() => setShowSupportModal(true)}
          >
            <HelpCircle size={20} color="#6366f1" />
            <Text style={styles.supportButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <LogOut size={20} color="#ef4444" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>LoyaleCard v1.0.0</Text>
        </View>
      </ScrollView>

      <Modal
        visible={showSupportModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSupportModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Contact Support</Text>
              <TouchableOpacity
                onPress={() => setShowSupportModal(false)}
                style={styles.modalCloseButton}
              >
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Debug text - remove after testing */}
            <Text style={{fontSize: 10, padding: 5, textAlign: 'center', color: '#666'}}>
              Success: {supportSuccess ? 'true' : 'false'} | Submitting: {submittingSupport ? 'true' : 'false'}
            </Text>

            <ScrollView style={styles.modalBody}>
              {supportSuccess ? (
                <View style={styles.successContainer}>
                  <View style={styles.successIcon}>
                    <Send size={48} color="#10b981" />
                  </View>
                  <Text style={styles.successTitle}>Ticket Submitted!</Text>
                  <Text style={styles.successMessage}>
                    Your support ticket has been submitted successfully. We will get back to you shortly via email or phone.
                  </Text>
                </View>
              ) : (
                <>
                  <View style={styles.formGroup}>
                    <Text style={styles.label}>Contact Email</Text>
                    <View style={styles.readOnlyField}>
                      <Mail size={16} color="#6b7280" />
                      <Text style={styles.readOnlyText}>{session?.user?.email}</Text>
                    </View>
                  </View>

                  {profile?.phone && (
                    <View style={styles.formGroup}>
                      <Text style={styles.label}>Contact Phone</Text>
                      <View style={styles.readOnlyField}>
                        <Phone size={16} color="#6b7280" />
                        <Text style={styles.readOnlyText}>{profile.phone}</Text>
                      </View>
                    </View>
                  )}

                  <View style={styles.formGroup}>
                    <Text style={styles.label}>Subject</Text>
                    <TextInput
                      style={styles.modalInput}
                      value={supportSubject}
                      onChangeText={setSupportSubject}
                      placeholder="Brief description of your issue"
                      placeholderTextColor="#9ca3af"
                      editable={!submittingSupport}
                    />
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={styles.label}>Message</Text>
                    <TextInput
                      style={[styles.modalInput, styles.modalTextArea]}
                      value={supportMessage}
                      onChangeText={setSupportMessage}
                      placeholder="Describe your issue in detail..."
                      placeholderTextColor="#9ca3af"
                      multiline
                      numberOfLines={6}
                      textAlignVertical="top"
                      editable={!submittingSupport}
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.submitButton, submittingSupport && styles.submitButtonDisabled]}
                    onPress={handleSupportSubmit}
                    disabled={submittingSupport}
                  >
                    {submittingSupport ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Send size={18} color="#fff" />
                        <Text style={styles.submitButtonText}>Submit Ticket</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    paddingTop: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  editButton: {
    padding: 8,
  },
  profileCard: {
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    gap: 0,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    color: '#1f2937',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  editForm: {
    gap: 16,
  },
  formGroup: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1f2937',
  },
  buttonGroup: {
    marginTop: 8,
    gap: 10,
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
  },
  saveButton: {
    backgroundColor: '#6366f1',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  section: {
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  guestCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  guestIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  guestDescription: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  guestButton: {
    width: '100%',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  guestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  guestButtonSecondary: {
    width: '100%',
    backgroundColor: '#f3f4f6',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  guestButtonSecondaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  supportButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  modalInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1f2937',
  },
  modalTextArea: {
    minHeight: 120,
    paddingTop: 12,
  },
  readOnlyField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  readOnlyText: {
    flex: 1,
    fontSize: 15,
    color: '#6b7280',
  },
  submitButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 8,
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});
