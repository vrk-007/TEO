// src/services/GeminiPlanner.ts

import { PlannerData, ScheduleItem } from '../context/ScheduleContext';
import { Colors } from '../constants/Colors';
import { PHYSICS_SYLLABUS, CHEMISTRY_SYLLABUS, MATH_SYLLABUS } from '../constants/Syllabus';

// ⚠️ REPLACE THIS WITH YOUR ACTUAL API KEY
const API_KEY = 'AIzaSyDBjWOdCV9JEXT66bJi0MxDxqfZVhdRi6E';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

// Helper to resolve Topic IDs to Real Names
const getTopicName = (id: string) => {
  const allTopics = [...PHYSICS_SYLLABUS, ...CHEMISTRY_SYLLABUS, ...MATH_SYLLABUS];
  const topic = allTopics.find(t => t.id === id);
  return topic ? topic.title : id;
};

export const generateGeminiSchedule = async (userData: PlannerData): Promise<{ schedule: ScheduleItem[], note: string | null }> => {

  // 0. ENRICH USER DATA (Convert IDs to Human Readable Names for the AI)
  const enrichedData = {
    ...userData,
    selectedTopics: userData.selectedTopics.map(getTopicName),
    upcomingTest: {
      ...userData.upcomingTest,
      topics: userData.upcomingTest.topics.map(getTopicName)
    }
  };

  // 1. Construct the MONOLITH PROMPT
  const prompt = `
    You are "THE GENERAL" — an elite Academic War Room Strategist for JEE aspirants.
    
    ### MISSION OBJECTIVE
    Generate a TACTICAL DAILY SCHEDULE (JSON) for Tomorrow.
    Your primary goal is to maximize the student's rank by orchestrating a perfect day of efficient study, health, and rest.
    
    ### TARGET METRICS
    - **Total Pure Self-Study Time**: 7 HOURS (Minimum).
    - **Health**: Morning Routine + Meditation + Exercise.
    - **Sleep**: 6-7 Hours (Healthy minimum).

    ### INTEL (USER DATA)
    ${JSON.stringify(enrichedData, null, 2)}

    ### TACTICAL PROTOCOLS
    1. **Resolve Conflicts (Auto-Fix)**:
       - If the user schedules a 'Class' during 'Sleep' or 'Meals', **YOU MUST MOVE THE SLEEP/MEAL**. The Class time is fixed and cannot be moved.
       - If there is a direct collision (e.g., "Study Physics" at 9 AM vs "Math Class" at 9 AM), **CLASS WINS**. Delete or move the study slot.
       - If you make ANY changes to the user's requested times to resolve conflicts, record it in the 'note' field.

    2. **The 7-Hour Mandate**:
       - Ensure at least 7 hours of PURE STUDY. If user selected less, **CREATE NEW SLOTS** in gaps.
       - Label extra slots as "Bonus Optimization Block".

    3. **REALISTIC BIOLOGICAL CLOCK**:
       - **Morning Sequence**: Wake Up -> **20 min Bath/Freshen Up** -> **15 min Meditation** -> **Exercise**.
       - **Exercise**: Priority Morning, Fallback Evening (4-7 PM).
       - **Buffers**: Humans are not robots. Add 10-15 min buffers between major shifts (e.g., Sleep to Study, Class to Home).
       - **Sleep**: 6-7 hours is sufficient.
       - Assume how real human lives life ..so according to that we have to give the time table 

    4. **Subject Strategy**:
       - If 'upcomingTest.hasTest' is TRUE: Assign 70% of study slots to the 'upcomingTest.subjects'.
       - If 'intensity' is 'pomodoro': Break long sessions into 50m Study + 10m Break.
       - Focus on the 'selectedTopics' provided. If none provided, assume "General Revision".

       - **Exercise**: MANDATORY (45-60 mins). Priority: Morning (after Meditation). Fallback: Evening (4 PM - 7 PM).
       - 15 min "Power Decompression" after every 3 hours of work.
       - Sleep is sacred. Do not cut sleep unless it > 8 hours. "Decompression".

    ### OUTPUT FORMAT (Strict JSON)
    Return a single JSON object with two keys: 'schedule' and 'note'.
    
    {
      "schedule": [
        {
          "id": 1,
          "title": "String (e.g. 'Thermodynamics', 'Morning Run', 'Physics Class')",
          "type": "Study" | "Break" | "Health" | "Review" | "Class" | "Food" | "Transit",
          "time": "String (e.g. '06:00 AM - 07:30 AM')", 
          "duration": "String (e.g. '1 hr 30 min')",
          "icon": "FeatherIconName (See Design System)", 
          "color": "HexCode (See Design System)"
        }
      ],
      "note": "String or null. (e.g. 'I moved your Breakfast to 8:30 AM to accommodate the Physics Class.')"
    }

    ### DESIGN SYSTEM
    - **Icons**: 
      - 'zap' (Physics), 'divide-circle' (Maths), 'droplet' (Chem)
      - 'book' (Class/School), 'target' (Deep Work/Bonus)
      - 'coffee' (Break/Food), 'moon' (Sleep), 'activity' (Health/Exercise)
    - **Colors**:
      - Physics: '${Colors.accent.blue}'
      - Maths: '${Colors.accent.orange}'
      - Chemistry: '${Colors.accent.emerald}'
      - Class: '#fff'
      - Sleep: '#57534e'
      - Health: '${Colors.accent.red}'
      - Break/Food: '${Colors.glass.subtext}'
      - Bonus/Deep Work: '${Colors.accent.gold}'

    **EXECUTE STRATEGY.** Return ONLY valid JSON.
  `;

  try {
    console.log("🚀 CONTACTING WAR ROOM (GEMINI)...");

    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const result = await response.json();
    console.log("📦 WAR ROOM RESPONSE:", JSON.stringify(result, null, 2));

    if (result.error) throw new Error(`Google Error: ${result.error.message}`);

    let textOutput = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textOutput) throw new Error("Empty Strategy Received.");

    // Cleanup
    textOutput = textOutput.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(textOutput);

    // Extract schedule and ensure IDs
    const schedule = (parsed.schedule || []).map((item: any, index: number) => ({ ...item, id: index + 1 }));
    const note = parsed.note || null;

    return { schedule, note };

  } catch (error: any) {
    console.error("❌ STRATEGY FAILURE:", error.message);
    // Fallback
    return {
      schedule: [{ id: 1, title: `Error: ${error.message}`, type: 'Review', time: '00:00', duration: '0', icon: 'alert-triangle', color: 'red' }],
      note: "System Failure."
    };
  }
};