import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Room } from '../../models/room.model';
import { Users, Code, ChevronRight } from 'lucide-react-native';

interface Props {
  room: Room;
  onPress: (room: Room) => void;
}

export default function RoomCard({ room, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(room)}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>{room.name}</Text>
        <ChevronRight color="#6b7280" size={20} />
      </View>

      <View style={styles.content}>
        <View style={styles.badge}>
          <Users color="#a78bfa" size={14} />
          <Text style={styles.badgeText}>{room._count?.members || 0} Total</Text>
        </View>
        <View style={[styles.badge, styles.onlineBadge]}>
          <View style={styles.onlineDot} />
          <Text style={[styles.badgeText, styles.onlineText]}>{room.activeCount || 0} Online</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.inviteCode}>Code: {room.inviteCode}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  content: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    gap: 6,
  },
  badgeText: {
    color: '#d1d5db',
    fontSize: 12,
    fontWeight: '600',
  },
  onlineBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: 'rgba(34, 197, 94, 0.2)',
    borderWidth: 1,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ade80',
  },
  onlineText: {
    color: '#4ade80',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#374151',
    paddingTop: 12,
  },
  inviteCode: {
    color: '#9ca3af',
    fontSize: 12,
    fontFamily: 'monospace',
  },
});
