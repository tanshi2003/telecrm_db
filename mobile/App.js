import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

const SITE = 'https://tanshi2003.github.io/telecrm_db/';
// A new address on every launch, so the phone never shows an old cached version.
const freshSite = () => `${SITE}?app=${Date.now()}`;

const openOutside = (url) => Linking.openURL(url).catch(() => Alert.alert('Could not open', url));

export default function App() {
  const web = useRef(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState(false);
  const [source, setSource] = useState(() => ({ uri: freshSite() }));

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    });
    return () => back.remove();
  }, []);

  const retry = () => { setFailed(false); setSource({ uri: freshSite() }); };

  // TeleCRM stays in the app. Phone, email and other links open in their own apps.
  const shouldLoad = useCallback(({ url }) => {
    if (url.startsWith(SITE) || url === 'about:blank') return true;
    if (/^(https:|tel:|mailto:)/i.test(url)) openOutside(url);
    return false;
  }, []);

  // Android gives only the site's origin here, not the full address.
  const onMessage = ({ nativeEvent }) => {
    if (!nativeEvent.url?.startsWith('https://tanshi2003.github.io')) return;
    let message;
    try { message = JSON.parse(nativeEvent.data); } catch { return; }
    if (message?.type === 'call' && /^\+?\d{3,15}$/.test(message.number)) openOutside(`tel:${message.number}`);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.screen}>
        {failed ? (
          <View style={styles.center}>
            <Text style={styles.title}>TeleCRM could not load</Text>
            <Text style={styles.text}>Check your internet connection, then try again.</Text>
            <Pressable style={styles.button} onPress={retry} accessibilityRole="button">
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <WebView
            ref={web}
            source={source}
            style={styles.screen}
            originWhitelist={['*']}
            domStorageEnabled
            pullToRefreshEnabled
            setSupportMultipleWindows={false}
            startInLoadingState
            renderLoading={() => <View style={[styles.center, StyleSheet.absoluteFill]}><ActivityIndicator size="large" color="#2867D2" /></View>}
            onShouldStartLoadWithRequest={shouldLoad}
            onNavigationStateChange={(state) => { canGoBack.current = state.canGoBack; }}
            onMessage={onMessage}
            onError={() => setFailed(true)}
            onRenderProcessGone={retry}
            onContentProcessDidTerminate={retry}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#fff' },
  title: { color: '#172f50', fontSize: 20, fontWeight: '700' },
  text: { marginTop: 8, color: '#526782', fontSize: 15, textAlign: 'center' },
  button: { marginTop: 24, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 8, backgroundColor: '#2867D2' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
