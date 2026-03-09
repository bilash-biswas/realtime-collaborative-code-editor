import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Modal, TextInput } from 'react-native';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';
import { useRoomViewModel } from '../viewmodels/useRoomViewModel';
import RoomCard from './components/RoomCard';
import { Plus, Search, LogOut } from 'lucide-react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

export default function DashboardScreen({ navigation }: Props) {
  const { user, logout } = useAuthViewModel();
  const { rooms, isLoading, fetchRooms, createRoom, joinRoom } = useRoomViewModel();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleCreateRoom = async () => {
    if (!newRoomName.trim()) return;
    const room = await createRoom(newRoomName);
    if (room) {
      setIsCreateModalOpen(false);
      setNewRoomName('');
      navigation.navigate('Room', { roomId: room.id });
    }
  };

  const handleJoinRoom = async () => {
    if (!inviteCode.trim()) return;
    const room = await joinRoom(inviteCode);
    if (room) {
      setIsJoinModalOpen(false);
      setInviteCode('');
      navigation.navigate('Room', { roomId: room.id });
    }
  };

  const openRoom = (room: any) => {
    navigation.navigate('Room', { roomId: room.id });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <LogOut color="#ef4444" size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionBtn, styles.createBtn]} onPress={() => setIsCreateModalOpen(true)}>
          <Plus color="#fff" size={20} />
          <Text style={styles.actionText}>Create Room</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.joinBtn]} onPress={() => setIsJoinModalOpen(true)}>
          <Search color="#fff" size={20} />
          <Text style={styles.actionText}>Join Room</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Your Rooms</Text>

      {isLoading && rooms.length === 0 ? (
        <ActivityIndicator size="large" color="#7c3aed" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <RoomCard room={item} onPress={openRoom} />}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>You haven't joined any rooms yet.</Text>
          }
          refreshing={isLoading}
          onRefresh={fetchRooms}
        />
      )}

      {/* Create Room Modal */}
      <Modal visible={isCreateModalOpen} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New Room</Text>
            <TextInput
              style={styles.input}
              placeholder="Room Name"
              placeholderTextColor="#9ca3af"
              value={newRoomName}
              onChangeText={setNewRoomName}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setIsCreateModalOpen(false)}>
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnSubmit} onPress={handleCreateRoom}>
                <Text style={styles.btnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Join Room Modal */}
      <Modal visible={isJoinModalOpen} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Join Room</Text>
            <TextInput
              style={styles.input}
              placeholder="Invite Code (e.g. ABC-123)"
              placeholderTextColor="#9ca3af"
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="characters"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setIsJoinModalOpen(false)}>
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnSubmit} onPress={handleJoinRoom}>
                <Text style={styles.btnText}>Join</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    color: '#9ca3af',
    fontSize: 14,
  },
  userName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  logoutBtn: {
    padding: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  createBtn: {
    backgroundColor: '#7c3aed',
  },
  joinBtn: {
    backgroundColor: '#374151',
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  emptyText: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 40,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#111827',
    color: '#fff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtnCancel: {
    flex: 1,
    padding: 14,
    backgroundColor: '#374151',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalBtnSubmit: {
    flex: 1,
    padding: 14,
    backgroundColor: '#7c3aed',
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
