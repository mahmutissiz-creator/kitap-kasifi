
export enum AppView {
  LANDING = 'LANDING',
  STUDENT_LOGIN = 'STUDENT_LOGIN',
  TEACHER_LOGIN = 'TEACHER_LOGIN',
  STUDENT_JOIN_CLASS = 'STUDENT_JOIN_CLASS',
  STUDENT_HOME = 'STUDENT_HOME',
  LEADERBOARD = 'LEADERBOARD',
  PROFILE = 'PROFILE',
  REWARDS = 'REWARDS',
  TEACHER_HOME = 'TEACHER_HOME',
  TEACHER_CLASS_DETAIL = 'TEACHER_CLASS_DETAIL'
}

export interface User {
  id: string;
  name: string;
  role: 'student' | 'teacher';
  level: number;
  booksCount: number;
  streak: number;
  gold: number;
  xp: number;
  maxXp: number;
  avatar: string;
  classId?: string; // Öğrencinin hangi sınıfta olduğunu takip eder
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  books: number;
  avatar: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: number;
  isCurrentUser?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  color: string;
}
