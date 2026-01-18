// // src/screens/student/Dashboard.tsx

// import React from 'react';
// import { View, Text, StyleSheet } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Colors } from '../../constants/Colors';
// import { GradientText } from '../../components/GradientText';

// export default function Dashboard() {
//   return (
//     <View style={styles.container}>
//       <LinearGradient
//         colors={Colors.backgroundGradient as any}
//         style={styles.background}
//       />
//       <View style={styles.content}>
//         <GradientText style={styles.title}>WAR ROOM</GradientText>
//         <Text style={styles.subtitle}>Welcome to the Pilot</Text>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#000' },
//   background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
//   content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   title: { fontSize: 32, fontWeight: '900', letterSpacing: 2 },
//   subtitle: { color: Colors.glass.subtext, marginTop: 10, fontSize: 16 }
// });
























// import React from 'react';
// import { 
//   View, 
//   Text, 
//   StyleSheet, 
//   ScrollView, 
//   TouchableOpacity, 
//   StatusBar,
//   Dimensions,
//   Platform
// } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Feather } from '@expo/vector-icons';
// import { Colors } from '../../constants/Colors';
// import { GradientText } from '../../components/GradientText';
// import { useNavigation } from '@react-navigation/native';

// const { width } = Dimensions.get('window');

// export default function Dashboard() {
//   const navigation = useNavigation<any>();

//   // Mock Data for the Schedule
//   const schedule = [
//     { id: 1, title: 'History', type: 'Study', time: '17:00 - 18:00', duration: '1 hr', icon: 'book', color: Colors.accent.orange },
//     { id: 2, title: 'Short Break', type: 'Break', time: '18:00 - 18:05', duration: '5 min', icon: 'coffee', color: '#a8a29e' },
//     { id: 3, title: 'Physics', type: 'Study', time: '18:05 - 19:05', duration: '1 hr', icon: 'zap', color: Colors.accent.blue },
//     { id: 4, title: 'Exercise', type: 'Health', time: '19:10 - 19:40', duration: '30 min', icon: 'activity', color: Colors.accent.emerald },
//   ];

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" />

//       {/* Background */}
//       <LinearGradient
//         colors={Colors.backgroundGradient as any}
//         style={styles.background}
//       />

//       {/* Main Scrollable Area */}
//       <ScrollView 
//         showsVerticalScrollIndicator={false} 
//         contentContainerStyle={styles.scrollContent}
//       >

//         {/* 1. HEADER SECTION */}
//         <View style={styles.header}>
//           <View>
//             <GradientText style={styles.headerTitle}>THE EFFORT</GradientText>
//             <Text style={styles.headerSubtitle}>War Room Dashboard • JEE 2026</Text>
//           </View>
//           <TouchableOpacity 
//             style={styles.logoutButton}
//             onPress={() => navigation.replace('Login')}
//           >
//             <Feather name="log-out" size={14} color={Colors.accent.gold} />
//             <Text style={styles.logoutText}>EXIT</Text>
//           </TouchableOpacity>
//         </View>

//         {/* 2. CIRCULAR PROGRESS SECTION (The "Rookie" Ring) */}
//         <View style={styles.ringContainer}>
//           <View style={styles.outerRing}>
//             <View style={styles.innerRing}>
//               <Text style={styles.ringLabel}>ROOKIE</Text>
//               <Text style={styles.ringValue}>0.0</Text>
//               <Text style={styles.ringSub}>/ 100 HOURS</Text>
//             </View>
//           </View>

//           <View style={styles.streakBadge}>
//             <Feather name={'fire' as any} size={16} color={Colors.accent.orange} />
//             <Text style={styles.streakText}>1 Day Streak</Text>
//           </View>
//         </View>

//         {/* 3. STATS CARDS (Vertical Stack) */}
//         <View style={styles.statsContainer}>

//           {/* Card A: Deep Work */}
//           <View style={styles.glassCard}>
//             <View style={styles.cardHeader}>
//               <Feather name={'trophy' as any} size={20} color={Colors.accent.gold} />
//               <Text style={styles.cardValue}>0.0</Text>
//             </View>
//             <Text style={styles.cardTitle}>Total Deep Work Hours</Text>
//             <Text style={styles.cardSub}>100.0 hours to Hell Week completion</Text>
//           </View>

//           {/* Card B: Streak */}
//           <View style={styles.glassCard}>
//             <View style={styles.cardHeader}>
//               <Feather name={'fire' as any} size={20} color={Colors.accent.orange} />
//               <Text style={styles.cardValue}>1</Text>
//             </View>
//             <Text style={styles.cardTitle}>Day Streak</Text>
//             <Text style={styles.cardSub}>Don't break the chain!</Text>
//           </View>

//           {/* Card C: Doubts */}
//           <View style={styles.glassCard}>
//             <View style={styles.cardHeader}>
//               <Feather name={'flag' as any} size={20} color={Colors.accent.red} />
//               <Text style={styles.cardValue}>0</Text>
//             </View>
//             <Text style={styles.cardTitle}>Doubts Flagged</Text>
//             <Text style={styles.cardSub}>Avg Velocity: 5142.86 Q/hr</Text>
//           </View>

//         </View>

//         {/* 4. SCHEDULE SECTION (Horizontal Scroll) */}
//         <View style={styles.scheduleSection}>
//           <View style={styles.sectionHeader}>
//             <Feather name="clock" size={18} color={Colors.accent.gold} />
//             <Text style={styles.sectionTitle}>Today's Schedule</Text>
//           </View>

//           {/* FIXED SCROLLING HERE */}
//           <ScrollView 
//             horizontal 
//             showsHorizontalScrollIndicator={false} 
//             contentContainerStyle={styles.horizontalScrollContent}
//             style={styles.horizontalScrollWrapper}
//           >
//             {schedule.map((item) => (
//               <View key={item.id} style={styles.scheduleCard}>
//                 <View style={styles.scheduleHeader}>
//                   {/* Using 'any' for icon name type safety */}
//                   <Feather name={item.icon as any} size={14} color={item.color} />
//                   <Text style={styles.scheduleTime}>{item.time}</Text>
//                 </View>
//                 <View style={styles.scheduleBody}>
//                   <Text style={styles.scheduleTitle}>{item.type}: {item.title}</Text>
//                   <Text style={styles.scheduleSub}>Deep work session</Text>
//                 </View>
//                 <Text style={styles.scheduleDuration}>{item.duration}</Text>
//               </View>
//             ))}
//           </ScrollView>
//         </View>

//         <View style={{ height: 40 }} /> 
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#000' },
//   background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
//   scrollContent: { padding: 20, paddingTop: 60 },

//   // Header
//   header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 30 },
//   headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: 0.5 },
//   headerSubtitle: { color: Colors.glass.subtext, fontSize: 10, marginTop: 4, letterSpacing: 1 },
//   logoutButton: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     backgroundColor: 'rgba(251, 191, 36, 0.1)', 
//     paddingHorizontal: 10, 
//     paddingVertical: 6, 
//     borderRadius: 20, 
//     borderWidth: 1, 
//     borderColor: 'rgba(251, 191, 36, 0.2)' 
//   },
//   logoutText: { color: Colors.accent.gold, fontSize: 10, fontWeight: '700', marginLeft: 6 },

//   // Ring Section
//   ringContainer: { alignItems: 'center', marginBottom: 30 },
//   outerRing: { 
//     width: 160, 
//     height: 160, 
//     borderRadius: 80, 
//     borderWidth: 2, 
//     borderColor: 'rgba(255,255,255,0.1)', 
//     justifyContent: 'center', 
//     alignItems: 'center', 
//     // Shadows for iOS
//     shadowColor: Colors.accent.gold, 
//     shadowOpacity: 0.2, 
//     shadowRadius: 20,
//     // Elevation for Android (Fixes the "Flat" look)
//     elevation: 10,
//     backgroundColor: 'rgba(0,0,0,0.3)' // Needed for shadow visibility on Android
//   },
//   innerRing: { alignItems: 'center' },
//   ringLabel: { color: Colors.glass.subtext, fontSize: 10, letterSpacing: 2, fontWeight: '700', marginBottom: 4 },
//   ringValue: { color: '#fff', fontSize: 36, fontWeight: '900' },
//   ringSub: { color: Colors.glass.subtext, fontSize: 10, opacity: 0.6 },
//   streakBadge: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     marginTop: 15, 
//     backgroundColor: 'rgba(249, 115, 22, 0.1)', 
//     paddingHorizontal: 12, 
//     paddingVertical: 6, 
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: 'rgba(249, 115, 22, 0.2)'
//   },
//   streakText: { color: Colors.accent.orange, fontWeight: '700', fontSize: 12, marginLeft: 6 },

//   // Stats Grid
//   statsContainer: { gap: 12, marginBottom: 30 },
//   glassCard: { 
//     backgroundColor: Colors.glass.background, 
//     borderRadius: 16, 
//     padding: 16, 
//     borderWidth: 1, 
//     borderColor: Colors.glass.border,
//     // Android Shadow Fix
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOpacity: 0.3,
//     shadowOffset: { width: 0, height: 4 },
//     shadowRadius: 10
//   },
//   cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
//   cardValue: { fontSize: 24, fontWeight: '800', color: '#fff' },
//   cardTitle: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 },
//   cardSub: { color: Colors.glass.subtext, fontSize: 10 },

//   // Schedule
//   scheduleSection: { gap: 12 },
//   sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
//   sectionTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },

//   // Fixed Horizontal Scroll Logic
//   horizontalScrollWrapper: { marginHorizontal: -20 },
//   horizontalScrollContent: { paddingHorizontal: 20, paddingRight: 40 }, // Extra padding on right

//   scheduleCard: { 
//     width: 200, 
//     backgroundColor: 'rgba(20, 10, 5, 0.9)', 
//     borderWidth: 1, 
//     borderColor: 'rgba(255,255,255,0.1)', 
//     padding: 16, 
//     borderRadius: 12, 
//     marginRight: 12 
//   },
//   scheduleHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
//   scheduleTime: { color: Colors.glass.subtext, fontSize: 10, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
//   scheduleBody: { marginBottom: 12 },
//   scheduleTitle: { color: '#fff', fontWeight: '700', fontSize: 14, marginBottom: 2 },
//   scheduleSub: { color: Colors.glass.subtext, fontSize: 10 },
//   scheduleDuration: { color: Colors.glass.subtext, fontSize: 10, opacity: 0.5 }
// });












import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { GradientText } from '../../components/GradientText';
import { useNavigation } from '@react-navigation/native';
import { useSchedule } from '../../context/ScheduleContext';

export default function Dashboard() {
  const navigation = useNavigation<any>();
  const { schedule, userStats, markTaskAsCompleted } = useSchedule();

  // Calculate progress for the ring (Goal: 100 hours)
  const progressPercent = Math.min((userStats.totalHoursLogged / 100) * 100, 100);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={Colors.backgroundGradient as any} style={styles.background} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <GradientText style={styles.headerTitle}>THE EFFORT</GradientText>
            <Text style={styles.headerSubtitle}>War Room Dashboard • JEE 2026</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={() => navigation.replace('Login')}>
            <Feather name="log-out" size={14} color={Colors.accent.gold} />
          </TouchableOpacity>
        </View>

        {/* Ring & Stats (Unchanged) */}
        <View style={styles.ringContainer}>
          <View style={styles.outerRing}>
            <View style={styles.innerRing}>
              <Text style={styles.ringLabel}>ROOKIE</Text>
              <Text style={styles.ringValue}>{userStats.totalHoursLogged.toFixed(1)}</Text>
              <Text style={styles.ringSub}>/ 100 HOURS</Text>
            </View>
          </View>
          <View style={styles.streakBadge}>
            <Feather name={'flame' as any} size={16} color={Colors.accent.orange} />
            <Text style={styles.streakText}>{userStats.currentStreak} Day Streak</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.glassCard}>
            <View style={styles.cardHeader}>
              <Feather name={'trophy' as any} size={20} color={Colors.accent.gold} />
              <Text style={styles.cardValue}>{userStats.deepWorkHours.toFixed(1)}</Text>
            </View>
            <Text style={styles.cardTitle}>Total Deep Work</Text>
            <Text style={styles.cardSub}>Hours to Hell Week completion</Text>
          </View>

          {/* Card B: XP/Level */}
          <View style={styles.glassCard}>
            <View style={styles.cardHeader}>
              <Feather name={'star' as any} size={20} color={Colors.accent.blue} />
              <Text style={styles.cardValue}>{userStats.xp}</Text>
            </View>
            <Text style={styles.cardTitle}>War Room XP</Text>
            <Text style={styles.cardSub}>Rank: Rookie Strategist</Text>
          </View>
        </View>

        {/* SCHEDULE SECTION (Dynamic Glass Cards) */}
        <View style={styles.scheduleSection}>
          <View style={styles.sectionHeader}>
            <Feather name="clock" size={18} color={Colors.accent.gold} />
            <Text style={styles.sectionTitle}>Today's Schedule</Text>
          </View>

          {/* This preserves the Horizontal Scroll & Card UI */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent} style={styles.horizontalScrollWrapper}>
            {schedule.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.scheduleCard, item.isCompleted && styles.scheduleCardCompleted]}
                onPress={() => markTaskAsCompleted(item.id)}
                activeOpacity={0.7}
              >
                <View style={styles.scheduleHeader}>
                  <Feather name={item.isCompleted ? "check-circle" : item.icon as any} size={14} color={item.isCompleted ? Colors.accent.emerald : item.color} />
                  <Text style={[styles.scheduleTime, item.isCompleted && styles.textCompleted]}>{item.time}</Text>
                </View>
                <View style={styles.scheduleBody}>
                  <Text style={[styles.scheduleTitle, item.isCompleted && styles.textCompleted]}>{item.type}: {item.title}</Text>
                  <Text style={styles.scheduleSub}>{item.isCompleted ? "MISSION COMPLETE" : "Deep work session"}</Text>
                </View>
                <Text style={styles.scheduleDuration}>{item.duration}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  scrollContent: { padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 30 },
  headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: 0.5 },
  headerSubtitle: { color: Colors.glass.subtext, fontSize: 10, marginTop: 4, letterSpacing: 1 },
  logoutButton: { padding: 8, borderRadius: 20, backgroundColor: 'rgba(251, 191, 36, 0.1)', borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.2)' },

  // Ring Styles
  ringContainer: { alignItems: 'center', marginBottom: 30 },
  outerRing: { width: 160, height: 160, borderRadius: 80, borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', elevation: 10, backgroundColor: 'rgba(0,0,0,0.3)' },
  innerRing: { alignItems: 'center' },
  ringLabel: { color: Colors.glass.subtext, fontSize: 10, letterSpacing: 2, fontWeight: '700', marginBottom: 4 },
  ringValue: { color: '#fff', fontSize: 36, fontWeight: '900' },
  ringSub: { color: Colors.glass.subtext, fontSize: 10, opacity: 0.6 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 15, backgroundColor: 'rgba(249, 115, 22, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(249, 115, 22, 0.2)' },
  streakText: { color: Colors.accent.orange, fontWeight: '700', fontSize: 12, marginLeft: 6 },

  // Stats Styles
  statsContainer: { gap: 12, marginBottom: 30 },
  glassCard: { backgroundColor: Colors.glass.background, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.glass.border, elevation: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardValue: { fontSize: 24, fontWeight: '800', color: '#fff' },
  cardTitle: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 },
  cardSub: { color: Colors.glass.subtext, fontSize: 10 },

  // Schedule Styles
  scheduleSection: { gap: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  horizontalScrollWrapper: { marginHorizontal: -20 },
  horizontalScrollContent: { paddingHorizontal: 20, paddingRight: 40 },
  // THIS IS THE GLASS CARD STYLE
  scheduleCard: { width: 220, backgroundColor: 'rgba(20, 10, 5, 0.9)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', padding: 16, borderRadius: 12, marginRight: 12 },
  scheduleCardCompleted: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.05)' },
  textCompleted: { color: Colors.glass.subtext, textDecorationLine: 'line-through' },
  scheduleHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  scheduleTime: { color: Colors.accent.gold, fontSize: 11, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  scheduleBody: { marginBottom: 12 },
  scheduleTitle: { color: '#fff', fontWeight: '700', fontSize: 14, marginBottom: 2 },
  scheduleSub: { color: Colors.glass.subtext, fontSize: 10 },
  scheduleDuration: { color: Colors.glass.subtext, fontSize: 10, opacity: 0.5 }
});