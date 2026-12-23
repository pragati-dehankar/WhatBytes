import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
  View,
} from 'react-native';
import { Button, HelperText, Icon, IconButton, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { login, signup } from '../../../backend/authService';
import { hasFirebase } from '../../../backend/firebase';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../backend/localStore';
import { setUser } from '../store/authSlice';
import { theme } from '../theme';

export default function AuthScreen() {
  const dispatch = useDispatch();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [hidePass, setHidePass] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setError('');
    setBusy(true);
    try {
      const user = isSignup
        ? await signup(name, email, password, confirm)
        : await login(email, password);
      dispatch(setUser(user));
    } catch (err) {
      setError(err.message || 'Could not continue.');
      setBusy(false);
    }
  }

  function switchMode(signupMode) {
    setIsSignup(signupMode);
    setError('');
    setConfirm('');
  }

  function fillDemo() {
    setIsSignup(false);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.wrapper}>
            {isSignup ? (
              <View style={styles.signupWrap}>
                <IconButton
                  icon="close"
                  size={24}
                  iconColor="#1A1C29"
                  style={styles.closeBtn}
                  onPress={() => switchMode(false)}
                  disabled={busy}
                />

                <Text variant="headlineMedium" style={styles.signupTitle}>
                  Create an account
                </Text>

                <View style={styles.form}>
                  <RNTextInput
                    style={styles.filledInput}
                    placeholder="Name (optional)"
                    placeholderTextColor="#7C8094"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    editable={!busy}
                  />

                  <RNTextInput
                    style={styles.filledInput}
                    placeholder="E-mail"
                    placeholderTextColor="#7C8094"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    editable={!busy}
                  />

                  <View style={styles.filledInputRow}>
                    <RNTextInput
                      style={styles.flexInput}
                      placeholder="Password"
                      placeholderTextColor="#7C8094"
                      value={password}
                      onChangeText={setPassword}
                      autoCapitalize="none"
                      secureTextEntry={hidePass}
                      editable={!busy}
                    />
                    <Pressable onPress={() => setHidePass((v) => !v)} hitSlop={8}>
                      <Icon
                        source={hidePass ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color="#6B7085"
                      />
                    </Pressable>
                  </View>

                  <RNTextInput
                    style={styles.filledInput}
                    placeholder="Repeat Password"
                    placeholderTextColor="#7C8094"
                    value={confirm}
                    onChangeText={setConfirm}
                    autoCapitalize="none"
                    secureTextEntry={hidePass}
                    editable={!busy}
                    onSubmitEditing={onSubmit}
                  />

                  {error ? (
                    <HelperText type="error" padding="none">
                      {error}
                    </HelperText>
                  ) : null}

                  <Button
                    mode="contained"
                    onPress={onSubmit}
                    loading={busy}
                    disabled={busy}
                    style={styles.primaryBtn}
                    contentStyle={styles.primaryBtnPad}
                    labelStyle={styles.primaryBtnLabel}
                  >
                    Sign Up
                  </Button>

                  <Pressable
                    onPress={() => switchMode(false)}
                    disabled={busy}
                    style={styles.switchLink}
                  >
                    <Text variant="bodyMedium" style={styles.switchText}>
                      Already have an account?{' '}
                      <Text style={styles.switchBold}>Log In</Text>
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.loginWrap}>
                <View style={styles.loginHeader}>
                  <Text variant="headlineLarge" style={styles.loginTitle}>
                    Login
                  </Text>
                  <Text variant="bodyMedium" style={styles.loginSubtitle}>
                    Sign in to your account to continue
                  </Text>
                </View>

                <View style={styles.form}>
                  <View style={styles.fieldGroup}>
                    <Text variant="labelLarge" style={styles.label}>
                      E-Mail
                    </Text>
                    <RNTextInput
                      style={styles.outlinedInput}
                      placeholder="Enter your e-mail"
                      placeholderTextColor="#7C8094"
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="email-address"
                      editable={!busy}
                    />
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text variant="labelLarge" style={styles.label}>
                      Password
                    </Text>
                    <View style={styles.outlinedInputRow}>
                      <RNTextInput
                        style={styles.flexInput}
                        placeholder="Enter your password"
                        placeholderTextColor="#7C8094"
                        value={password}
                        onChangeText={setPassword}
                        autoCapitalize="none"
                        secureTextEntry={hidePass}
                        editable={!busy}
                        onSubmitEditing={onSubmit}
                      />
                      <Pressable onPress={() => setHidePass((v) => !v)} hitSlop={8}>
                        <Icon
                          source={hidePass ? 'eye-off-outline' : 'eye-outline'}
                          size={20}
                          color="#6B7085"
                        />
                      </Pressable>
                    </View>
                  </View>

                  {error ? (
                    <HelperText type="error" padding="none">
                      {error}
                    </HelperText>
                  ) : null}

                  <Button
                    mode="contained"
                    onPress={onSubmit}
                    loading={busy}
                    disabled={busy}
                    style={styles.primaryBtn}
                    contentStyle={styles.primaryBtnPad}
                    labelStyle={styles.primaryBtnLabel}
                  >
                    Login
                  </Button>

                  <Pressable
                    onPress={() => switchMode(true)}
                    disabled={busy}
                    style={styles.switchLink}
                  >
                    <Text variant="bodyMedium" style={styles.switchText}>
                      New here? <Text style={styles.switchBold}>Create an account</Text>
                    </Text>
                  </Pressable>
                </View>

                {!hasFirebase ? (
                  <View style={styles.demoBox}>
                    <View style={styles.demoInfo}>
                      <Text variant="labelSmall" style={styles.demoTitle}>
                        Local SQLite demo account
                      </Text>
                      <Text variant="bodySmall" style={styles.demoCreds}>
                        {DEMO_EMAIL} / {DEMO_PASSWORD}
                      </Text>
                    </View>
                    <Button
                      mode="outlined"
                      compact
                      onPress={fillDemo}
                      disabled={busy}
                      style={styles.demoBtn}
                    >
                      Fill
                    </Button>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  wrapper: {
    width: '100%',
    maxWidth: 400,
  },
  loginWrap: {
    gap: 28,
  },
  loginHeader: {
    alignItems: 'center',
    gap: 8,
  },
  loginTitle: {
    fontWeight: '700',
    color: '#1A1C29',
  },
  loginSubtitle: {
    color: '#5F6377',
    textAlign: 'center',
  },
  signupWrap: {
    gap: 18,
  },
  closeBtn: {
    marginLeft: -10,
    alignSelf: 'flex-start',
  },
  signupTitle: {
    fontWeight: '700',
    color: '#1A1C29',
    marginBottom: 4,
  },
  form: {
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    color: '#434659',
    fontWeight: '500',
  },
  outlinedInput: {
    height: 50,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#1A1C29',
    backgroundColor: '#FFFFFF',
  },
  outlinedInputRow: {
    height: 50,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  filledInput: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#1A1C29',
    backgroundColor: '#F5F6FA',
  },
  filledInputRow: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F6FA',
    gap: 8,
  },
  flexInput: {
    flex: 1,
    fontSize: 15,
    color: '#1A1C29',
    height: '100%',
  },
  primaryBtn: {
    marginTop: 6,
    borderRadius: 12,
  },
  primaryBtnPad: {
    height: 50,
  },
  primaryBtnLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  switchLink: {
    alignItems: 'center',
    marginTop: 6,
  },
  switchText: {
    color: '#5F6377',
  },
  switchBold: {
    color: theme.colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  demoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F5F6FA',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    gap: 10,
  },
  demoInfo: {
    flex: 1,
    gap: 2,
  },
  demoTitle: {
    color: '#6B7085',
  },
  demoCreds: {
    color: '#1A1C29',
    fontWeight: '600',
  },
  demoBtn: {
    borderRadius: 10,
    borderColor: theme.colors.primary,
  },
});
