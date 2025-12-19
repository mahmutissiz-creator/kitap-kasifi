
import React, { useState, useEffect } from 'react';
import { AppView, User, Achievement } from './types';
import Landing from './screens/Landing';
import Login from './screens/Login';
import StudentHome from './screens/StudentHome';
import Leaderboard from './screens/Leaderboard';
import Profile from './screens/Profile';
import Rewards from './screens/Rewards';
import TeacherHome from './screens/TeacherHome';
import TeacherClassDetail from './screens/TeacherClassDetail';
import StudentJoinClass from './screens/StudentJoinClass';

export interface Book {
  id: string;
  title: string;
  author: string;
  pageCount: number;
  isCustom?: boolean; 
}

interface Student {
  id: string;
  name: string;
  password?: string;
  books: number;
  avatar: string;
  hidden: boolean;
  isFrozen: boolean;
  currentBookId?: string; 
  finishedBookIds: string[]; 
  pendingBooks: Book[]; 
}

interface Reward {
  id: string;
  title: string;
  targetBooks: number;
  image: string;
}

interface Milestone {
  id: string;
  label: string;
  emoji: string;
  target: number;
}

export interface ClassData {
  id: string;
  name: string;
  code: string;
  students: Student[];
  rewards: Reward[];
  milestones: Milestone[];
  achievements: Achievement[];
  library: Book[]; 
}

const STORAGE_KEY = 'kitap_kasifi_v1_data';
const USER_STORAGE_KEY = 'kitap_kasifi_v1_user';

// Yeni avatarlar
const NEW_BOY_AVATAR = "https://lh3.googleusercontent.com/aida-public/AB6AXuAAtwzTSu_CuS91_I6yVEGHguNfNf4pigPEa-oXeiJgMVfKqmyOzAWADzOwzgiu-BJS_cFBu_OPyLHCQdW7HoXWDuCauL3hSKdIHXZFQvNV21p_b84Ikjz4SSrMgrCBeNVevcoTBfhPq1ty-dK4OZsnaukQ0xUEKwRzENDvw8isNOE_XLNshPYNlMjQsFlVaZSM07yQPgTR8tzXCivl2XZ-assbt8SaQubjFpvOFqR11p-FRSLO_OJz9236zt_pswff34NCQDmjBCE";

const MOCK_LIBRARY: Book[] = [
  { id: 'b1', title: 'Küçük Prens', author: 'Antoine de Saint-Exupéry', pageCount: 96 },
  { id: 'b2', title: 'Charlie’nin Çikolata Fabrikası', author: 'Roald Dahl', pageCount: 208 },
  { id: 'b3', title: 'Sol Ayağım', author: 'Christy Brown', pageCount: 192 },
];

const MOCK_STUDENTS: Student[] = [
  { id: '1', name: "Ali Yılmaz", password: "ali", books: 12, avatar: NEW_BOY_AVATAR, hidden: false, isFrozen: false, currentBookId: 'b1', finishedBookIds: ['b1'], pendingBooks: [] },
  { id: '2', name: "Zeynep Demir", password: "123", books: 8, avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCBX8gPF-n-izJZHTARY9XSdEtJnsy7SZ6CcgoI7_vQjivhZo_VKceLgY373zePCWng_qqM_39YZ096YwniGwOSKmpfBC11yJRBqIyEDFjqPu2yaMk-UIjja-Q73IRA1K5on1-Qn9YsK8WM4Tj5J2UkWDyAttB6WKgO7Yp-sl70CQAGTgLMk3I7CWxRpIfFakM3oTHVGeOD6VdpegrChKSvqTNY-jysD4TQe6XPwXG0CgFaMHFQ9GGYCHwasXsq7htyOSKJDOo4Z3g", hidden: false, isFrozen: false, finishedBookIds: [], pendingBooks: [] },
];

const DEFAULT_MILESTONES: Milestone[] = [
  { id: 'm1', label: 'Bronz Kaşif', emoji: '🥉', target: 5 },
  { id: 'm2', label: 'Gümüş Kaşif', emoji: '🥈', target: 15 },
  { id: 'm3', label: 'Altın Kaşif', emoji: '🥇', target: 30 },
];

const DEFAULT_REWARDS: Reward[] = [
  { id: 'r1', title: 'Kitap Kurdu Sertifikası', targetBooks: 10, image: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=400&q=80' },
  { id: 'r2', title: 'Sinema Gecesi Bileti', targetBooks: 25, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80' },
];

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', title: 'İlk Adım', description: 'İlk kitabını başarıyla bitirdin!', icon: 'emoji_events', color: 'yellow', unlocked: true },
  { id: 'a2', title: 'Hızlı Okur', description: 'Bir günde 50 sayfa okudun.', icon: 'timer', color: 'blue', unlocked: true },
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem(USER_STORAGE_KEY);
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [classes, setClasses] = useState<ClassData[]>(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Veri yüklenirken hata oluştu:", e);
      }
    }
    return [
      { id: '1', name: '3-B Sınıfı', code: 'KIT-101', students: [...MOCK_STUDENTS], rewards: [...DEFAULT_REWARDS], milestones: [...DEFAULT_MILESTONES], achievements: [...DEFAULT_ACHIEVEMENTS], library: [...MOCK_LIBRARY] },
      { id: '2', name: '4-A Sınıfı', code: 'KAS-404', students: [], rewards: [DEFAULT_REWARDS[0]], milestones: [...DEFAULT_MILESTONES], achievements: [...DEFAULT_ACHIEVEMENTS], library: [] },
    ];
  });

  const [view, setView] = useState<AppView>(() => {
    if (user) {
      return user.role === 'teacher' ? AppView.TEACHER_HOME : AppView.STUDENT_HOME;
    }
    return AppView.LANDING;
  });

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.classId) {
      setSelectedClassId(user.classId);
    }
  }, [user]);

  const navigateTo = (newView: AppView) => {
    window.location.hash = newView;
    setView(newView);
  };

  const currentClass = classes.find(c => c.id === (selectedClassId || user?.classId));

  const logout = () => { 
    setUser(null); 
    setSelectedClassId(null);
    navigateTo(AppView.LANDING); 
  };

  const handleTeacherLogin = (name: string, pass: string) => {
    const teacherUser: User = { id: 'teacher_1', name: name || 'Zeynep Öğretmen', role: 'teacher', level: 10, booksCount: 0, streak: 0, gold: 0, xp: 0, maxXp: 0, avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAtwzTSu_CuS91_I6yVEGHguNfNf4pigPEa-oXeiJgMVfKqmyOzAWADzOwzgiu-BJS_cFBu_OPyLHCQdW7HoXWDuCauL3hSKdIHXZFQvNV21p_b84Ikjz4SSrMgrCBeNVevcoTBfhPq1ty-dK4OZsnaukQ0xUEKwRzENDvw8isNOE_XLNshPYNlMjQsFlVaZSM07yQPgTR8tzXCivl2XZ-assbt8SaQubjFpvOFqR11p-FRSLO_OJz9236zt_pswff34NCQDmjBCE' };
    setUser(teacherUser);
    navigateTo(AppView.TEACHER_HOME);
  };

  const handleStudentLogin = (name: string, pass: string) => {
    let foundStudent: any = null;
    let foundClassId: string = '';

    for (const cls of classes) {
      const student = cls.students.find(s => s.name.toLowerCase() === name.toLowerCase() && (s.password === pass || !s.password));
      if (student) {
        foundStudent = student;
        foundClassId = cls.id;
        break;
      }
    }

    if (foundStudent) {
      const newUser: User = {
        id: foundStudent.id,
        name: foundStudent.name,
        role: 'student',
        level: Math.floor(foundStudent.books / 3) + 1,
        booksCount: foundStudent.books,
        streak: 5,
        gold: 350,
        xp: 1200,
        maxXp: 1500,
        avatar: foundStudent.avatar,
        classId: foundClassId
      };
      setUser(newUser);
      setSelectedClassId(foundClassId);
      navigateTo(AppView.STUDENT_HOME);
    } else {
      alert("Hatalı isim veya şifre! Lütfen öğretmeninize danışın. 🦉");
    }
  };

  const handleJoinClass = (code: string) => {
    const targetClass = classes.find(c => c.code.toUpperCase() === code.toUpperCase());
    if (targetClass && user) {
      const updatedUser = { ...user, classId: targetClass.id };
      setUser(updatedUser);
      setSelectedClassId(targetClass.id);
      setClasses(prev => prev.map(c => c.id === targetClass.id ? { ...c, students: [...c.students, { id: user.id, name: user.name, books: user.booksCount, avatar: user.avatar, hidden: false, isFrozen: false, finishedBookIds: [], pendingBooks: [] }] } : c));
      navigateTo(AppView.STUDENT_HOME);
    } else { alert("Hatalı Sınıf Kodu! 🔍"); }
  };

  const handleReportBook = (book: Book) => {
    if (!user || user.role !== 'student' || !user.classId) return;
    const student = currentClass?.students.find(s => s.id === user.id);
    if (student?.isFrozen) {
      alert("Hesabın dondurulduğu için kitap bildiremezsin. 🦉🔒");
      return;
    }
    setClasses(prev => prev.map(c => 
      c.id === user.classId 
        ? { ...c, students: c.students.map(s => s.id === user.id ? { ...s, pendingBooks: [...s.pendingBooks, book], currentBookId: s.currentBookId === book.id ? undefined : s.currentBookId } : s) }
        : c
    ));
    alert("Kitabın öğretmenine gönderildi! 🦉✨");
  };

  const handleApprovePendingBook = (studentId: string, bookId: string, approve: boolean) => {
    setClasses(prev => prev.map(c => {
      if (c.id !== selectedClassId) return c;
      return {
        ...c,
        students: c.students.map(s => {
          if (s.id !== studentId) return s;
          const approvedBook = s.pendingBooks.find(b => b.id === bookId);
          const newPending = s.pendingBooks.filter(b => b.id !== bookId);
          if (!approve || !approvedBook) return { ...s, pendingBooks: newPending };
          const newFinished = [...s.finishedBookIds, bookId];
          const newBooksCount = s.books + 1;
          
          if (user && user.id === studentId) {
            setUser({ ...user, booksCount: newBooksCount, level: Math.floor(newBooksCount / 3) + 1 });
          }
          
          return { ...s, pendingBooks: newPending, finishedBookIds: newFinished, books: newBooksCount };
        })
      };
    }));
  };

  const handleUpdateStudentBooks = (studentId: string, delta: number) => {
    setClasses(prev => prev.map(c => 
      c.id === selectedClassId 
        ? { ...c, students: c.students.map(s => s.id === studentId ? { ...s, books: Math.max(0, s.books + delta) } : s) }
        : c
    ));
  };

  const handleToggleFreezeStudent = (studentId: string) => {
    setClasses(prev => prev.map(c => 
      c.id === selectedClassId 
        ? { ...c, students: c.students.map(s => s.id === studentId ? { ...s, isFrozen: !s.isFrozen } : s) }
        : c
    ));
  };

  const handleToggleBookApproval = (studentId: string, bookId: string) => {
    setClasses(prev => prev.map(c => {
      if (c.id !== (selectedClassId || user?.classId)) return c;
      return {
        ...c,
        students: c.students.map(s => {
          if (s.id !== studentId) return s;
          const isApproved = s.finishedBookIds.includes(bookId);
          const newFinishedIds = isApproved ? s.finishedBookIds.filter(id => id !== bookId) : [...s.finishedBookIds, bookId];
          const newBooksCount = Math.max(0, isApproved ? s.books - 1 : s.books + 1);
          
          if (user && user.id === studentId) {
            setUser({ ...user, booksCount: newBooksCount, level: Math.floor(newBooksCount / 3) + 1 });
          }

          return { ...s, finishedBookIds: newFinishedIds, books: newBooksCount };
        })
      };
    }));
  };

  const handleUpdateStudentAvatar = (studentId: string, newAvatar: string) => {
    setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, students: c.students.map(s => s.id === studentId ? { ...s, avatar: newAvatar } : s) } : c));
    if (user && user.id === studentId) {
      setUser({ ...user, avatar: newAvatar });
    }
  };

  const handleAssignBook = (studentId: string, bookId: string) => {
    setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, students: c.students.map(s => s.id === studentId ? { ...s, currentBookId: bookId } : s) } : c));
    alert("Kitap başarıyla atandı!");
  };

  const handleAddBookToLibrary = (title: string, author: string, pageCount: number) => {
    const newBook: Book = { id: Date.now().toString(), title, author, pageCount };
    setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, library: [...c.library, newBook] } : c));
  };

  const handleDeleteBookFromLibrary = (bookId: string) => {
    setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, library: c.library.filter(b => b.id !== bookId) } : c));
  };

  const renderView = () => {
    switch (view) {
      case AppView.LANDING: return <Landing onStudentClick={() => navigateTo(AppView.STUDENT_LOGIN)} onTeacherClick={() => navigateTo(AppView.TEACHER_LOGIN)} />;
      case AppView.STUDENT_LOGIN: return <Login type="student" onLogin={handleStudentLogin} onBack={() => navigateTo(AppView.LANDING)} />;
      case AppView.TEACHER_LOGIN: return <Login type="teacher" onLogin={handleTeacherLogin} onBack={() => navigateTo(AppView.LANDING)} />;
      case AppView.STUDENT_JOIN_CLASS: return <StudentJoinClass onJoin={handleJoinClass} onBack={logout} />;
      case AppView.STUDENT_HOME:
        const studentObj = currentClass?.students.find(s => s.id === user?.id);
        const assignedBook = currentClass?.library.find(b => b.id === studentObj?.currentBookId);
        return <StudentHome user={user!} library={currentClass?.library || []} studentData={studentObj} assignedBook={assignedBook} onNavigate={navigateTo} onCompleteBook={handleReportBook} />;
      case AppView.LEADERBOARD: return <Leaderboard onBack={() => navigateTo(AppView.STUDENT_HOME)} onNavigate={navigateTo} classStudents={currentClass?.students || []} currentUser={user!} />;
      case AppView.PROFILE: 
        return <Profile user={user!} achievements={currentClass?.achievements || []} milestones={currentClass?.milestones || []} onLogout={logout} onNavigate={navigateTo} />;
      case AppView.REWARDS: 
        return <Rewards onBack={() => navigateTo(AppView.STUDENT_HOME)} onNavigate={navigateTo} user={user!} classStudents={currentClass?.students || []} />;
      case AppView.TEACHER_HOME: return <TeacherHome user={user!} classes={classes.map(c => ({ id: c.id, name: c.name, studentCount: c.students.length }))} onClassClick={(id) => { setSelectedClassId(id); navigateTo(AppView.TEACHER_CLASS_DETAIL); }} onLogout={logout} onAddClass={(name) => setClasses([...classes, { id: Date.now().toString(), name, code: Math.random().toString(36).substr(2, 6).toUpperCase(), students: [], rewards: [...DEFAULT_REWARDS], milestones: [...DEFAULT_MILESTONES], achievements: [...DEFAULT_ACHIEVEMENTS], library: [] }])} />;
      case AppView.TEACHER_CLASS_DETAIL:
        return (
          <TeacherClassDetail 
            classData={currentClass || { id: '0', name: '', code: '', students: [], rewards: [], milestones: [], achievements: [], library: [] }}
            onBack={() => navigateTo(AppView.TEACHER_HOME)} 
            onDeleteClass={() => {
              setClasses(prev => prev.filter(c => c.id !== selectedClassId));
              navigateTo(AppView.TEACHER_HOME);
            }}
            onDeleteStudent={(sid) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, students: c.students.filter(s => s.id !== sid) } : c))}
            onToggleStudentVisibility={(sid) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, students: c.students.map(s => s.id === sid ? { ...s, hidden: !s.hidden } : s) } : c))}
            onAddStudent={(n, p) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, students: [...c.students, { id: Date.now().toString(), name: n, password: p, books: 0, avatar: NEW_BOY_AVATAR, hidden: false, isFrozen: false, finishedBookIds: [], pendingBooks: [] }] } : c))}
            onAddReward={(t, tg, i) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, rewards: [...c.rewards, { id: Date.now().toString(), title: t, targetBooks: tg, image: i }] } : c))}
            onDeleteReward={(rid) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, rewards: c.rewards.filter(r => r.id !== rid) } : c))}
            onAddMilestone={() => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, milestones: [...c.milestones, { id: Date.now().toString(), label: 'Yeni Madalya', emoji: '🏅', target: 10 }] } : c))}
            onUpdateMilestone={(mid, u) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, milestones: c.milestones.map(m => m.id === mid ? { ...m, ...u } : m) } : c))}
            onDeleteMilestone={(mid) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, milestones: c.milestones.filter(m => m.id !== mid) } : c))}
            onAddAchievement={() => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, achievements: [...c.achievements, { id: Date.now().toString(), title: 'Yeni Rozet', description: '', icon: 'star', unlocked: false, color: 'blue' }] } : c))}
            onUpdateAchievement={(aid, u) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, achievements: c.achievements.map(a => a.id === aid ? { ...a, ...u } : a) } : c))}
            onDeleteAchievement={(aid) => setClasses(prev => prev.map(c => c.id === selectedClassId ? { ...c, achievements: c.achievements.filter(a => a.id !== aid) } : c))}
            onAddBookToLibrary={handleAddBookToLibrary}
            onDeleteBookFromLibrary={handleDeleteBookFromLibrary}
            onAssignBookToStudent={handleAssignBook}
            onUpdateStudentBooks={handleUpdateStudentBooks}
            onToggleBookApproval={handleToggleBookApproval}
            onUpdateStudentAvatar={handleUpdateStudentAvatar}
            onApprovePendingBook={handleApprovePendingBook}
            onToggleFreezeStudent={handleToggleFreezeStudent}
          />
        );
      default: return <Landing onStudentClick={() => navigateTo(AppView.STUDENT_LOGIN)} onTeacherClick={() => navigateTo(AppView.TEACHER_LOGIN)} />;
    }
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen transition-colors duration-300`}>
      <div className="max-w-md mx-auto min-h-screen bg-background-light dark:bg-background-dark shadow-2xl relative overflow-x-hidden">
        {renderView()}
        <button onClick={() => setDarkMode(!darkMode)} className="fixed top-4 left-4 z-50 p-2 bg-white/20 dark:bg-black/20 backdrop-blur rounded-full text-sm border border-black/5 dark:border-white/5">
          <span className="material-symbols-outlined text-[18px]">{darkMode ? 'light_mode' : 'dark_mode'}</span>
        </button>
      </div>
    </div>
  );
};

export default App;
