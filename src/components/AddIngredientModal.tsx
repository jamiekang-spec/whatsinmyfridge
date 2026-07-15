import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import TextField from './TextField';
import Button from './Button';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: { name: string; quantity: number; unit: string; expiresOn: string | null }) => Promise<void>;
};

export default function AddIngredientModal({ visible, onClose, onSubmit }: Props) {
  const { colors, spacing, radius, typography } = useTheme();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('');
  const [expiresOn, setExpiresOn] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setName('');
    setQuantity('1');
    setUnit('');
    setExpiresOn('');
    setError(null);
  };

  const handleSubmit = async () => {
    const parsedQuantity = Number(quantity);
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
      setError('Quantity must be a positive number');
      return;
    }
    if (expiresOn && Number.isNaN(Date.parse(expiresOn))) {
      setError('Expiration date must be in YYYY-MM-DD format');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        quantity: parsedQuantity,
        unit: unit.trim(),
        expiresOn: expiresOn.trim() || null,
      });
      reset();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.4)' }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ width: '100%' }}
        >
          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.background, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg },
            ]}
          >
            <Text style={[typography.title, { color: colors.textPrimary, marginBottom: spacing.md }]}>
              Add ingredient
            </Text>

            <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Spinach" />
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <TextField
                  label="Quantity"
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="numeric"
                  placeholder="1"
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextField label="Unit (optional)" value={unit} onChangeText={setUnit} placeholder="e.g. oz, cups, each" />
              </View>
            </View>
            <TextField
              label="Expires on (optional)"
              value={expiresOn}
              onChangeText={setExpiresOn}
              placeholder="YYYY-MM-DD"
            />

            {error ? (
              <Text style={[typography.caption, { color: colors.danger, marginBottom: spacing.md }]}>{error}</Text>
            ) : null}

            <Button title="Add to fridge" onPress={handleSubmit} loading={submitting} />
            <Button
              title="Cancel"
              variant="secondary"
              onPress={() => {
                reset();
                onClose();
              }}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
  },
});
