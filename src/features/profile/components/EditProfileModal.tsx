import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Avatar } from '../../../components/ui/Avatar';
import { UserProfile, mockDefaultUser } from '../../../app/store/authSlice';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';

export interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onSave: (updated: Partial<UserProfile>) => void;
}

const DOSHA_OPTIONS: ('Pitta-Vata' | 'Vata-Kapha' | 'Kapha-Pitta' | 'Tridoshic')[] = [
  'Pitta-Vata',
  'Vata-Kapha',
  'Kapha-Pitta',
  'Tridoshic',
];

const GENDER_OPTIONS: ('Female' | 'Male' | 'Other')[] = ['Female', 'Male', 'Other'];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  visible,
  onClose,
  user,
  onSave,
}) => {
  const { colors, borderRadius } = useTheme();
  const { showSuccess } = useToast();

  const activeUser = user || mockDefaultUser;

  const [name, setName] = useState(activeUser.name || 'Vivek Patel');
  const [phone, setPhone] = useState(activeUser.phone || '+91 98765 43210');
  const [email, setEmail] = useState(activeUser.email || 'vivek.patel@amrutam.co.in');
  const [city, setCity] = useState(activeUser.city || 'Ahmedabad, Gujarat');
  const [age, setAge] = useState(activeUser.age ? String(activeUser.age) : '28');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Other'>(activeUser.gender || 'Male');
  const [dosha, setDosha] = useState<'Pitta-Vata' | 'Vata-Kapha' | 'Kapha-Pitta' | 'Tridoshic'>(
    activeUser.dosha || 'Pitta-Vata'
  );

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    const current = user || mockDefaultUser;
    setName(current.name || 'Vivek Patel');
    setPhone(current.phone || '+91 98765 43210');
    setEmail(current.email || 'vivek.patel@amrutam.co.in');
    setCity(current.city || 'Ahmedabad, Gujarat');
    setAge(current.age ? String(current.age) : '28');
    setGender(current.gender || 'Male');
    setDosha(current.dosha || 'Pitta-Vata');
  }, [user, visible]);

  const handleSave = () => {
    if (!name.trim()) {
      setNameError('Full name is required');
      return;
    }
    if (!phone.trim()) {
      setPhoneError('Contact number is required');
      return;
    }

    onSave({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city: city.trim(),
      age: parseInt(age, 10) || 28,
      gender,
      dosha,
    });

    showSuccess('Profile updated successfully');
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Edit Profile">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Avatar Preview */}
          <View style={styles.avatarRow}>
            <Avatar uri={user?.avatar} name={name || 'User'} size={72} />
            <View style={styles.avatarMeta}>
              <Text style={[styles.avatarName, { color: colors.text }]}>{name || 'Patient Profile'}</Text>
              <Text style={[styles.avatarSub, { color: colors.textMuted }]}>
                Dosha Constitution: {dosha}
              </Text>
            </View>
          </View>

          {/* Full Name */}
          <Input
            label="Full Name"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (nameError) setNameError('');
            }}
            placeholder="Enter your full name"
            error={nameError}
            leftIcon={<Ionicons name="person-outline" size={18} color={colors.textMuted} />}
          />

          {/* Phone Number */}
          <Input
            label="Phone Number"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (phoneError) setPhoneError('');
            }}
            placeholder="+91 98765 43210"
            keyboardType="phone-pad"
            error={phoneError}
            leftIcon={<Ionicons name="call-outline" size={18} color={colors.textMuted} />}
          />

          {/* Email Address */}
          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textMuted} />}
          />

          {/* City / Location */}
          <Input
            label="City / Location"
            value={city}
            onChangeText={setCity}
            placeholder="e.g. Bengaluru, Karnataka"
            leftIcon={<Ionicons name="location-outline" size={18} color={colors.textMuted} />}
          />

          {/* Age */}
          <Input
            label="Age (Years)"
            value={age}
            onChangeText={setAge}
            placeholder="e.g. 29"
            keyboardType="numeric"
            leftIcon={<Ionicons name="calendar-outline" size={18} color={colors.textMuted} />}
          />

          {/* Gender Selection */}
          <Text style={[styles.label, { color: colors.text }]}>Gender</Text>
          <View style={styles.pillsRow}>
            {GENDER_OPTIONS.map((g) => {
              const isSelected = gender === g;
              return (
                <TouchableOpacity
                  key={g}
                  style={[
                    styles.pillBtn,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                      borderColor: isSelected ? colors.primary : colors.borderSubtle,
                    },
                  ]}
                  onPress={() => setGender(g)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {g}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Dosha Dominance Selection */}
          <Text style={[styles.label, { color: colors.text, marginTop: 14 }]}>
            Ayurvedic Dosha Dominance
          </Text>
          <View style={styles.pillsRow}>
            {DOSHA_OPTIONS.map((d) => {
              const isSelected = dosha === d;
              return (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.pillBtn,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                      borderColor: isSelected ? colors.primary : colors.borderSubtle,
                    },
                  ]}
                  onPress={() => setDosha(d)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionBtnsRow}>
            <Button
              title="Save Changes"
              variant="primary"
              size="md"
              onPress={handleSave}
              leftIcon={<Ionicons name="checkmark-outline" size={18} color="#FFFFFF" />}
              style={styles.saveBtn}
            />

            <Button
              title="Cancel"
              variant="outline"
              size="md"
              onPress={onClose}
              style={styles.cancelBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: 10,
    paddingBottom: 24,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  avatarMeta: {
    marginLeft: 14,
    flex: 1,
  },
  avatarName: {
    fontSize: 16,
    fontWeight: '700',
  },
  avatarSub: {
    fontSize: 12,
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  pillBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionBtnsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  saveBtn: {
    flex: 2,
  },
  cancelBtn: {
    flex: 1,
  },
});
