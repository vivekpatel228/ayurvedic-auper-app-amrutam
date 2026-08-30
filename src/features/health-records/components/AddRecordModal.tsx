import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { HealthRecord, HealthRecordType } from '../../../mocks/generators/healthRecordGenerator';
import { HEALTH_RECORD_TYPES } from '../../../mocks/datasets/ayurvedicData';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';

export interface AddRecordModalProps {
  visible: boolean;
  onClose: () => void;
  onAddRecord: (newRecord: HealthRecord) => void;
}

export const AddRecordModal: React.FC<AddRecordModalProps> = ({
  visible,
  onClose,
  onAddRecord,
}) => {
  const { colors, borderRadius } = useTheme();
  const { showSuccess } = useToast();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<HealthRecordType>('Lab Report');
  const [doctor, setDoctor] = useState('');
  const [clinic, setClinic] = useState('');
  const [notes, setNotes] = useState('');
  const [bp, setBp] = useState('');
  const [pulse, setPulse] = useState('');
  const [weight, setWeight] = useState('');

  const [titleError, setTitleError] = useState('');

  const handleSave = () => {
    if (!title.trim()) {
      setTitleError('Record title is required');
      return;
    }

    const newRecord: HealthRecord = {
      id: `rec_usr_${Date.now()}`,
      type,
      title: title.trim(),
      date: new Date().toISOString(),
      doctor: doctor.trim() || 'Dr. Self Reported',
      description: notes.trim() || 'Self-uploaded Ayurvedic health record.',
      tags: [type, 'Patient Uploaded', 'Holistic'],
      attachments: [
        {
          id: `att_${Date.now()}`,
          title: `${title.trim()} Document`,
          type: 'pdf',
          uri: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80',
          fileSize: '1.2 MB',
        },
      ],
      metadata: {
        clinicOrLab: clinic.trim() || 'Home Observation / Amrutam App',
        bloodPressure: bp.trim() || undefined,
        pulseRate: pulse.trim() ? `${pulse.trim()} bpm` : undefined,
        weightKg: weight ? parseFloat(weight) : undefined,
        doshaDominance: 'Tridoshic',
      },
    };

    onAddRecord(newRecord);
    showSuccess('Health record added to your timeline');
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setTitle('');
    setType('Lab Report');
    setDoctor('');
    setClinic('');
    setNotes('');
    setBp('');
    setPulse('');
    setWeight('');
    setTitleError('');
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Add Health Record">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* Record Type Selector */}
        <Text style={[styles.label, { color: colors.text }]}>Record Category</Text>
        <View style={styles.typeRow}>
          {HEALTH_RECORD_TYPES.map((t) => {
            const isSelected = type === t;
            return (
              <TouchableOpacity
                key={t}
                style={[
                  styles.typeChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                    borderRadius: borderRadius.full,
                  },
                ]}
                onPress={() => setType(t)}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Form Inputs */}
        <Input
          label="Document / Record Title *"
          placeholder="e.g., Annual Ayurvedic Wellness Assessment"
          value={title}
          onChangeText={(val) => {
            setTitle(val);
            if (val) setTitleError('');
          }}
          error={titleError}
        />

        <Input
          label="Attending Vaidya / Doctor Name"
          placeholder="e.g., Dr. Ananya Sharma, BAMS"
          value={doctor}
          onChangeText={setDoctor}
        />

        <Input
          label="Clinic / Laboratory Name"
          placeholder="e.g., Charaka Veda Diagnostic Lab"
          value={clinic}
          onChangeText={setClinic}
        />

        <Input
          label="Clinical Notes / Symptoms / Regimen"
          placeholder="Enter doctor recommendations or clinical observations..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          inputStyle={styles.textArea}
        />

        {/* Biometrics (Optional) */}
        <Text style={[styles.sectionHeading, { color: colors.text }]}>
          Biometrics & Vitals (Optional)
        </Text>

        <View style={styles.vitalsInputRow}>
          <Input
            label="Blood Pressure"
            placeholder="120/80"
            value={bp}
            onChangeText={setBp}
            style={styles.halfInput}
          />
          <Input
            label="Pulse (bpm)"
            placeholder="72"
            value={pulse}
            onChangeText={setPulse}
            keyboardType="numeric"
            style={styles.halfInput}
          />
        </View>

        <Input
          label="Weight (kg)"
          placeholder="68.5"
          value={weight}
          onChangeText={setWeight}
          keyboardType="numeric"
        />

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => {
              handleReset();
              onClose();
            }}
            style={styles.actionBtn}
          />
          <Button
            title="Save Record"
            variant="primary"
            onPress={handleSave}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  typeChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 8,
  },
  vitalsInputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 20,
    marginBottom: 12,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
});
