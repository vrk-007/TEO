// src/screens/LoginScreen.tsx

import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors'; 
import { GradientText } from '../components/GradientText';
import { useNavigation } from '@react-navigation/native'; 

export default function LoginScreen() {
  const navigation = useNavigation<any>(); 
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');

  const handleLogin = () => {
    // Navigate to Dashboard
    navigation.replace('Dashboard'); 
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient
        colors={Colors.backgroundGradient as any}
        style={styles.background}
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.contentContainer}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <Text style={styles.title}>THE EFFORT</Text>
            <GradientText style={styles.title}>
              OPTIMIZER
            </GradientText>
            <Text style={styles.subtitle}>STUDENT REGISTRATION</Text>
          </View>

          <View style={styles.formContainer}>
            
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>FULL NAME</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Varad Kulkarni"
                placeholderTextColor={Colors.glass.subtext}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.label}>EMAIL ID</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: student@example.com"
                placeholderTextColor={Colors.glass.subtext}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.label}>PASSWORD</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.glass.subtext}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.label}>MOBILE NO.</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 98765 43210"
                placeholderTextColor={Colors.glass.subtext}
                value={mobile}
                onChangeText={setMobile}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>

            <TouchableOpacity 
              style={styles.buttonShadow}
              onPress={handleLogin}
            >
              <LinearGradient
                colors={Colors.gradients.gold as any}
                style={styles.loginButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.loginButtonText}>START PILOT ACCESS</Text>
              </LinearGradient>
            </TouchableOpacity>

          </View>

          <Text style={styles.footerText}>By joining, you agree to the War Room Protocol.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  contentContainer: { flex: 1, padding: 24, justifyContent: 'center' },
  header: { marginTop: 60, marginBottom: 30, alignItems: 'center' },
  title: { fontSize: 32, fontWeight: '900', color: Colors.glass.text, letterSpacing: 1, textAlign: 'center' },
  subtitle: { marginTop: 8, fontSize: 12, color: Colors.glass.subtext, letterSpacing: 3, fontWeight: '600' },
  formContainer: { gap: 20 },
  inputWrapper: { gap: 8 },
  label: { color: Colors.accent.gold, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginLeft: 4 },
  input: { backgroundColor: Colors.glass.background, borderColor: Colors.glass.border, borderWidth: 1, borderRadius: 12, padding: 16, color: Colors.glass.text, fontSize: 16, fontWeight: '500' },
  buttonShadow: { marginTop: 20, shadowColor: Colors.accent.orange, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8, marginBottom: 40 },
  loginButton: { padding: 18, borderRadius: 12, alignItems: 'center' },
  loginButtonText: { color: '#0a0502', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  footerText: { alignSelf: 'center', color: Colors.glass.subtext, fontSize: 10, opacity: 0.5, marginBottom: 20 }
});