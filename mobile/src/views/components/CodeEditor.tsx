import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useEditorViewModel } from '../../viewmodels/useEditorViewModel';

export default function CodeEditor() {
  const webViewRef = useRef<WebView>(null);
  const { content, language, updateContent, isConnected } = useEditorViewModel();

  // Inject a lightweight editor into the WebView
  const editorHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <style>
        body, html { margin: 0; padding: 0; height: 100%; background-color: #1e1e1e; color: #d4d4d4; }
        #editor {
          width: 100%;
          height: 100%;
          box-sizing: border-box;
          background-color: transparent;
          color: white;
          font-family: monospace;
          font-size: 14px;
          border: none;
          padding: 10px;
          outline: none;
          resize: none;
        }
      </style>
    </head>
    <body>
      <textarea id="editor" spellcheck="false"></textarea>
      
      <script>
        const editor = document.getElementById('editor');
        
        // Output changes to React Native
        editor.addEventListener('input', function(e) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'change', content: e.target.value }));
        });

        // Listen for changes from React Native
        document.addEventListener('message', function(event) {
          const data = JSON.parse(event.data);
          if (data.type === 'setContent' && editor.value !== data.content) {
            editor.value = data.content;
          }
        });
        
        // iOS compatibility
        window.addEventListener('message', function(event) {
          const data = JSON.parse(event.data);
          if (data.type === 'setContent' && editor.value !== data.content) {
            editor.value = data.content;
          }
        });
      </script>
    </body>
    </html>
  `;

  // Send content to WebView when it updates from Socket (but don't overwrite if typing)
  useEffect(() => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'setContent', content }));
    }
  }, [content]);

  // Ensure content is synced when the WebView first finishes loading
  const handleLoadEnd = () => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'setContent', content }));
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'change') {
        updateContent(data.content);
      }
    } catch (e) {
      console.error('Error parsing webview message', e);
    }
  };

  if (!isConnected) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: editorHTML }}
        style={styles.webview}
        onMessage={handleMessage}
        onLoadEnd={handleLoadEnd}
        scrollEnabled={false}
        bounces={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
  },
});
