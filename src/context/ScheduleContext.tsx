// src/context/ScheduleContext.tsx
import React, { createContext, useState, useContext } from 'react';

// 1. The Output: What we show on the Dashboard
export type ScheduleItem = {
  id: number;
  title: string;
  type: 'Study' | 'Break' | 'Health' | 'Review' | 'Class' | 'Food' | 'Transit';
  time: string;
  duration: string;
  icon: string;
  color: string;
  isCompleted?: boolean; // <--- ADDED: Track completion status
};

// 2. The Input: What the Student answers in the Wizard (Q1-Q8)
export type PlannerData = {
  focusSubjects: string[];      // Q1
  selectedTopics: string[];     // Q2 (IDs from Syllabus)
  studySlots: string[];         // Q3 (Pure Study Hours)
  intensity: 'focused' | 'pomodoro' | 'flexible'; // Q4
  intensityDuration?: number;   // Q4 (If flexible)
  classes: Array<{ id: string; start: string; end: string }>; // Q5
  sleep: { start: string; end: string }; // Q6
  upcomingTest: { hasTest: boolean; subjects: string[]; topics: string[] }; // Q7
  meals: {
    breakfast: { start: string; end: string };
    lunch: { start: string; end: string };
    dinner: { start: string; end: string };
  }; // Q8
};

// 3. User Stats: Gamification Data
export type UserStats = {
  totalHoursLogged: number;
  deepWorkHours: number;
  currentStreak: number;
  doubtsFlagged: number;
  xp: number; // For leveling (0-100 for Rookie)
};

// 4. The Context Definition
type ScheduleContextType = {
  schedule: ScheduleItem[];
  plannerData: PlannerData;
  userStats: UserStats; // <--- ADDED
  updateSchedule: (newSchedule: ScheduleItem[]) => void;
  savePlannerData: (data: PlannerData) => void;
  markTaskAsCompleted: (taskId: number) => void; // <--- ADDED
};

// Default Empty Data
const DEFAULT_PLANNER_DATA: PlannerData = {
  focusSubjects: [],
  selectedTopics: [],
  studySlots: [],
  intensity: 'focused',
  classes: [],
  sleep: { start: '23:00', end: '06:00' },
  upcomingTest: { hasTest: false, subjects: [], topics: [] },
  meals: {
    breakfast: { start: '08:00', end: '08:30' },
    lunch: { start: '13:00', end: '13:30' },
    dinner: { start: '20:30', end: '21:00' },
  }
};

const DEFAULT_USER_STATS: UserStats = {
  totalHoursLogged: 0,
  deepWorkHours: 0,
  currentStreak: 1, // Start with 1 for the demo feel
  doubtsFlagged: 0,
  xp: 0
};

const ScheduleContext = createContext<ScheduleContextType>({
  schedule: [],
  plannerData: DEFAULT_PLANNER_DATA,
  userStats: DEFAULT_USER_STATS,
  updateSchedule: () => { },
  savePlannerData: () => { },
  markTaskAsCompleted: () => { },
});

export const ScheduleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // State for the Final Schedule (War Room)
  const [schedule, setSchedule] = useState<ScheduleItem[]>([
    { id: 1, title: 'No Mission Set', type: 'Review', time: '--:--', duration: '0 min', icon: 'alert-circle', color: '#57534e' },
  ]);

  // State for the Raw Answers (Wizard Memory)
  const [plannerData, setPlannerData] = useState<PlannerData>(DEFAULT_PLANNER_DATA);

  // State for User Stats
  const [userStats, setUserStats] = useState<UserStats>(DEFAULT_USER_STATS);

  const updateSchedule = (newSchedule: ScheduleItem[]) => {
    setSchedule(newSchedule);
  };

  const savePlannerData = (data: PlannerData) => {
    setPlannerData(data);
  };

  const markTaskAsCompleted = (taskId: number) => {
    setSchedule((prevSchedule) => {
      // Find the task
      const taskIndex = prevSchedule.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return prevSchedule;

      const task = prevSchedule[taskIndex];

      // Prevent double counting
      if (task.isCompleted) return prevSchedule;

      // Calculate Duration in Hours
      // Simplistic parser: assumes "X hr" or "Y min"
      let durationHours = 0;
      if (task.duration.includes('hr')) {
        durationHours = parseFloat(task.duration.split(' ')[0]);
      } else if (task.duration.includes('min')) {
        durationHours = parseFloat(task.duration.split(' ')[0]) / 60;
      }

      // Update Stats
      setUserStats((prevStats) => {
        // "Pure Study" Filter: Only 'Study' type counts for the Rookie Ring (Total Hours)
        // UPDATE: User confirmed "Deep Work" should also ONLY be pure self-study.
        // Coaching classes (type 'Class') are passive and should not count.
        const isPureStudy = task.type === 'Study';
        const isDeepWork = task.type === 'Study';

        // XP Logic: You get XP for everything to encourage usage.

        return {
          ...prevStats,
          // ONLY increment if it's a pure study task
          totalHoursLogged: isPureStudy ? prevStats.totalHoursLogged + durationHours : prevStats.totalHoursLogged,
          deepWorkHours: isDeepWork ? prevStats.deepWorkHours + durationHours : prevStats.deepWorkHours,
          xp: prevStats.xp + (durationHours * 10)
        };
      });

      // return new schedule with task marked
      const newSchedule = [...prevSchedule];
      newSchedule[taskIndex] = { ...task, isCompleted: true };
      return newSchedule;
    });
  };

  return (
    <ScheduleContext.Provider value={{
      schedule,
      plannerData,
      userStats,
      updateSchedule,
      savePlannerData,
      markTaskAsCompleted
    }}>
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => useContext(ScheduleContext);