import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useEditorViewModel } from '../viewmodels/useEditorViewModel';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Play } from 'lucide-react-native';
import CodeEditor from './components/CodeEditor';
import ChatPanel from './components/ChatPanel';
import { useChatViewModel } from '../viewmodels/useChatViewModel';
import { api } from '../services/api.service';

type Props = {
  route: any;
  navigation: NativeStackNavigationProp<any>;
};

export default function RoomScreen({ route, navigation }: Props) {
  const { roomId } = route.params;
  const { connectToRoom, disconnectFromRoom, isConnected, isExecuting, executionResult, content, language } = useEditorViewModel();
  const { initChatListeners, clearChat } = useChatViewModel();
  const [activeTab, setActiveTab] = useState<'editor' | 'output' | 'chat'>('editor');

  useEffect(() => {
    connectToRoom(roomId).then(() => {
      initChatListeners();
    });
    return () => {
      clearChat();
      disconnectFromRoom();
    };
  }, [roomId, connectToRoom, disconnectFromRoom, initChatListeners, clearChat]);

  const handleRunCode = async () => {
    setActiveTab('output');
    try {
      // The socket broadcast handles the isExecuting and executionResult state natively
      await api.post('/execution/run', {
        roomId,
        code: content,
        language: language,
      });
    } catch (error) {
      console.error('Failed to trigger execution', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#fff" size={24} />
          <Text style={styles.backText}>Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.runBtn, isExecuting && styles.runBtnDisabled]}
          onPress={handleRunCode}
          disabled={isExecuting || !isConnected}
        >
          {isExecuting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Play color="#fff" size={16} />
              <Text style={styles.runText}>Run</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'editor' && styles.activeTab]}
          onPress={() => setActiveTab('editor')}
        >
          <Text style={[styles.tabText, activeTab === 'editor' && styles.activeTabText]}>Editor</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'output' && styles.activeTab]}
          onPress={() => setActiveTab('output')}
        >
          <Text style={[styles.tabText, activeTab === 'output' && styles.activeTabText]}>Output</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'chat' && styles.activeTab]}
          onPress={() => setActiveTab('chat')}
        >
          <Text style={[styles.tabText, activeTab === 'chat' && styles.activeTabText]}>Chat</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'editor' && <CodeEditor />}

        {activeTab === 'chat' && <ChatPanel roomId={roomId} />}

        {activeTab === 'output' && (
          <View style={styles.outputContainer}>
            {isExecuting ? (
              <Text style={styles.executingText}>Executing code...</Text>
            ) : executionResult ? (
              <Text style={[styles.outputText, executionResult.exitCode !== 0 && styles.errorText]}>
                {executionResult.stdout || executionResult.stderr || 'No output'}
              </Text>
            ) : (
              <Text style={styles.emptyOutputText}>Run the code to see output here.</Text>
            )}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 4,
  },
  runBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10b981', // emerald-500
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  runBtnDisabled: {
    opacity: 0.5,
  },
  runText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#7c3aed',
  },
  tabText: {
    color: '#9ca3af',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#7c3aed',
  },
  content: {
    flex: 1,
  },
  outputContainer: {
    flex: 1,
    backgroundColor: '#000',
    padding: 16,
  },
  outputText: {
    color: '#10b981',
    fontFamily: 'monospace',
  },
  errorText: {
    color: '#ef4444',
  },
  executingText: {
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  emptyOutputText: {
    color: '#4b5563',
    textAlign: 'center',
    marginTop: 40,
  },
});
