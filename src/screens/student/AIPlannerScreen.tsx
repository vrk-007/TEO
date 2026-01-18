import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Animated, TextInput, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { GradientText } from '../../components/GradientText';
import { PlannerData, ScheduleItem, useSchedule } from '../../context/ScheduleContext';
import { PHYSICS_SYLLABUS, CHEMISTRY_SYLLABUS, MATH_SYLLABUS } from '../../constants/Syllabus';
import { generateGeminiSchedule } from '../../services/GeminiPlanner'; // <--- IMPORT THE AI SERVICE
import { useNavigation } from '@react-navigation/native';

type Subject = 'Physics' | 'Maths' | 'Chemistry';
type StepId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

const SUBJECT_ICONS: Record<Subject, string> = {
  Physics: 'zap',
  Maths: 'divide-circle',
  Chemistry: 'droplet',
};

const STEPS: { id: StepId; title: string; subtitle: string }[] = [
  { id: 0, title: 'What is your focus for tomorrow?', subtitle: 'Pick one or more subjects' },
  { id: 1, title: 'Select topics', subtitle: 'Choose chapters for the chosen subjects' },
  { id: 2, title: 'Available time slots', subtitle: 'Pure study hours (24 one-hour cards)' },
  { id: 3, title: 'Study intensity', subtitle: 'Focused, Pomodoro, or custom minutes' },
  { id: 4, title: 'Class timings (+ travel)', subtitle: 'Add all class blocks for tomorrow' },
  { id: 5, title: 'Sleep time', subtitle: 'One sleep block (overnight supported)' },
  { id: 6, title: 'Upcoming test this week', subtitle: 'Select subjects and topics to prioritize' },
  { id: 7, title: 'Eating times', subtitle: 'Breakfast, lunch, dinner ranges' },
];

const initialPlanner: PlannerData = {
  focusSubjects: [],
  selectedTopics: [],
  studySlots: [],
  intensity: 'focused',
  intensityDuration: 50,
  classes: [],
  sleep: { start: '23:00', end: '06:00' },
  upcomingTest: { hasTest: false, subjects: [], topics: [] },
  meals: {
    breakfast: { start: '08:00', end: '08:30' },
    lunch: { start: '13:00', end: '13:30' },
    dinner: { start: '20:30', end: '21:00' },
  },
};

export default function AIPlannerScreen() {
  const navigation = useNavigation<any>();
  const { updateSchedule, savePlannerData } = useSchedule();
  const [currentStep, setCurrentStep] = useState<StepId>(0);
  const [fadeAnim] = useState(new Animated.Value(1));
  const [formData, setFormData] = useState<PlannerData>(initialPlanner);

  // State for AI Generation
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<ScheduleItem[]>([]);
  const [editMode, setEditMode] = useState(false);

  const topicMap = useMemo(() => {
    const map: Record<string, { id: string; title: string; subject: Subject }> = {};
    PHYSICS_SYLLABUS.forEach((t) => (map[t.id] = { ...t, subject: 'Physics' }));
    CHEMISTRY_SYLLABUS.forEach((t) => (map[t.id] = { ...t, subject: 'Chemistry' }));
    MATH_SYLLABUS.forEach((t) => (map[t.id] = { ...t, subject: 'Maths' }));
    return map;
  }, []);

  const stepPercent = ((currentStep + 1) / STEPS.length) * 100;

  const animateStep = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.5, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
  };

  // --- FORM HANDLERS (Same as before) ---
  const toggleSubject = (sub: Subject) => {
    setFormData((prev) => {
      const exists = prev.focusSubjects.includes(sub);
      const focusSubjects = exists ? prev.focusSubjects.filter((s) => s !== sub) : [...prev.focusSubjects, sub];
      return { ...prev, focusSubjects };
    });
    animateStep();
  };

  const toggleTopic = (id: string) => {
    setFormData((prev) => {
      const exists = prev.selectedTopics.includes(id);
      return { ...prev, selectedTopics: exists ? prev.selectedTopics.filter((t) => t !== id) : [...prev.selectedTopics, id] };
    });
    animateStep();
  };

  const toggleStudySlot = (slot: string) => {
    setFormData((prev) => {
      const exists = prev.studySlots.includes(slot);
      return { ...prev, studySlots: exists ? prev.studySlots.filter((s) => s !== slot) : [...prev.studySlots, slot] };
    });
    animateStep();
  };

  const handleClassChange = (id: string, key: 'start' | 'end', value: string) => {
    setFormData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === id ? { ...c, [key]: value } : c)),
    }));
  };

  const addClassBlock = () => {
    setFormData((prev) => ({
      ...prev,
      classes: [...prev.classes, { id: `${Date.now()}`, start: '09:00', end: '10:00' }],
    }));
  };

  const removeClassBlock = (id: string) => {
    setFormData((prev) => ({ ...prev, classes: prev.classes.filter((c) => c.id !== id) }));
  };

  const toggleTestSubject = (sub: Subject) => {
    setFormData((prev) => {
      const exists = prev.upcomingTest.subjects.includes(sub);
      const subjects = exists ? prev.upcomingTest.subjects.filter((s) => s !== sub) : [...prev.upcomingTest.subjects, sub];
      return { ...prev, upcomingTest: { ...prev.upcomingTest, subjects } };
    });
  };

  const toggleTestTopic = (id: string) => {
    setFormData((prev) => {
      const exists = prev.upcomingTest.topics.includes(id);
      return {
        ...prev,
        upcomingTest: {
          ...prev.upcomingTest,
          topics: exists ? prev.upcomingTest.topics.filter((t) => t !== id) : [...prev.upcomingTest.topics, id],
        },
      };
    });
  };

  const nextStep = () => {
    if (currentStep < 7) {
      setCurrentStep((s) => (s + 1) as StepId);
      animateStep();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((s) => (s - 1) as StepId);
      animateStep();
    }
  };

  // --- THE REAL AI GENERATION ---
  const generate = async () => {
    setIsGenerating(true);

    // Save raw data to context
    savePlannerData(formData);

    try {
      // Call the Gemini Service
      const { schedule, note } = await generateGeminiSchedule(formData);

      setGenerated(schedule);
      updateSchedule(schedule); // Update Dashboard Context
      setEditMode(false);

      if (note) {
        setTimeout(() => {
          Alert.alert("Tactical Adjustment Report", note);
        }, 500);
      }
    } catch (error) {
      Alert.alert("AI Error", "Could not generate plan. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditItem = (id: number, field: 'title' | 'time' | 'duration') => (value: string) => {
    setGenerated((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleRemoveItem = (id: number) => {
    setGenerated((prev) => prev.filter((item) => item.id !== id));
  };

  const renderStepContent = () => {
    // This is the same UI rendering as before, just kept compact here
    switch (currentStep) {
      case 0:
        return (
          <View>
            <Text style={styles.questionText}>Pick your subjects.</Text>
            <View style={styles.gridContainer}>
              {(['Physics', 'Maths', 'Chemistry'] as Subject[]).map((sub) => (
                <TouchableOpacity key={sub} style={[styles.card, formData.focusSubjects.includes(sub) && styles.cardActive]} onPress={() => toggleSubject(sub)}>
                  <Feather name={SUBJECT_ICONS[sub] as any} size={24} color={formData.focusSubjects.includes(sub) ? '#000' : Colors.accent.gold} />
                  <Text style={[styles.cardText, formData.focusSubjects.includes(sub) && styles.cardTextActive]}>{sub}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 1:
        return (
          <View>
            <Text style={styles.questionText}>Select topics for chosen subjects.</Text>
            {formData.focusSubjects.length === 0 && <Text style={styles.subText}>Select at least one subject first.</Text>}
            <View style={styles.listContainer}>
              {formData.focusSubjects.map((sub) => {
                const source = sub === 'Physics' ? PHYSICS_SYLLABUS : sub === 'Chemistry' ? CHEMISTRY_SYLLABUS : MATH_SYLLABUS;
                return (
                  <View key={sub} style={{ marginBottom: 14 }}>
                    <Text style={styles.sectionTitle}>{sub}</Text>
                    <View style={styles.chipWrap}>
                      {source.map((topic) => {
                        const selected = formData.selectedTopics.includes(topic.id);
                        return (
                          <TouchableOpacity key={topic.id} style={[styles.chip, selected && styles.chipActive]} onPress={() => toggleTopic(topic.id)}>
                            <Text style={[styles.chipText, selected && styles.chipTextActive]}>{topic.title}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        );
      case 2:
        return (
          <View>
            <Text style={styles.questionText}>Select pure study slots (1 hour each).</Text>
            <View style={styles.slotGrid}>
              {Array.from({ length: 24 }).map((_, i) => {
                const start = i;
                const end = (i + 1) % 24;
                const id = `${start}-${end}`;
                const active = formData.studySlots.includes(id);
                // Formatting helper
                const fmt = (h: number) => { const p = h >= 12 ? 'PM' : 'AM'; const v = h > 12 ? h - 12 : h === 0 ? 12 : h; return `${v} ${p}`; };

                return (
                  <TouchableOpacity key={id} style={[styles.slotCard, active && styles.slotCardActive]} onPress={() => toggleStudySlot(id)}>
                    <Text style={[styles.slotText, active && styles.slotTextActive]}>{fmt(start)} - {fmt(end)}</Text>
                    {active && <Text style={styles.slotCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      case 3:
        return (
          <View>
            <Text style={styles.questionText}>Pick intensity.</Text>
            {['focused', 'pomodoro', 'flexible'].map((mode) => (
              <TouchableOpacity key={mode} style={[styles.card, formData.intensity === mode && styles.cardActive]} onPress={() => setFormData((p) => ({ ...p, intensity: mode as any }))}>
                <Feather name="target" size={22} color={formData.intensity === mode ? '#000' : Colors.accent.gold} />
                <Text style={[styles.cardText, formData.intensity === mode && styles.cardTextActive]}>{mode.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      case 4:
        return (
          <View>
            <Text style={styles.questionText}>Add class blocks (including travel).</Text>
            {formData.classes.map((cls) => (
              <View key={cls.id} style={styles.row}>
                <TextInput style={[styles.input, { flex: 1 }]} value={cls.start} onChangeText={(v) => handleClassChange(cls.id, 'start', v)} placeholder="09:00" placeholderTextColor={Colors.glass.subtext} />
                <Text style={styles.toText}>to</Text>
                <TextInput style={[styles.input, { flex: 1 }]} value={cls.end} onChangeText={(v) => handleClassChange(cls.id, 'end', v)} placeholder="10:00" placeholderTextColor={Colors.glass.subtext} />
                <TouchableOpacity onPress={() => removeClassBlock(cls.id)} style={styles.iconButton}><Feather name="trash-2" size={18} color={Colors.accent.gold} /></TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addButton} onPress={addClassBlock}><Feather name="plus" size={18} color="#000" /><Text style={styles.addButtonText}>Add class</Text></TouchableOpacity>
          </View>
        );
      case 5:
        return (
          <View>
            <Text style={styles.questionText}>Sleep window.</Text>
            <View style={styles.row}>
              <TextInput style={[styles.input, { flex: 1 }]} value={formData.sleep.start} onChangeText={(v) => setFormData((p) => ({ ...p, sleep: { ...p.sleep, start: v } }))} placeholder="23:00" placeholderTextColor={Colors.glass.subtext} />
              <Text style={styles.toText}>to</Text>
              <TextInput style={[styles.input, { flex: 1 }]} value={formData.sleep.end} onChangeText={(v) => setFormData((p) => ({ ...p, sleep: { ...p.sleep, end: v } }))} placeholder="06:00" placeholderTextColor={Colors.glass.subtext} />
            </View>
          </View>
        );
      case 6:
        return (
          <View>
            <Text style={styles.questionText}>Any upcoming test this week?</Text>
            <View style={styles.row}>
              <TouchableOpacity style={[styles.cardSmall, !formData.upcomingTest.hasTest && styles.cardActive]} onPress={() => setFormData(p => ({ ...p, upcomingTest: { ...p.upcomingTest, hasTest: false } }))}><Text style={styles.cardText}>No</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.cardSmall, formData.upcomingTest.hasTest && styles.cardActive]} onPress={() => setFormData(p => ({ ...p, upcomingTest: { ...p.upcomingTest, hasTest: true } }))}><Text style={styles.cardText}>Yes</Text></TouchableOpacity>
            </View>
            {formData.upcomingTest.hasTest && (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.subText}>Select Subject for Test</Text>
                <View style={styles.gridContainer}>
                  {['Physics', 'Maths', 'Chemistry'].map((sub: any) => (
                    <TouchableOpacity key={sub} style={[styles.card, formData.upcomingTest.subjects.includes(sub) && styles.cardActive]} onPress={() => toggleTestSubject(sub)}>
                      <Text style={styles.cardText}>{sub}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>
        );
      case 7:
        return (
          <View>
            <Text style={styles.questionText}>Eating times.</Text>
            {['breakfast', 'lunch', 'dinner'].map((meal: any) => (
              <View key={meal} style={{ marginBottom: 10 }}>
                <Text style={styles.sectionTitle}>{meal}</Text>
                <View style={styles.row}>
                  <TextInput style={[styles.input, { flex: 1 }]} value={(formData.meals as any)[meal].start} onChangeText={(v) => setFormData(p => ({ ...p, meals: { ...p.meals, [meal]: { ...(p.meals as any)[meal], start: v } } }))} />
                  <Text style={styles.toText}>to</Text>
                  <TextInput style={[styles.input, { flex: 1 }]} value={(formData.meals as any)[meal].end} onChangeText={(v) => setFormData(p => ({ ...p, meals: { ...p.meals, [meal]: { ...(p.meals as any)[meal], end: v } } }))} />
                </View>
              </View>
            ))}
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.backgroundGradient as any} style={styles.background} />
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          {currentStep > 0 && (
            <TouchableOpacity onPress={prevStep} style={styles.backButton}>
              <Feather name="arrow-left" size={20} color={Colors.accent.gold} />
            </TouchableOpacity>
          )}
          <View style={styles.headerContent}>
            <GradientText style={styles.headerTitle}>EFFORT OPTIMIZER</GradientText>
            <Text style={styles.headerSubtitle}>Powered by Gemini AI</Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${stepPercent}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentStep + 1} / {STEPS.length}</Text>
        </View>

        {/* Question Title */}
        <Animated.View style={[styles.questionCard, { opacity: fadeAnim }]}>
          <View style={styles.questionHeader}>
            <Feather name="help-circle" size={24} color={Colors.accent.gold} />
            <Text style={styles.questionNumber}>STEP {currentStep + 1}</Text>
          </View>
          <Text style={styles.questionText}>{STEPS[currentStep].title}</Text>
          <Text style={styles.questionSubtitle}>{STEPS[currentStep].subtitle}</Text>
        </Animated.View>

        {/* Question Content */}
        {renderStepContent()}

        <View style={{ height: 24 }} />

        {/* Navigation Buttons */}
        <View style={styles.actionRow}>
          {currentStep > 0 ? (
            <TouchableOpacity style={[styles.navButton, styles.navGhost]} onPress={prevStep}>
              <Text style={[styles.navButtonText, { color: Colors.accent.gold }]}>Back</Text>
            </TouchableOpacity>
          ) : <View style={{ flex: 1 }} />}

          {currentStep < 7 ? (
            <TouchableOpacity style={styles.navButton} onPress={nextStep}>
              <Text style={styles.navButtonText}>Next</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.navButton} onPress={generate} disabled={isGenerating}>
              <Text style={styles.navButtonText}>{isGenerating ? 'Analyzing...' : 'Generate Plan'}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* AI GENERATED PREVIEW */}
        {generated.length > 0 && (
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <GradientText style={styles.previewTitle}>Tomorrow's Plan</GradientText>
              <TouchableOpacity onPress={() => setEditMode((p) => !p)}>
                <Feather name={editMode ? 'lock' : 'edit-3'} size={18} color={Colors.accent.gold} />
              </TouchableOpacity>
            </View>
            {generated.map((item) => (
              <View key={item.id} style={styles.scheduleRow}>
                <View style={styles.scheduleIcon}>
                  <Feather name={item.icon as any} size={18} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  {editMode ? (
                    <>
                      <TextInput style={styles.inputInline} value={item.title} onChangeText={handleEditItem(item.id, 'title')} />
                      <TextInput style={styles.inputInline} value={item.time} onChangeText={handleEditItem(item.id, 'time')} />
                    </>
                  ) : (
                    <>
                      <Text style={styles.scheduleTitle}>{item.title}</Text>
                      <Text style={styles.scheduleMeta}>{item.time} • {item.duration}</Text>
                    </>
                  )}
                </View>
                {editMode && (
                  <TouchableOpacity onPress={() => handleRemoveItem(item.id)} style={styles.iconButton}>
                    <Feather name="trash-2" size={16} color={Colors.accent.gold} />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <TouchableOpacity style={[styles.navButton, { marginTop: 14 }]} onPress={() => {
              updateSchedule(generated);
              navigation.navigate('Home');
            }}>
              <Text style={styles.navButtonText}>Confirm & Launch War Room</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Loading Overlay */}
      {isGenerating && (
        <View style={styles.generatingOverlay}>
          <ActivityIndicator size="large" color={Colors.accent.gold} />
          <GradientText style={[styles.generatingTitle, { marginTop: 20 }]}>WAR ROOM AI</GradientText>
          <Text style={styles.generatingSubtitle}>Constructing tactical timeline...</Text>
        </View>
      )}
    </View>
  );
}

// Reuse your existing styles...
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  background: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  scrollContent: { padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(251, 191, 36, 0.1)', borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerContent: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  headerSubtitle: { color: Colors.glass.subtext, fontSize: 10, letterSpacing: 1, marginTop: 4 },
  progressContainer: { marginBottom: 16 },
  progressBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: Colors.accent.gold, borderRadius: 2 },
  progressText: { color: Colors.glass.subtext, fontSize: 10, fontWeight: '700', textAlign: 'right' },
  questionCard: { backgroundColor: Colors.glass.background, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.glass.border, marginBottom: 12, elevation: 5 },
  questionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  questionNumber: { color: Colors.accent.gold, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginLeft: 8 },
  questionText: { color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 6, lineHeight: 26 },
  questionSubtitle: { color: Colors.glass.subtext, fontSize: 12, lineHeight: 18 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.glass.background, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.glass.border },
  cardSmall: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.glass.background, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: Colors.glass.border, marginRight: 10 },
  cardActive: { backgroundColor: 'rgba(251, 191, 36, 0.15)', borderColor: Colors.accent.gold },
  cardText: { color: Colors.glass.text, fontSize: 14, fontWeight: '700' },
  cardTextActive: { color: '#000' },
  listContainer: { backgroundColor: Colors.glass.background, borderRadius: 12, borderWidth: 1, borderColor: Colors.glass.border, padding: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 10, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, borderWidth: 1, borderColor: Colors.glass.border },
  chipActive: { backgroundColor: 'rgba(251,191,36,0.15)', borderColor: Colors.accent.gold },
  chipText: { color: Colors.glass.text, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: Colors.accent.gold },
  subText: { color: Colors.glass.subtext, fontSize: 12, marginBottom: 6 },
  sectionTitle: { color: Colors.accent.gold, fontWeight: '800', marginBottom: 6 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotCard: { width: '48%', backgroundColor: Colors.glass.background, borderRadius: 12, borderWidth: 1, borderColor: Colors.glass.border, padding: 12 },
  slotCardActive: { borderColor: Colors.accent.gold, backgroundColor: 'rgba(251,191,36,0.15)' },
  slotText: { color: Colors.glass.text, fontWeight: '700', fontSize: 13 },
  slotTextActive: { color: Colors.accent.gold },
  slotCheck: { color: '#000', backgroundColor: Colors.accent.gold, borderRadius: 10, paddingHorizontal: 6, alignSelf: 'flex-start', marginTop: 6, fontWeight: '900' },
  input: { backgroundColor: Colors.glass.background, borderWidth: 1, borderColor: Colors.glass.border, borderRadius: 10, padding: 12, color: Colors.glass.text, fontWeight: '700', marginTop: 6 },
  inputInline: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 8, color: Colors.glass.text, fontSize: 12, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  toText: { color: Colors.glass.subtext, fontWeight: '700' },
  iconButton: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(251,191,36,0.1)', borderWidth: 1, borderColor: Colors.glass.border },
  addButton: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.accent.gold, borderRadius: 12, padding: 12, justifyContent: 'center' },
  addButtonText: { color: '#000', fontWeight: '800' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navButton: { flex: 1, backgroundColor: Colors.accent.gold, padding: 14, borderRadius: 12, alignItems: 'center' },
  navGhost: { backgroundColor: 'rgba(251,191,36,0.1)', borderWidth: 1, borderColor: Colors.accent.gold },
  navButtonText: { color: '#000', fontWeight: '900', letterSpacing: 0.5 },
  previewCard: { marginTop: 16, backgroundColor: Colors.glass.background, borderRadius: 14, borderWidth: 1, borderColor: Colors.glass.border, padding: 14 },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  previewTitle: { fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  scheduleRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 8 },
  scheduleIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' },
  scheduleTitle: { color: Colors.glass.text, fontWeight: '800' },
  scheduleMeta: { color: Colors.glass.subtext, fontSize: 12 },
  generatingOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.85)' },
  generatingTitle: { fontSize: 24, fontWeight: '900', letterSpacing: 2 },
  generatingSubtitle: { color: Colors.glass.subtext, fontSize: 14, textAlign: 'center', lineHeight: 20, marginTop: 10 },
});