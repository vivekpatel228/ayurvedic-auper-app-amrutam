import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNetworkStatus } from '../../core/network/useNetworkStatus';
import { useSyncQueue } from '../../core/sync/useSyncQueue';
import { useTranslation } from '../../core/i18n/i18n';

export const OfflineBanner: React.FC = () => {
  const { isConnected, state } = useNetworkStatus();
  const { pendingCount, isSyncing, triggerSync } = useSyncQueue();
  const { t } = useTranslation();

  const isOffline = !isConnected || state === 'offline';

  if (!isOffline && pendingCount === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: isOffline ? '#374151' : '#D97706',
        },
      ]}
      accessibilityRole="alert"
    >
      <View style={styles.content}>
        <Ionicons
          name={isOffline ? 'cloud-offline' : 'sync'}
          size={16}
          color="#FFFFFF"
          style={styles.icon}
        />
        <Text style={styles.text} numberOfLines={1}>
          {isOffline
            ? t('home_offlineBanner')
            : isSyncing
            ? `${t('common_syncing')} (${pendingCount})`
            : `${pendingCount} item(s) pending sync`}
        </Text>
      </View>

      {!isOffline && pendingCount > 0 && !isSyncing && (
        <TouchableOpacity
          onPress={triggerSync}
          style={styles.syncBtn}
          accessibilityRole="button"
          accessibilityLabel="Synchronize now"
        >
          <Text style={styles.syncBtnText}>{t('profile_syncNow')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  syncBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  syncBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
});
