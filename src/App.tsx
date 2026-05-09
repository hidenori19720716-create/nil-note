import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Menu, ListMusic, ArrowRight, Plus, Sparkles, Check, BrainCircuit, RefreshCw, Trash2, ArrowLeft, CheckCheck, Trophy, LogIn, LogOut, Library, Share2, Copy, User as UserIcon, Moon, Sun, MessageSquare, Send, Globe, Bell, Heart, BookMarked, Camera, CircleHelp } from 'lucide-react';
import { generateExamples } from './services/ai';
import { Word, Example, UserStats, Playlist, FeedItem , Follow, Conversation, DMMessage, Notification, Activity, GlobalDictItem } from './types';
import { cn } from './utils';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, query, onSnapshot, setDoc, updateDoc, getDocs, deleteDoc, writeBatch, orderBy, getDoc, limit, where } from 'firebase/firestore';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (window.localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  // Firestore specific states
  const [words, setWords] = useState<Word[]>([]);
  const [wordsLoading, setWordsLoading] = useState(true);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<UserStats[]>([]);
  const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  
  const searchParams = new URLSearchParams(window.location.search);
  const initialPlaylistId = searchParams.get('playlist');

  const [currentView, setCurrentView] = useState<'list' | 'playlists' | 'add' | 'quiz' | 'leaderboard' | 'shared-playlist' | 'feed' | 'inbox' | 'chat'>(initialPlaylistId ? 'shared-playlist' : 'list');
  const [sharedPlaylistId, setSharedPlaylistId] = useState<string | null>(initialPlaylistId);
  const [follows, setFollows] = useState<Follow[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState('');
  const [activePlaylistForQuiz, setActivePlaylistForQuiz] = useState<Playlist | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      
      if (u) {
        // Initialize user stats object if it doesn't exist
        const initUser = async () => {
          try {
            const userRef = doc(db, 'users', u.uid);
            const userSnap = await getDoc(userRef);
            if (!userSnap.exists()) {
              await setDoc(userRef, {
                username: u.displayName || 'Unknown Student',
                photoURL: u.photoURL,
                email: u.email,
                totalUnknownScore: 0,
                addedWordsCount: 0,
                updatedAt: Date.now()
              });
            } else {
              if (u.email && userSnap.data().email !== u.email) {
                await updateDoc(userRef, { email: u.email });
              }
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, 'users');
          }
        };
        initUser();
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync Words, Playlists, and Current User Stats
  useEffect(() => {
    if (!user) return;
    
    const wordsRef = collection(db, 'users', user.uid, 'words');
    const qWords = query(wordsRef, orderBy('createdAt', 'desc'));
    
    const unsubWords = onSnapshot(qWords, (snapshot) => {
      const data: Word[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Word);
      });
      setWords(data);
      setWordsLoading(false);
    }, (error) => {
      setWordsLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'users/words');
    });

    
    const followsRef = collection(db, 'follows');
    const unsubFollows = onSnapshot(followsRef, snapshot => {
      const data: Follow[] = [];
      snapshot.forEach(d => data.push({ id: d.id, ...d.data() } as Follow));
      setFollows(data);
    }, e => handleFirestoreError(e, OperationType.LIST, 'follows'));

    const notifsRef = collection(db, 'notifications');
    const qNotifs = query(notifsRef, where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubNotifs = onSnapshot(qNotifs, snapshot => {
      const data: Notification[] = [];
      snapshot.forEach(d => data.push({ id: d.id, ...d.data() } as Notification));
      setNotifications(data);
    }, e => handleFirestoreError(e, OperationType.LIST, 'notifications'));

    const activitiesRef = collection(db, 'activities');
    const qActivities = query(activitiesRef, orderBy('createdAt', 'desc'), limit(50));
    const unsubActivities = onSnapshot(qActivities, (snapshot) => {
      const data: Activity[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Activity);
      });
      setActivities(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'activities'));

    const playlistsRef = collection(db, 'playlists');
    const qPlaylists = query(playlistsRef, where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubPlaylists = onSnapshot(qPlaylists, (snapshot) => {
      const data: Playlist[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Playlist);
      });
      setMyPlaylists(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'playlists'));

    const userRef = doc(db, 'users', user.uid);
    const unsubUser = onSnapshot(userRef, (doc) => {
      if (doc.exists()) setUserStats({ id: doc.id, ...doc.data() } as UserStats);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'users'));

    return () => { unsubWords(); unsubUser(); unsubPlaylists(); };
  }, [user]);

  // Sync Leaderboard
  useEffect(() => {
    if (currentView !== 'leaderboard') return;
    
    const usersRef = collection(db, 'users');
    const qLeaderboard = query(usersRef, where('totalUnknownScore', '>=', 0), orderBy('totalUnknownScore', 'desc'), limit(50));
    const unsub = onSnapshot(qLeaderboard, (snapshot) => {
      const data: UserStats[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as UserStats);
      });
      setLeaderboard(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'users'));
    
    return () => unsub();
  }, [currentView]);


  const login = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        console.warn('Login popup closed by user.');
      } else {
        console.error('Login error:', error);
      }
    }
  };

  const logout = () => signOut(auth);

  const handleAddWord = async (wordData: Omit<Word, 'id' | 'createdAt' | 'updatedAt' | 'mastered'>, redirect: boolean = true) => {
    if (!user || !userStats) return;
    
    try {
      const batch = writeBatch(db);
      
      const newWordRef = doc(collection(db, 'users', user.uid, 'words'));
      const newWord: Word = {
        ...wordData,
        id: newWordRef.id,
        mastered: false,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      batch.set(newWordRef, newWord);
      // Add activity feed
      const activityRef = doc(collection(db, 'messages'));
      batch.set(activityRef, {
        type: 'activity',
        userId: user.uid,
        username: userStats.username || user.displayName || 'Unknown Student',
        photoURL: user.photoURL || null,
        word: wordData.word,
        timestamp: Date.now()
      });

      // Save to global dictionary
      const globalWordRef = doc(db, 'globalDictionary', wordData.word.toLowerCase());
      const globalWordSnap = await getDoc(globalWordRef);
      if (!globalWordSnap.exists()) {
         batch.set(globalWordRef, {
            word: wordData.word.toLowerCase(),
            meaning: wordData.meaning,
            examples: wordData.examples || [],
            definitions: wordData.definitions || {},
            difficulty: wordData.difficulty || 10,
            discovererId: user.uid,
            discovererName: user.displayName || 'Unknown',
            createdAt: Date.now()
         });
      }
      
      const userRef = doc(db, 'users', user.uid);
      const scoreIncrement = wordData.shared ? 0 : wordData.difficulty;
      
      batch.update(userRef, {
        totalUnknownScore: userStats.totalUnknownScore + scoreIncrement,
        addedWordsCount: userStats.addedWordsCount + 1,
        updatedAt: Date.now(),
        username: userStats.username || user.displayName || 'Unknown Student',
        // Make sure photoURL is always string or null, never undefined.
        photoURL: user.photoURL || null
      });
      
      await batch.commit();
      if (redirect) setCurrentView('list');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'users/words');
    }
  };

  const handleDeleteWord = async (wordToDelete: Word) => {
    const { id, difficulty, shared } = wordToDelete;
    if (!user || !userStats) return;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'users', user.uid, 'words', id));
      
      const scoreDecrement = shared ? 0 : difficulty; 
      
      batch.update(doc(db, 'users', user.uid), {
        totalUnknownScore: Math.max(0, userStats.totalUnknownScore - scoreDecrement),
        addedWordsCount: Math.max(0, userStats.addedWordsCount - 1),
        updatedAt: Date.now()
      });
      await batch.commit();
    } catch(err) {
      handleFirestoreError(err, OperationType.DELETE, 'users/words');
    }
  };

  const handleUpdateWord = async (id: string, updates: Partial<Word>) => {
    if (!user) return;
    try {
      const wordRef = doc(db, 'users', user.uid, 'words', id);
      await updateDoc(wordRef, {
        ...updates,
        updatedAt: Date.now()
      });
    } catch(err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users/words');
    }
  };

  const handleToggleMastered = async (id: string, currentMastered: boolean, difficulty: number) => {
    if (!user || !userStats) return;
    try {
      const wordRef = doc(db, 'users', user.uid, 'words', id);
      await updateDoc(wordRef, { 
        mastered: !currentMastered,
        updatedAt: Date.now()
      });
      // Point update logic removed as per user request - points stay the same regardless of mastery
    } catch(err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users/words');
    }
  }

  
  
  const handleNotificationsRead = async () => {
    notifications.forEach(async n => {
       if (!n.read) {
          try {
             await updateDoc(doc(db, 'notifications', n.id), { read: true });
          } catch(e) { }
       }
    })
  };

  const handleFollow = async (targetId: string) => {
    if (!user) return;
    try {
      const followRef = doc(collection(db, 'follows'));
      await setDoc(followRef, {
        followerId: user.uid,
        followingId: targetId,
        createdAt: Date.now()
      });
      // create Notification
      const notifRef = doc(collection(db, 'notifications'));
      await setDoc(notifRef, {
        userId: targetId,
        fromUserId: user.uid,
        type: 'follow',
        read: false,
        createdAt: Date.now()
      });
    } catch(e) {
      console.error(e);
    }
  };

  const handleUnfollow = async (targetId: string) => {
    if (!user) return;
    try {
       const toDelete = follows.find(f => f.followerId === user.uid && f.followingId === targetId);
       if (toDelete) {
          await deleteDoc(doc(db, 'follows', toDelete.id));
       }
    } catch(e) {
       console.error(e);
    }
  };

  const handleMessageClick = async (targetId: string) => {
    if (!user) return;
    setActiveChatUserId(targetId);
    setCurrentView('chat');
  };

  const handleSendMessage = async (msg: string) => {
    if (!user || !userStats) return;
    try {
      const activityRef = doc(collection(db, 'activities'));
      await setDoc(activityRef, {
        userId: user.uid,
        username: userStats.username || user.displayName || 'Unknown',
        type: 'message',
        message: msg,
        createdAt: Date.now()
      });
    } catch(e) {
      handleFirestoreError(e, OperationType.CREATE, 'activities');
    }
  };

  const handleCreatePlaylist = async (title: string, selectedWords: Word[]) => {
    if (!user) return;
    try {
       const newPlaylistRef = doc(collection(db, 'playlists'));
       const playlist: Playlist = {
         id: newPlaylistRef.id,
         title,
         ownerId: user.uid,
         ownerName: user.displayName || 'Unknown',
         isPublic: true,
         words: selectedWords.map(w => {
           const { mastered, createdAt, updatedAt, ...rest } = w;
           return rest;
         }),
         createdAt: Date.now(),
         updatedAt: Date.now()
       };
       await setDoc(newPlaylistRef, playlist);
       setCurrentView('playlists');
    } catch(err) {
       handleFirestoreError(err, OperationType.CREATE, 'playlists');
    }
  }


  if ((!user || authLoading) && !sharedPlaylistId) {
    if (authLoading) {
      return (
        <div className="fixed inset-0 bg-[#f5f5f7] dark:bg-black z-50 flex items-center justify-center">
          <div className="space-y-6 flex flex-col items-center animate-in fade-in zoom-in duration-300">
             <figure className="h-32 flex items-center justify-center pointer-events-none select-none" style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}>
                 <img src="/logo.png" alt="nil note logo" className="h-full w-auto object-contain invert dark:invert-0 opacity-90 pointer-events-none select-none drop-shadow-sm" style={{ WebkitTouchCallout: 'none' }} />
             </figure>
             <h1 className="text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7] lowercase">nil note</h1>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen text-[#1d1d1f] dark:text-[#f5f5f7] font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden z-0 bg-[#f5f5f7] dark:bg-black animate-in fade-in duration-300">
        <div className="ambient-bg">
          <div className="ambient-blob bg-[#ff3b30] dark:bg-[#ff453a] w-[500px] h-[500px] top-[-10%] left-[-10%] mix-blend-normal"></div>
          <div className="ambient-blob bg-[#007aff] dark:bg-[#0a84ff] w-[600px] h-[600px] top-[20%] right-[-10%] mix-blend-normal" style={{ animationDelay: '2s' }}></div>
          <div className="ambient-blob bg-[#ffcc00] dark:bg-[#ffd60a] w-[550px] h-[550px] bottom-[-20%] left-[20%] mix-blend-normal opacity-50" style={{ animationDelay: '4s' }}></div>
        </div>
        <div className="max-w-md w-full apple-glass border border-white/20 dark:border-white/5 rounded-[40px] p-10 text-center space-y-10 relative z-10 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] animate-in fade-in slide-in-from-bottom-8 duration-300">
          <figure className="h-32 flex items-center justify-center pointer-events-none select-none" style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}>
             <img src="/logo.png" alt="nil note logo" className="h-full w-auto object-contain invert dark:invert-0 opacity-90 pointer-events-none select-none drop-shadow-sm" style={{ WebkitTouchCallout: 'none' }} />
          </figure>
          <div className="space-y-3">
             <h1 className="text-4xl font-semibold tracking-tight">nil note</h1>
             <p className="text-[#1d1d1f]/60 dark:text-[#f5f5f7]/60 font-medium text-[15px]">Build notebook. Compete globally.</p>
          </div>
          <button
            onClick={login}
            className="w-full h-14 flex items-center justify-center gap-3 apple-glass hover:opacity-80 text-[#1d1d1f] dark:text-[#f5f5f7] font-semibold text-[17px] hover:scale-[0.98] active:scale-95 transition-all rounded-[20px] shadow-sm"
          >
            <LogIn strokeWidth={1.25} className="w-5 h-5" />
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#1d1d1f] dark:text-[#f5f5f7] font-sans relative z-0 bg-[#f5f5f7] dark:bg-black">
      <div className="ambient-bg">
        <div className="ambient-blob bg-blue-400 dark:bg-[#2c1b54] w-96 h-96 top-[10%] left-[10%] mix-blend-multiply dark:mix-blend-screen"></div>
        <div className="ambient-blob bg-purple-300 dark:bg-[#43143c] w-80 h-80 top-[40%] right-[10%] mix-blend-multiply dark:mix-blend-screen" style={{ animationDelay: '2s' }}></div>
        <div className="ambient-blob bg-emerald-200 dark:bg-[#123524] w-[500px] h-[500px] bottom-[-10%] left-[30%] mix-blend-multiply dark:mix-blend-screen" style={{ animationDelay: '4s' }}></div>
      </div>
    <header className="fixed top-0 inset-x-0 apple-glass border-b border-white/40 dark:border-white/10 z-50 flex flex-col">
        <div className="h-16 flex items-center justify-between px-4 max-w-5xl mx-auto w-full relative">
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
             <figure className="h-10 flex items-center justify-center pointer-events-auto cursor-pointer" onClick={() => { window.history.pushState({}, '', '/'); setCurrentView('list'); setSharedPlaylistId(null); setActivePlaylistForQuiz(null); }}>
                <img src="/logo.png" alt="nil note logo" className={cn("h-full w-auto object-contain invert dark:invert-0 drop-shadow-sm select-none transition-all duration-300", ['add', 'quiz', 'chat', 'shared-playlist'].includes(currentView) ? "scale-[1.1] sm:scale-100 translate-y-0" : "opacity-90 scale-[1.6] sm:scale-[1.8] translate-y-2 sm:translate-y-2.5")} style={{ WebkitTouchCallout: 'none' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.style.display = 'flex'; }} />
                <div className="hidden w-10 h-10 bg-gradient-to-br from-[#1d1d1f] to-[#3a3a3c] dark:from-white dark:to-[#e5e5ea] items-center justify-center text-white dark:text-[#1d1d1f] rounded-[14px] shadow-sm border border-white/20 dark:border-black/10">
                  <BookOpen strokeWidth={1.25} className="w-5 h-5" />
                </div>
             </figure>
          </div>
          
          <div className="flex-1 flex items-center justify-start z-10 gap-4">
            {['add', 'quiz', 'chat', 'shared-playlist'].includes(currentView) ? (
              <button
                 onClick={() => {
                    window.history.pushState({}, '', '/');
                    setCurrentView('list');
                    setSharedPlaylistId(null);
                    setActivePlaylistForQuiz(null);
                 }}
                 className="flex items-center gap-1 text-[#1d1d1f] dark:text-[#f5f5f7] font-bold text-sm bg-black/5 dark:bg-white/10 px-4 py-2 rounded-2xl active:opacity-70 transition-all hover:bg-black/10 dark:hover:bg-white/20 shrink-0"
              >
                 <ArrowLeft strokeWidth={2.5} className="w-4 h-4" /> 
                 Back
              </button>
            ) : null}
          </div>
          
          <div className="flex items-center gap-2 flex-1 justify-end shrink-0 z-10">
             <button 
               onClick={() => setShowMenu(!showMenu)}
               className="p-2 apple-button shrink-0 relative flex items-center justify-center"
             >
               <Menu strokeWidth={1.5} className="w-6 h-6" />
               {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white dark:border-black shadow-sm pulse"></span>
               )}
             </button>
             
             {showMenu && (
               <>
                 <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)}></div>
                 <div className="absolute top-full right-0 mt-3 w-56 apple-glass border border-white/40 dark:border-white/10 rounded-2xl shadow-xl flex flex-col p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                   {user && (
                      <button onClick={() => {
                         setTempName(userStats?.username || user.displayName || '');
                         setIsEditingProfile(true);
                         setShowMenu(false);
                      }} className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full">
                         <UserIcon strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                         <span className="truncate font-bold tracking-tight text-sm flex-1">{userStats?.username || user.displayName || 'Set Name'}</span>
                      </button>
                   )}
                   
                   <button 
                     onClick={async () => {
                        setShowMenu(false);
                        try {
                           const qAdmin = query(collection(db, 'users'), where('email', '==', 'hidenori19720716@gmail.com'));
                           const adminSnap = await getDocs(qAdmin);
                           if (!adminSnap.empty) {
                              setActiveChatUserId(adminSnap.docs[0].id);
                              setCurrentView('chat');
                           } else {
                              alert('Developer account not found yet!');
                           }
                        } catch(e) { console.error(e); }
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Send strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Contact Developer</span>
                   </button>
                   <button 
                     onClick={() => {
                        setShowMenu(false);
                        const link = "https://ais-pre-d44gybgksgdz4p7h6uegqr-386528757659.asia-east1.run.app";
                        const msg = encodeURIComponent("一緒に英語の勉強しよう！ " + link);
                        if (navigator.share) {
                          navigator.share({ title: 'Vocab App', text: '一緒に英語の勉強しよう！', url: link }).catch(() => {});
                        } else {
                          // Try window.open directly for LINE
                          const choice = window.confirm("Share via LINE? (Cancel for WhatsApp, or copy link)");
                          if (choice) {
                             window.open(`https://line.me/R/msg/text/?${msg}`, '_blank');
                          } else {
                             const choice2 = window.confirm("Share via WhatsApp?");
                             if (choice2) {
                               window.open(`https://wa.me/?text=${msg}`, '_blank');
                             } else {
                               navigator.clipboard.writeText(link).then(() => alert('Copied link to clipboard.'));
                             }
                          }
                        }
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Share2 strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Share App</span>
                   </button>
                   <button 
                     onClick={() => {
                        setTheme(theme === 'dark' ? 'light' : 'dark');
                        setShowMenu(false);
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     {theme === 'dark' ? <Sun strokeWidth={1.5} className="w-5 h-5 opacity-70" /> : <Moon strokeWidth={1.5} className="w-5 h-5 opacity-70" />}
                     <span className="font-bold tracking-tight text-sm">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                   </button>
                   <div className="h-px bg-black/5 dark:bg-white/10 my-1 mx-2"></div>
                   {user && (
                        <button
                           onClick={() => {
                             logout();
                             setShowMenu(false);
                           }}
                           className="flex items-center gap-3 px-3 py-3 hover:bg-red-500/10 rounded-xl transition-colors text-left w-full text-red-500 dark:text-red-400"
                        >
                          <LogOut strokeWidth={1.5} className="w-5 h-5" />
                          <span className="font-bold tracking-tight text-sm">Sign Out</span>
                        </button>
                   )}
                 </div>
               </>
             )}
          </div>
        </div>
        
        {!['add', 'quiz', 'chat', 'shared-playlist'].includes(currentView) && (
          <nav className="flex items-center justify-between sm:justify-center gap-2 sm:gap-6 px-6 sm:px-4 pb-3 pt-3 sm:pt-4 max-w-5xl mx-auto w-full pointer-events-auto overflow-hidden">
                <button
                  onClick={() => setCurrentView('list')}
                  className={cn("flex flex-col items-center justify-center p-2 transition-all", currentView === 'list' ? 'text-black dark:text-white scale-110' : 'text-black/40 dark:text-white/40 hover:text-black/70 dark:hover:text-white/70')}
                >
                  <BookOpen strokeWidth={currentView === 'list' ? 2 : 1.5} className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  onClick={() => setCurrentView('playlists')}
                  className={cn("flex flex-col items-center justify-center p-2 transition-all", currentView === 'playlists' ? 'text-black dark:text-white scale-110' : 'text-black/40 dark:text-white/40 hover:text-black/70 dark:hover:text-white/70')}
                >
                  <ListMusic strokeWidth={currentView === 'playlists' ? 2 : 1.5} className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  onClick={() => setCurrentView('quiz')}
                  className={cn("flex flex-col items-center justify-center p-2 transition-all", currentView === 'quiz' ? 'text-black dark:text-white scale-110' : 'text-black/40 dark:text-white/40 hover:text-black/70 dark:hover:text-white/70')}
                >
                  <CircleHelp strokeWidth={currentView === 'quiz' ? 2 : 1.5} className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  onClick={() => setCurrentView('inbox')}
                  className={cn("flex flex-col items-center justify-center p-2 transition-all", ['inbox', 'chat'].includes(currentView) ? 'text-black dark:text-white scale-110' : 'text-black/40 dark:text-white/40 hover:text-black/70 dark:hover:text-white/70')}
                >
                  <MessageSquare strokeWidth={['inbox', 'chat'].includes(currentView) ? 2 : 1.5} className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  onClick={() => setCurrentView('leaderboard')}
                  className={cn("flex flex-col items-center justify-center p-2 transition-all", currentView === 'leaderboard' ? 'text-black dark:text-white scale-110' : 'text-black/40 dark:text-white/40 hover:text-black/70 dark:hover:text-white/70')}
                >
                  <Trophy strokeWidth={currentView === 'leaderboard' ? 2 : 1.5} className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  onClick={() => setCurrentView('feed')}
                  className={cn("flex flex-col items-center justify-center p-2 transition-all", currentView === 'feed' ? 'text-black dark:text-white scale-110' : 'text-black/40 dark:text-white/40 hover:text-black/70 dark:hover:text-white/70')}
                >
                  <Globe strokeWidth={currentView === 'feed' ? 2 : 1.5} className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
          </nav>
        )}
    </header>

      <main className="pt-32 pb-24 px-4 sm:px-6 max-w-5xl mx-auto min-h-screen flex flex-col">
        {isEditingProfile && (
           <div className="fixed inset-0 bg-black/60 apple-glass z-50 flex items-center justify-center p-4">
              <div className="apple-glass rounded-[2rem] p-8 max-w-sm w-full shadow-2xl">
                 <h3 className="text-3xl font-semibold mb-6 tracking-tight  text-[#1d1d1f] dark:text-[#f5f5f7]">Profile</h3>
                 <div className="mb-6">
                    <label className="block text-xs text-neutral-500 font-medium font-semibold tracking-normal mb-2 opacity-50">Display Name</label>
                    <input 
                       type="text" 
                       value={tempName} 
                       onChange={e => setTempName(e.target.value)}
                       className="w-full px-5 py-4 apple-glass rounded-[20px] outline-none transition-all text-[#1d1d1f] dark:text-[#f5f5f7] font-bold focus:ring-2 ring-black/5"
                    />
                 </div>
                 <div className="flex gap-3">
                     <button onClick={() => setIsEditingProfile(false)} className="flex-1 py-4 font-bold apple-button shrink-0  text-xs text-neutral-500 font-medium tracking-widest">Cancel</button>
                     <button onClick={async () => {
                        if (user && tempName.trim()) {
                           try {
                             await updateDoc(doc(db, 'users', user.uid), { username: tempName.trim(), updatedAt: Date.now() });
                             setIsEditingProfile(false);
                           } catch (e) {
                             handleFirestoreError(e, OperationType.UPDATE, 'users');
                           }
                        }
                     }} disabled={!tempName.trim()} className="flex-1 py-4 font-bold apple-button apple-button-primary shrink-0 rounded-2xl disabled:opacity-50  text-xs text-neutral-500 font-medium tracking-widest shadow-xl">Save</button>
                 </div>
              </div>
           </div>
        )}

        {currentView === 'list' && (
          <VocabList 
            words={words} 
            userStats={userStats}
            isLoading={wordsLoading}
            onDelete={handleDeleteWord}
            onToggleMastered={handleToggleMastered}
            onUpdateWord={handleUpdateWord}
          />
        )}
        {currentView === 'playlists' && (
          <PlaylistsView 
             words={words}
             playlists={myPlaylists}
             onCreatePlaylist={handleCreatePlaylist}
             onDeletePlaylist={async (id) => {
                await deleteDoc(doc(db, 'playlists', id));
             }}
             onQuizPlaylist={(p) => {
                 setActivePlaylistForQuiz(p);
                 setCurrentView('quiz');
             }}
          />
        )}
        {currentView === 'add' && (
          <AddWord onSave={handleAddWord} />
        )}
        {currentView === 'leaderboard' && (
          <Leaderboard 
            users={leaderboard} 
            currentUserId={user?.uid || ''} 
            activities={activities} 
            follows={follows}
            onFollow={handleFollow}
            onUnfollow={handleUnfollow}
            onMessageClick={handleMessageClick}
          />
        )}
        

        {currentView === 'quiz' && (
          <QuizMode 
            words={activePlaylistForQuiz ? words.filter(w => activePlaylistForQuiz.words.some(pw => pw.id === w.id)) : words} 
            onFinish={() => {
              setCurrentView(activePlaylistForQuiz ? 'playlists' : 'list');
              setActivePlaylistForQuiz(null);
            }}
            onToggleMastered={(id, m) => handleToggleMastered(id, m, 0)}
          />
        )}
        
        {currentView === 'inbox' && (
          <InboxView currentUser={user} onChatSelect={(uid) => { setActiveChatUserId(uid); setCurrentView('chat'); }} notifications={notifications} onNotificationsRead={handleNotificationsRead} />
        )}
        {currentView === 'chat' && activeChatUserId && (
          <ChatView currentUser={user} otherUserId={activeChatUserId} onBack={() => setCurrentView('inbox')} />
        )}

        {currentView === 'feed' && (
          <GlobalFeedView currentUser={user} onAddWord={(w) => handleAddWord({ ...w, shared: true }, false)} existingWords={words} />
        )}
        {currentView === 'shared-playlist' && sharedPlaylistId && (
          <SharedPlaylistView 
             playlistId={sharedPlaylistId} 
             currentUser={user} 
             onAddWord={(w) => handleAddWord({ ...w, shared: true }, false)}
             existingWords={words}
          />
        )}
      </main>
      
      {/* FAB Add Button */}
      {user && currentView !== 'add' && currentView !== 'quiz' && currentView !== 'chat' && (
         <button
           onClick={() => setCurrentView('add')}
           className="fixed bottom-8 right-8 w-14 h-14 bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-[#1d1d1f] dark:text-[#f5f5f7] border border-black/5 dark:border-white/5 rounded-[24px] shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(255,255,255,0.05)] flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 z-50 group backdrop-blur-xl"
         >
           <Plus strokeWidth={1.5} className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
         </button>
      )}
    </div>
  );
}

// ----------------------
// VocabList Component
// ----------------------
function VocabList({ words, userStats, isLoading, onDelete, onToggleMastered, onUpdateWord }: { words: Word[], userStats: UserStats | null, isLoading?: boolean, onDelete: (w: Word) => void, onToggleMastered: (id: string, m: boolean, d: number) => void, onUpdateWord: (id: string, updates: Partial<Word>) => void }) {
  const [filter, setFilter] = useState<'all' | 'word' | 'idiom'>('all');

  const filteredWords = words.filter(w => {
    const isIdiom = w.word.trim().includes(' ');
    if (filter === 'word') return !isIdiom;
    if (filter === 'idiom') return isIdiom;
    return true;
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 opacity-50 animate-in fade-in duration-500 delay-300 fill-mode-backwards">
        <div className="w-10 h-10 border-4 border-black/20 dark:border-white/20 border-t-[#007aff] rounded-full animate-spin mb-4"></div>
        <p className="text-[#1d1d1f]/70 dark:text-[#f5f5f7]/70 font-semibold text-sm">Loading Notebook...</p>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 mt-12 opacity-50">
        <div className="w-20 h-20 flex items-center justify-center mb-6 text-[#1d1d1f] dark:text-[#f5f5f7]">
          <Sparkles strokeWidth={1.25} className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-[#1d1d1f] dark:text-[#f5f5f7] mb-2 tracking-tight ">[Notebook Empty]</h2>
        <p className="text-[#1d1d1f]/70 dark:text-[#f5f5f7]/70 max-w-sm mb-6 font-sans leading-relaxed tracking-normal text-xs">// ADD_WORDS_TO_START</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="p-8 sm:p-12 apple-glass-card flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden group">
         {/* Glass Sculpture effect using glowing radials and a large trophy icon */}
         
         <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-white/20 dark:from-white/5 to-transparent pointer-events-none mix-blend-overlay"></div>
         
         <div className="relative z-10 text-center sm:text-left">
            <p className="text-[11px] font-semibold text-black/50 dark:text-white/50 tracking-[0.2em]  mb-1 drop-shadow-sm">SCORE</p>
            <div className="text-6xl sm:text-7xl font-semibold tracking-tighter text-black/60 dark:text-white/60 drop-shadow-sm">
               {userStats?.totalUnknownScore || 0} <span className="text-2xl opacity-60 font-semibold  font-bold tracking-tight">pts</span>
            </div>
         </div>
         <div className="flex flex-col items-center sm:items-end gap-3 relative z-10 w-full sm:w-auto">
            <div className="flex gap-2">
               <div className="px-5 py-2 apple-glass rounded-full text-xs font-semibold tracking-wider text-[#1d1d1f] dark:text-[#f5f5f7] shadow-sm">
                  {words.length} <span className="opacity-60 font-medium ml-1 text-[10px] ">Items in Arena</span>
               </div>
            </div>
            
            {/* Filter Toggle */}
            <div className="flex p-1 apple-glass rounded-full w-full sm:w-auto shadow-inner">
               {(['all', 'word', 'idiom'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={cn(
                      "flex-1 sm:flex-none px-6 py-2 text-xs font-semibold tracking-wide transition-all rounded-full ",
                      filter === f ? "bg-white dark:bg-[#1d1d1f] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-md border border-black/5 dark:border-white/10 scale-105" : "text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white"
                    )}
                  >
                    {f === 'word' ? 'Words' : f === 'idiom' ? 'Idioms' : 'All'}
                  </button>
               ))}
            </div>
         </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
        {filteredWords.map((w) => (
          <div key={w.id} className="p-4 sm:p-8 apple-glass-card rounded-[20px] sm:rounded-[24px] transition-all hover:scale-[1.02] active:scale-[0.98] relative group shadow-xl">
            <div className="flex justify-between items-start mb-3 sm:mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl sm:text-3xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tighter leading-tight">{w.word}</h3>
                  {w.word.trim().includes(' ') && (
                    <span className="px-2 py-0.5 bg-neutral-100 dark:bg-white/10 text-[10px] sm:text-[11px] text-neutral-400 font-medium font-semibold tracking-tighter rounded-md opacity-60">IDM</span>
                  )}
                </div>
                <p className="text-[15px] sm:text-lg text-black/60 dark:text-white/60 font-medium leading-snug sm:leading-relaxed">{w.meaning}</p>
                
                <div className="mt-2 sm:mt-4 flex items-center gap-2">
                  <span className="px-2 py-0.5 sm:px-3 sm:py-1 apple-glass text-[#1d1d1f] dark:text-[#f5f5f7] text-[10px] sm:text-xs text-neutral-500 font-bold sm:font-semibold tracking-wider rounded sm:rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
                     DIFF: {w.difficulty}
                  </span>
                  
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => onToggleMastered(w.id, w.mastered, w.difficulty)}
                  className={cn("p-2 sm:p-3 rounded-xl sm:rounded-2xl transition-all shadow-lg active:scale-90", w.mastered ? "bg-emerald-500 text-white" : "apple-button")}
                  title={w.mastered ? "Unmark" : "Mark as mastered"}
                >
                  <Check strokeWidth={1.5} className="w-5 h-5 sm:w-5 sm:h-5" />
                </button>
                <button 
                  onClick={() => onDelete(w)}
                  className="p-2 sm:p-3 apple-button shrink-0 text-red-500 active:scale-90 rounded-xl sm:rounded-2xl"
                >
                  <Trash2 strokeWidth={1.5} className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
            
            {w.definitions && (w.definitions.cambridge || w.definitions.oxford || w.definitions.merriamWebster) && (
              <div className="space-y-3">
                {(() => {
                   const availableDics = [
                     { name: "Cambridge", def: w.definitions!.cambridge, key: 'cambridge' as const },
                     { name: "Oxford", def: w.definitions!.oxford, key: 'oxford' as const },
                     { name: "Merriam-Webster", def: w.definitions!.merriamWebster, key: 'merriamWebster' as const }
                   ].filter(d => d.def);
                   
                   const primaryDict = availableDics.find(d => d.key === 'cambridge') || availableDics[0];
                   
                   if (!primaryDict) return null;
                   
                   return (
                     <div key={primaryDict.key} className="group/def relative text-[13px] sm:text-[15px] apple-glass p-3 sm:p-5 rounded-[16px] sm:rounded-[20px] transition-all shadow-sm">
                       <span className="font-semibold text-[10px] sm:text-[12px] text-[#1d1d1f]/50 dark:text-[#f5f5f7]/50 tracking-wider uppercase block mb-1 sm:mb-1.5">{primaryDict.name}</span>
                       <span className="text-[#1d1d1f]/90 dark:text-[#f5f5f7]/90 font-medium leading-snug sm:leading-[1.6] pr-8 block">"{primaryDict.def}"</span>
                       
                       {availableDics.length > 1 && (
                         <div className="absolute top-3 right-3 opacity-0 group-hover/def:opacity-100 transition-opacity flex flex-col gap-2">
                           <button 
                             onClick={() => {
                               if (confirm(`Keep only the ${primaryDict.name} definition and remove others?`)) {
                                 onUpdateWord(w.id, {
                                   definitions: {
                                     cambridge: primaryDict.key === 'cambridge' ? primaryDict.def : '',
                                     oxford: primaryDict.key === 'oxford' ? primaryDict.def : '',
                                     merriamWebster: primaryDict.key === 'merriamWebster' ? primaryDict.def : '',
                                   }
                                 });
                               }
                             }}
                             className="p-2 apple-button-active hover:scale-110 active:scale-95 transition-all shadow-lg"
                             title="Keep only this definition"
                           >
                              <Check strokeWidth={1.25} className="w-4 h-4" />
                           </button>
                         </div>
                       )}
                     </div>
                   );
                })()}
              </div>
            )}
            
            {w.examples.length > 0 && (
              <div className="mt-3 sm:mt-6 space-y-2 sm:space-y-4 apple-glass p-3 sm:p-6 pt-3 sm:pt-6 rounded-[16px] sm:rounded-[24px] shadow-inner">
                {w.examples.map((ex, i) => (
                  <div key={i} className="text-[13px] sm:text-sm pl-3 sm:pl-4 border-l-2 border-black/10 dark:border-white/10 group-hover:border-black/30 dark:group-hover:border-white/30 transition-colors py-1">
                    <p className="font-bold text-[#1d1d1f] dark:text-[#f5f5f7] leading-snug sm:leading-relaxed">{ex.english}</p>
                    <p className="opacity-60 mt-0.5 sm:mt-1 font-medium italic leading-snug sm:leading-relaxed">{ex.japanese}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ----------------------
// AddWord Component
// ----------------------
function AddWord({ onSave }: { onSave: (w: Omit<Word, 'id'|'createdAt'|'updatedAt'|'mastered'>) => void }) {
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedExamples, setGeneratedExamples] = useState<{examples: Example[], difficulty: number, definitions: {cambridge: string, oxford: string, merriamWebster: string}, meaning?: string} | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [selectedDefinitionSource, setSelectedDefinitionSource] = useState<'cambridge' | 'oxford' | 'merriamWebster' | null>(null);

  const [globalLookHit, setGlobalLookHit] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!word) return;
    setIsGenerating(true);
    
    try {
       const gRef = doc(db, 'globalDictionary', word.toLowerCase());
       const gSnap = await getDoc(gRef);
       if (gSnap.exists()) {
           const gData = gSnap.data() as GlobalDictItem;
           setGlobalLookHit(gData.discovererName);
           setMeaning(gData.meaning);
           setGeneratedExamples({
              examples: gData.examples || [],
              definitions: gData.definitions || {cambridge:'', oxford:'', merriamWebster:''},
              difficulty: gData.difficulty,
              meaning: gData.meaning
           });
           if (gData.examples && gData.examples.length > 0) {
               setSelectedIndices(new Set([0]));
           }
           if (gData.definitions) {
              if (gData.definitions.cambridge) setSelectedDefinitionSource('cambridge');
              else if (gData.definitions.oxford) setSelectedDefinitionSource('oxford');
              else if (gData.definitions.merriamWebster) setSelectedDefinitionSource('merriamWebster');
           }
           setIsGenerating(false);
           return;
       }
    } catch(err) {
       console.error("Global lookup failed", err);
    }

    setGlobalLookHit(null);
    const data = await generateExamples(word, meaning);
    
    if (data.error) {
       alert(data.error);
       setIsGenerating(false);
       return;
    }

    setGeneratedExamples(data);
    if (!meaning && data.meaning) {
       setMeaning(data.meaning);
    }
    if (data.examples.length > 0) {
      setSelectedIndices(new Set([0]));
    }
    if (data.definitions) {
      if (data.definitions.cambridge) setSelectedDefinitionSource('cambridge');
      else if (data.definitions.oxford) setSelectedDefinitionSource('oxford');
      else if (data.definitions.merriamWebster) setSelectedDefinitionSource('merriamWebster');
    }
    setIsGenerating(false);
  };

  const handleSave = () => {
    if (!word || !meaning || !generatedExamples) return;
    const wordPayload = {
      word,
      meaning,
      difficulty: generatedExamples.difficulty,
      definitions: {
        cambridge: selectedDefinitionSource === 'cambridge' ? generatedExamples.definitions.cambridge : '',
        oxford: selectedDefinitionSource === 'oxford' ? generatedExamples.definitions.oxford : '',
        merriamWebster: selectedDefinitionSource === 'merriamWebster' ? generatedExamples.definitions.merriamWebster : '',
      },
      examples: generatedExamples.examples.filter((_, i) => selectedIndices.has(i))
    };
    onSave(wordPayload);
  };

    return (
    <div className="max-w-xl mx-auto w-full pt-4 sm:pt-6 animate-in fade-in zoom-in-98 duration-500 font-sans px-2 sm:px-0">
      <div className="text-center mb-6 hidden sm:block">
        <h2 className="text-3xl font-bold tracking-tight text-black dark:text-white">New Entry</h2>
        <p className="opacity-40 font-semibold text-[10px] tracking-widest uppercase mt-2">// EXPAND_KNOWLEDGE</p>
      </div>

      <div className="apple-glass rounded-t-[32px] rounded-b-[40px] sm:rounded-[32px] p-4 sm:p-6 shadow-2xl relative overflow-visible border border-black/5 dark:border-white/5 pb-8 sm:pb-6">
        
        {/* Search Bar equivalent */}
        <div className="bg-black/5 dark:bg-white/10 rounded-[28px] p-1.5 flex items-center relative shadow-inner overflow-hidden max-w-full">
           <input
             type="text"
             placeholder="Type a word or phrase..."
             value={word}
             onChange={(e) => setWord(e.target.value)}
             onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate(); }}
             className="w-full flex-1 min-w-0 bg-transparent px-4 sm:px-5 py-3 sm:py-4 outline-none text-lg sm:text-2xl font-bold placeholder-black/20 dark:placeholder-white/20 text-black dark:text-white"
           />
           <button 
             onClick={handleGenerate}
             disabled={!word || isGenerating}
             className="shrink-0 bg-[#007aff] hover:bg-[#0071e3] text-white p-3 sm:p-4 rounded-[24px] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:scale-100 flex items-center justify-center shadow-lg"
           >
             {isGenerating ? <RefreshCw strokeWidth={2.5} className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <Sparkles strokeWidth={2.5} className="w-5 h-5 sm:w-6 sm:h-6" />}
           </button>
        </div>

        {globalLookHit && (
           <div className="mt-4 px-4 text-center text-[#007aff] font-bold text-xs flex items-center justify-center gap-1.5">
              <Globe strokeWidth={2} className="w-4 h-4" />
              Identified by {globalLookHit}
           </div>
        )}

        {/* Results Area */}
        {generatedExamples && (
          <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            
            <div className="bg-black/5 dark:bg-white/10 rounded-3xl p-5 sm:p-6 mb-4">
              <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-3">Translation / Meaning</label>
              <textarea
                 value={meaning}
                 onChange={e => setMeaning(e.target.value)}
                 className="w-full bg-transparent outline-none text-xl sm:text-2xl font-bold resize-none leading-snug text-black dark:text-white"
                 rows={2}
                 placeholder="Enter meaning..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="apple-glass rounded-3xl p-5 shadow-sm border border-black/5 dark:border-white/5 flex flex-col justify-center">
                <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-2">Level</label>
                <div className="text-3xl font-bold text-black dark:text-white">{generatedExamples.difficulty}</div>
              </div>

              <div className="apple-glass rounded-3xl p-5 shadow-sm border border-black/5 dark:border-white/5 flex flex-col justify-center">
                <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-2">Source Data</label>
                <div className="relative">
                  <select 
                    value={selectedDefinitionSource}
                    onChange={(e) => setSelectedDefinitionSource(e.target.value as any)}
                    className="w-full bg-black/5 dark:bg-white/10 rounded-xl p-3 outline-none text-sm font-semibold text-black dark:text-white appearance-none cursor-pointer pr-8"
                  >
                    <option className="text-black" value="cambridge" disabled={!generatedExamples.definitions.cambridge}>Cambridge</option>
                    <option className="text-black" value="oxford" disabled={!generatedExamples.definitions.oxford}>Oxford</option>
                    <option className="text-black" value="merriamWebster" disabled={!generatedExamples.definitions.merriamWebster}>Merriam-Webster</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">▼</div>
                </div>
              </div>
            </div>

            {/* Dictionary Source Preview */}
            <div className="apple-glass rounded-3xl p-6 italic text-sm font-medium border border-black/5 dark:border-white/5 relative shadow-sm text-black/80 dark:text-white/80">
              <div className="absolute -top-3 left-6 bg-[#1d1d1f] dark:bg-white text-white dark:text-black text-[9px] font-bold tracking-widest px-2 py-0.5 rounded shadow-sm uppercase">Definition</div>
              "{generatedExamples.definitions[selectedDefinitionSource]}"
            </div>

            {/* Example Sentences */}
            <div className="space-y-3 pt-2">
              <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-2 px-2">Example Sentences</label>
              {generatedExamples.examples.map((ex, i) => (
                <div 
                  key={i}
                  onClick={() => {
                    setSelectedIndices(new Set([i]));
                  }}
                  className={cn(
                    "p-5 rounded-[28px] cursor-pointer transition-all border-2",
                    selectedIndices.has(i) 
                      ? "bg-emerald-500/10 border-emerald-500" 
                      : "apple-glass border-transparent hover:border-black/10 dark:hover:border-white/10"
                  )}
                >
                  <div className="flex items-start gap-4">
                     <div className={cn("w-6 h-6 rounded-full shrink-0 flex items-center justify-center border-2 transition-colors mt-0.5", selectedIndices.has(i) ? "border-emerald-500 bg-emerald-500 text-white" : "border-black/20 dark:border-white/20 text-transparent")}>
                        <Check strokeWidth={3} className="w-3 h-3" />
                     </div>
                     <div className="space-y-1">
                        <p className="font-bold text-[15px] leading-snug text-black dark:text-white">{ex.english}</p>
                        <p className="font-semibold text-xs opacity-60 text-black dark:text-white">{ex.japanese}</p>
                     </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="pt-2 sticky bottom-4 z-10 w-full animate-in slide-in-from-bottom-8">
              <button 
                onClick={handleSave}
                disabled={!meaning || selectedIndices.size === 0}
                className="w-full py-5 bg-[#007aff] hover:bg-[#0071e3] text-white rounded-[24px] font-bold text-lg shadow-[0_8px_32px_rgba(0,122,255,0.4)] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
              >
                 <ArrowRight strokeWidth={2.5} className="w-5 h-5" />
                 Save Entry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuizMode({ words, onFinish, onToggleMastered }: { words: Word[], onFinish: () => void, onToggleMastered?: (id: string, mastered: boolean) => void }) {
  const [filter, setFilter] = useState<'all' | 'word' | 'idiom'>('all');
  const [sortOrder, setSortOrder] = useState<'added' | 'difficulty' | 'alphabetical'>('added');
  
  const filteredWords = words.filter(w => {
    const isIdiom = w.word.trim().includes(' ');
    if (filter === 'word') return !isIdiom;
    if (filter === 'idiom') return isIdiom;
    return true;
  });

  const quizWords = [...filteredWords].sort((a, b) => {
    const isIdiomA = a.word.trim().includes(' ') ? 1 : 0;
    const isIdiomB = b.word.trim().includes(' ') ? 1 : 0;
    if (isIdiomA !== isIdiomB) return isIdiomA - isIdiomB;

    if (sortOrder === 'difficulty') return b.difficulty - a.difficulty;
    if (sortOrder === 'alphabetical') return a.word.localeCompare(b.word);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    if (currentIndex >= quizWords.length && quizWords.length > 0) setCurrentIndex(0);
  }, [quizWords.length, currentIndex]);

  // Lock body scroll just in case
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (quizWords.length === 0) {
    return (
      <div className="fixed inset-0 pt-16 z-40 bg-[#f5f5f7] dark:bg-[#000000] flex flex-col items-center justify-center text-center p-8 font-sans">
        <div className="w-20 h-20 border-2 border-dashed border-black/30 dark:border-white/30 rounded-3xl flex items-center justify-center mb-6 text-[#1d1d1f] dark:text-[#f5f5f7]">
          <BookMarked strokeWidth={1} className="w-8 h-8 opacity-50" />
        </div>
        <h2 className="text-xl font-bold mb-4 tracking-tighter">[NO_DATA_FOUND]</h2>
        <button onClick={onFinish} className="px-8 py-3 bg-black text-white dark:bg-white dark:text-black rounded-xl font-semibold mt-4 text-sm transiton-transform active:scale-95">Return to Notebook</button>
      </div>
    );
  }
  
  const current = quizWords[currentIndex];
  if (!current) return null;

  const handleNext = () => {
    if (currentIndex < quizWords.length - 1) {
      if (showAnswer) {
        setShowAnswer(false);
        setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
      } else {
         setCurrentIndex(prev => prev + 1);
      }
    } else {
      onFinish();
    }
  };

  return (
    <div className="fixed inset-0 top-16 z-40 bg-[#f5f5f7]/80 dark:bg-[#000000]/80 backdrop-blur-3xl flex flex-col items-center justify-start overflow-hidden py-6 px-4 sm:px-6 font-sans border-t border-black/5 dark:border-white/5">
      <div className="w-full max-w-md h-full flex flex-col">
        {/* Top Controls */}
        <div className="flex flex-col items-center gap-4 shrink-0 mb-6 w-full">
          <div className="flex justify-between items-center w-full px-2 text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase">
            <span>{currentIndex + 1} / {quizWords.length}</span>
            <select 
               value={sortOrder}
               onChange={(e) => { setSortOrder(e.target.value as any); setCurrentIndex(0); setShowAnswer(false); }}
               className="bg-transparent font-bold border-none outline-none cursor-pointer text-black/40 dark:text-white/40 text-right appearance-none"
            >
               <option className="text-black" value="added">Newest</option>
               <option className="text-black" value="difficulty">Difficulty</option>
               <option className="text-black" value="alphabetical">A-Z</option>
            </select>
          </div>
          
          <div className="flex bg-black/5 dark:bg-white/10 p-1 rounded-xl w-full max-w-[240px]">
             {(['all', 'word', 'idiom'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => { setFilter(f); setCurrentIndex(0); setShowAnswer(false); }}
                  className={cn(
                    "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all",
                    filter === f ? "bg-white dark:bg-neutral-800 text-black dark:text-white shadow-sm" : "opacity-60 hover:opacity-100 text-black dark:text-white"
                  )}
                >
                  {f === 'word' ? 'Words' : f === 'idiom' ? 'Idioms' : 'All'}
                </button>
             ))}
          </div>
        </div>

        {/* Card Area - Flex-1 so it takes remaining space */}
        <div className="flex-1 w-full relative mb-6">
          <div 
             className="absolute inset-0 apple-glass rounded-[32px] overflow-hidden flex flex-col cursor-pointer shadow-xl transition-transform duration-500 active:scale-[98%] border border-white/40 dark:border-white/10"
             onClick={() => setShowAnswer(!showAnswer)}
          >
             {!showAnswer ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-300">
                   <h2 className="text-4xl sm:text-5xl font-bold text-black dark:text-white tracking-tight leading-tight break-words w-full">
                     {current.word}
                   </h2>
                   <div className="mt-8 text-xs font-bold tracking-widest uppercase text-black/30 dark:text-white/30 animate-pulse flex items-center gap-2">
                      <RefreshCw strokeWidth={2} className="w-4 h-4" /> Tap to reveal
                   </div>
                </div>
             ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in-95 duration-300 overflow-y-auto no-scrollbar">
                   <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-8 text-black dark:text-white text-center w-full">
                       {current.meaning}
                   </h3>
                   
                   {current.definitions && (current.definitions.cambridge || current.definitions.oxford || current.definitions.merriamWebster) && (
                     <div className="w-full text-left bg-black/5 dark:bg-white/10 rounded-2xl p-5 mb-4">
                       <p className="font-semibold leading-relaxed text-sm text-black dark:text-white">"{current.definitions.cambridge || current.definitions.oxford || current.definitions.merriamWebster}"</p>
                     </div>
                   )}
                   
                   {current.examples && current.examples[0] && (
                     <div className="w-full text-left bg-black/5 dark:bg-white/10 rounded-2xl p-5">
                       <p className="font-semibold leading-relaxed text-sm text-black dark:text-white">"{current.examples[0].english}"</p>
                       <p className="opacity-60 font-semibold text-xs text-black dark:text-white mt-3">{current.examples[0].japanese}</p>
                     </div>
                   )}
                </div>
             )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="shrink-0 w-full mb-safe pb-4">
           {!showAnswer ? (
             <button 
               onClick={handleNext} 
               className="w-full py-4 text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white font-bold text-sm tracking-widest uppercase transition-colors"
             >
                Skip Entry -&gt;
             </button>
           ) : (
             <div className="flex gap-3 animate-in slide-in-from-bottom-4 fade-in duration-300">
                <button 
                  onClick={() => {
                     if (onToggleMastered) onToggleMastered(current.id, current.mastered);
                     handleNext();
                  }}
                  className="flex-[2] py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-sm"
                >
                  Remembered
                </button>
                <button 
                  onClick={handleNext}
                  className="flex-[1] py-4 apple-glass border border-white/20 dark:border-white/10 rounded-2xl font-bold active:scale-95 transition-all text-sm text-black dark:text-white"
                >
                  Not Yet
                </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

// ----------------------
// Inbox Component
// ----------------------
function InboxView({ currentUser, onChatSelect, notifications, onNotificationsRead }: { currentUser: any, onChatSelect: (uid: string) => void, notifications: any[], onNotificationsRead: () => void }) {
  const [inboxUsers, setInboxUsers] = React.useState<any[]>([]);

  React.useEffect(() => {
     onNotificationsRead();

     const fetchUsers = async () => {
         const usersSet = new Set<string>();
         notifications.forEach(n => {
           if (n.type === 'message') usersSet.add(n.fromUserId);
         });
         
         const qFollows = query(collection(db, 'follows'), where('followerId', '==', currentUser.uid));
         const followSnap = await getDocs(qFollows);
         followSnap.forEach(d => usersSet.add(d.data().followingId));
         
         const adminEmail = 'hidenori19720716@gmail.com';
         const qAdmin = query(collection(db, 'users'), where('email', '==', adminEmail));
         const adminSnap = await getDocs(qAdmin);
         if (!adminSnap.empty) {
            usersSet.add(adminSnap.docs[0].id);
         }
         
         // Remove self if not admin or if we want to allow testing we can just let it be.
         // Actually, let's keep self if they are the admin so they can test their own inbox.
         // usersSet.delete(currentUser.uid);
         
         const loadedUsers: any[] = [];
         
         for (const uid of Array.from(usersSet)) {
             const docSnap = await getDoc(doc(db, 'users', uid));
             if (docSnap.exists()) {
                 loadedUsers.push({ id: docSnap.id, ...docSnap.data() });
             }
         }
         
         setInboxUsers(loadedUsers);
     };
     fetchUsers();
  }, [notifications.length, currentUser.uid]);

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6 pt-6 pb-24">
      <h2 className="text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center gap-2 px-4 sm:px-0">
        <MessageSquare className="w-8 h-8 opacity-80" /> Messages
      </h2>
      
      {inboxUsers.length > 0 ? (
         <div className="space-y-2 px-2 sm:px-0">
            {inboxUsers.map(u => {
              const hasUnread = notifications.some(n => n.fromUserId === u.id && !n.read && n.type === 'message');
              const isAdmin = u.email === 'hidenori19720716@gmail.com';
              return (
              <div 
                key={u.id} 
                onClick={() => onChatSelect(u.id)}
                className="apple-glass rounded-3xl p-4 flex items-center gap-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition-all"
              >
                 <div className={cn("w-12 h-12 rounded-full flex items-center justify-center shrink-0", isAdmin ? "bg-amber-500/10 text-amber-500" : "bg-[#007aff]/10 text-[#007aff]")}>
                    <UserIcon className="w-6 h-6" />
                 </div>
                 <div className="flex-1">
                    <p className="font-semibold text-[16px] flex items-center gap-2">{u.username} {isAdmin && <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-md font-bold tracking-wider uppercase">Admin</span>}</p>
                    <p className="text-sm opacity-60">Tap to chat with {u.username}</p>
                 </div>
                 {hasUnread && <div className="w-3 h-3 bg-[#007aff] rounded-full" />}
              </div>
            )})}
         </div>
      ) : (
         <div className="text-center py-12 apple-glass rounded-[32px] mx-4 sm:mx-0">
            <MessageSquare className="w-12 h-12 mx-auto text-black/20 dark:text-white/20 mb-4" />
            <p className="font-medium text-black/40 dark:text-white/40">No friends yet. Follow someone from Ranks or Discover to start chatting!</p>
         </div>
      )}
    </div>
  )
}

// ----------------------
// Chat Component
// ----------------------
function ChatView({ currentUser, otherUserId, onBack }: { currentUser: any, otherUserId: string, onBack: () => void }) {
  const [messages, setMessages] = React.useState<DMMessage[]>([]);
  const [text, setText] = React.useState('');
  const [isUploading, setIsUploading] = React.useState(false);
  const [otherUser, setOtherUser] = React.useState<any>(null);
  const [otherTyping, setOtherTyping] = React.useState(false);
  const typingTimeoutRef = React.useRef<any>(null);

  React.useEffect(() => {
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    const q = query(collection(db, 'conversations', convoId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, snap => {
       const msgs = snap.docs.map(d => ({id: d.id, ...d.data()}) as DMMessage);
       setMessages(msgs);
       
       const unreadMsgs = msgs.filter(m => !m.read && m.senderId === otherUserId);
       if (unreadMsgs.length > 0) {
         unreadMsgs.forEach(m => {
           updateDoc(doc(db, 'conversations', convoId, 'messages', m.id), { read: true }).catch(() => {});
         });
       }
    }, e => { console.error('DM MSG ERROR', e); handleFirestoreError(e, OperationType.LIST, 'conversations_messages'); });
    
    getDoc(doc(db, 'users', otherUserId)).then(snap => {
       if (snap.exists()) setOtherUser(snap.data());
    });
    
    const unsubConv = onSnapshot(doc(db, 'conversations', convoId), snap => {
       if (snap.exists()) {
          const data = snap.data();
          if (data.typing && data.typing[otherUserId]) {
             setOtherTyping(true);
          } else {
             setOtherTyping(false);
          }
       }
    });
    
    return () => {
      unsub();
      unsubConv();
    };
  }, [otherUserId, currentUser.uid]);
  
  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = async () => {
         const canvas = document.createElement('canvas');
         const MAX_WIDTH = 800;
         const MAX_HEIGHT = 800;
         let width = img.width;
         let height = img.height;

         if (width > height) {
           if (width > MAX_WIDTH) {
             height *= MAX_WIDTH / width;
             width = MAX_WIDTH;
           }
         } else {
           if (height > MAX_HEIGHT) {
             width *= MAX_HEIGHT / height;
             height = MAX_HEIGHT;
           }
         }
         canvas.width = width;
         canvas.height = height;
         const ctx = canvas.getContext('2d');
         ctx?.drawImage(img, 0, 0, width, height);
         
         const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
         
         const convoId = [currentUser.uid, otherUserId].sort().join('_');
         try {
           await setDoc(doc(db, 'conversations', convoId), {
              participants: [currentUser.uid, otherUserId].sort(),
              updatedAt: Date.now()
           }, { merge: true });
         } catch(e) { console.error('Convo init error', e); }
         await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
            senderId: currentUser.uid,
            imageUrl: dataUrl,
            createdAt: Date.now(),
            read: false
         });
         
         await setDoc(doc(collection(db, 'notifications')), {
            userId: otherUserId,
            fromUserId: currentUser.uid,
            type: 'message',
            read: false,
            createdAt: Date.now()
         });
         
         setIsUploading(false);
      };
      if (typeof event.target?.result === 'string') {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTextChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    
    try {
      await setDoc(doc(db, 'conversations', convoId), {
        typing: { [currentUser.uid]: true },
        participants: [currentUser.uid, otherUserId].sort(),
        updatedAt: Date.now()
      }, { merge: true });
    } catch(e) {}
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(async () => {
        try {
          await setDoc(doc(db, 'conversations', convoId), {
            typing: { [currentUser.uid]: false },
            participants: [currentUser.uid, otherUserId].sort(),
            updatedAt: Date.now()
          }, { merge: true });
        } catch(e) {}
    }, 2000);
  };

  const hSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!text.trim() && !isUploading) return;
    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    
    try {
      await setDoc(doc(db, 'conversations', convoId), {
        typing: { [currentUser.uid]: false },
        participants: [currentUser.uid, otherUserId].sort(),
        updatedAt: Date.now()
      }, { merge: true });
    } catch(e) {}

    await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
       senderId: currentUser.uid,
       text,
       createdAt: Date.now(),
       read: false
    });
    
    await setDoc(doc(collection(db, 'notifications')), {
       userId: otherUserId,
       fromUserId: currentUser.uid,
       type: 'message',
       read: false,
       createdAt: Date.now()
    });

    setText('');
  };
  
  const bottomRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, otherTyping]);

  return (
    <div className="max-w-2xl mx-auto w-full flex flex-col h-[75vh] apple-glass border border-black/5 dark:border-white/5 rounded-[32px] overflow-hidden mt-6 shadow-sm">
      <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center gap-3 backdrop-blur-md z-10 sticky top-0 bg-white/50 dark:bg-[#1d1d1f]/50">
        <button onClick={onBack} className="w-10 h-10 apple-button shrink-0"><ArrowLeft className="w-5 h-5"/></button>
        <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center shrink-0">
           <UserIcon className="w-5 h-5 opacity-50" />
        </div>
        <div className="flex flex-col">
           <div className="font-bold text-lg leading-tight">{otherUser ? otherUser.username : 'Chat'}</div>
           {otherTyping && <div className="text-xs text-[#007aff] font-medium transition-opacity animate-pulse">typing...</div>}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col relative z-0">
         {messages.length === 0 ? (
            <div className="mt-auto text-center p-8 opacity-50 font-medium text-sm">Start a conversation via Messages</div>
         ) : messages.map((m, idx) => {
            const isMe = m.senderId === currentUser.uid;
            const isLast = idx === messages.length - 1;
            return (
              <div key={m.id} className={cn("max-w-[75%] rounded-[24px] p-3 px-4 text-[15px] font-medium shadow-sm leading-relaxed relative", isMe ? "bg-[#007aff] text-white self-end rounded-br-md" : "bg-black/5 dark:bg-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] self-start rounded-bl-md")}>
                 {m.imageUrl ? (
                    <div className="relative">
                      <img src={m.imageUrl} alt="attachment" className="rounded-xl w-full h-auto mb-1" />
                      {isMe && (m.read ? <CheckCheck className="absolute bottom-1 right-1 w-4 h-4 text-white drop-shadow-md" /> : <Check className="absolute bottom-1 right-1 w-4 h-4 text-white/70 drop-shadow-md" />)}
                    </div>
                 ) : (
                    <div className="break-words flex flex-wrap items-end justify-between gap-2">
                       <span className="flex-1">{m.text}</span>
                       {isMe && (m.read ? <CheckCheck className="w-4 h-4 text-[#34B7F1] shrink-0 drop-shadow-sm mb-0.5" /> : <Check className="w-4 h-4 text-white/50 shrink-0 mb-0.5" />)}
                    </div>
                 )}
                 {isLast && <div ref={bottomRef} />}
              </div>
            )
         })}
         {otherTyping && (
            <div className="bg-black/5 dark:bg-white/10 self-start rounded-[24px] rounded-bl-md p-3 px-4 text-[15px] font-medium shadow-sm flex items-center justify-center min-w-[56px] h-[48px]">
               <div className="flex items-center gap-1 opacity-60">
                 <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></div>
               </div>
            </div>
         )}
      </div>
      
      <div className="p-4 border-t border-black/5 dark:border-white/5 bg-white/50 dark:bg-[#1d1d1f]/50 backdrop-blur-md shrink-0 flex items-center gap-2">
         <label className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all text-[#007aff]", isUploading ? "opacity-50 cursor-not-allowed bg-black/5 dark:bg-white/10" : "bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer")}>
            <input type="file" accept="image/*" className="hidden" onChange={uploadImage} disabled={isUploading} />
            <Camera className="w-5 h-5" />
         </label>
         
         <form onSubmit={hSend} className="relative flex-1 flex items-center">
          <input 
            value={text} onChange={handleTextChange} 
            placeholder={isUploading ? "Uploading..." : "iMessage"} 
            disabled={isUploading}
            className="w-full bg-black/5 dark:bg-white/5 px-4 pr-12 py-3 rounded-[20px] outline-none focus:ring-2 focus:ring-[#007aff]/50 transition-all font-medium placeholder:opacity-50"
          />
          <button type="submit" disabled={!text.trim() || isUploading} className="absolute right-2 w-8 h-8 bg-[#007aff] hover:bg-[#0071e3] transition-colors rounded-full flex items-center justify-center text-white disabled:opacity-50 disabled:bg-[#007aff]/30">
             <ArrowRight className="w-4 h-4" strokeWidth={3} />
          </button>
        </form>
      </div>
    </div>
  )
}

// ----------------------
// Global Feed Component
// ----------------------
function GlobalFeedView({ currentUser, onAddWord, existingWords }: { currentUser: any, onAddWord: (w: any, redirect?: boolean) => Promise<void>, existingWords: Word[] }) {
  const [globalWords, setGlobalWords] = React.useState<GlobalDictItem[]>([]);
  const [isAdopting, setIsAdopting] = React.useState<string | null>(null);
  
  React.useEffect(() => {
    const q = query(collection(db, 'globalDictionary'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(q, snap => {
      const data: GlobalDictItem[] = [];
      snap.forEach(doc => data.push({ id: doc.id, ...doc.data() } as GlobalDictItem));
      setGlobalWords(data);
    }, e => handleFirestoreError(e, OperationType.LIST, 'globalDictionary'));
    return () => unsub();
  }, []);

  const handleAdopt = async (word: GlobalDictItem) => {
    if (!currentUser) return;
    setIsAdopting(word.id || word.word);
    try {
      await onAddWord({
        word: word.word,
        meaning: word.meaning,
        examples: word.examples || [],
        definitions: word.definitions || {},
        difficulty: word.difficulty || 10
      }, false);
      // Success feedback could be added here
    } finally {
      setIsAdopting(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 apple-glass rounded-[2.5rem] mb-6 shadow-2xl relative group">
           <Globe strokeWidth={1.25} className="w-10 h-10 text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:rotate-12 transition-transform duration-500" />
           <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white dark:border-black shadow-sm pulse"></div>
        </div>
        <h2 className="text-5xl font-semibold tracking-tighter  leading-tight text-[#1d1d1f] dark:text-[#f5f5f7]">Discover Arena</h2>
        <p className="opacity-60 font-semibold text-xs text-neutral-500 font-medium font-semibold tracking-normal font-medium font-sans">// COLLECT_KNOWLEDGE_FROM_COMMUNITY</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {globalWords.map(w => {
           const isCreator = currentUser && w.discovererId === currentUser.uid;
           const isAlreadyOwned = existingWords.some(ew => ew.word.toLowerCase() === w.word.toLowerCase());
           
           return (
              <div key={w.id || w.word} className="apple-glass rounded-[2rem] p-8 relative group hover:scale-[1.03] transition-all duration-500 hover:shadow-2xl flex flex-col min-h-[300px]">
                 <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                       <span className="text-[11px] text-neutral-400 font-medium font-semibold tracking-normal opacity-30">// COMMUNITY_DISCOVERY</span>
                       <span className="px-3 py-1 apple-glass rounded-lg text-[11px] text-neutral-400 font-medium font-semibold tracking-normal opacity-50">LVL {w.difficulty}</span>
                    </div>
                    
                    <h3 className="text-3xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tighter  mb-4 leading-tight">{w.word}</h3>
                    <p className="text-lg text-black/60 dark:text-white/60 font-medium leading-relaxed mb-6">{w.meaning}</p>
                    
                    {w.examples?.[0] && (
                       <div className="text-xs apple-glass p-4 rounded-2xl border border-black/5 dark:border-white/5 italic opacity-60">
                          "{w.examples[0].english}"
                       </div>
                    )}
                 </div>

                 <div className="mt-8 flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-[#1d1d1f]/5 dark:bg-white/10 flex items-center justify-center font-semibold text-xs text-neutral-500 font-medium  shadow-inner">
                          {w.discovererName?.charAt(0) || '?'}
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[11px] text-neutral-400 font-medium font-semibold tracking-normal opacity-20">DISCOVERER</span>
                          <span className="text-xs text-neutral-500 font-medium font-bold text-[#1d1d1f] dark:text-[#f5f5f7] opacity-60">{w.discovererName || 'Anonymous'}</span>
                       </div>
                    </div>

                    {!isAlreadyOwned ? (
                       <button 
                         onClick={() => handleAdopt(w)} 
                         disabled={isAdopting === (w.id || w.word)}
                         className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-[11px] tracking-normal rounded-2xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 group/btn"
                       >
                         {isAdopting === (w.id || w.word) ? (
                            <RefreshCw strokeWidth={1.25} className="w-4 h-4 animate-spin" />
                         ) : (
                            <>
                              <Plus strokeWidth={1.25} className="w-4 h-4 group-hover/btn:scale-125 transition-transform" />
                              <span>Adopt this Entry (もらって覚える)</span>
                            </>
                         )}
                       </button>
                    ) : (
                       <div className="w-full py-4 apple-glass rounded-2xl text-center text-xs text-neutral-500 font-medium font-semibold tracking-normal opacity-30 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
                          {isCreator ? 'Your Discovery' : 'Already in Collection'}
                       </div>
                    )}
                 </div>
              </div>
           );
        })}

        {globalWords.length === 0 && (
          <div className="col-span-full py-24 text-center apple-glass rounded-[3rem] border border-dashed border-black/10 dark:border-white/10">
            <Globe strokeWidth={1.25} className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <p className="opacity-60 font-semibold font-semibold tracking-normal text-xs">No global activities identified yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------
// Playlists Component
// ----------------------
function PlaylistsView({ words, playlists, onCreatePlaylist, onDeletePlaylist, onQuizPlaylist }: { words: Word[], playlists: Playlist[], onCreatePlaylist: (title: string, w: Word[]) => void, onDeletePlaylist: (id: string) => void, onQuizPlaylist: (p: Playlist) => void }) {
  const [isCreating, setIsCreating] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [selectedWords, setSelectedWords] = React.useState<Set<string>>(new Set());

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || selectedWords.size === 0) return;
    const selected = words.filter(w => selectedWords.has(w.id));
    onCreatePlaylist(newTitle.trim(), selected);
    setIsCreating(false);
    setNewTitle('');
    setSelectedWords(new Set());
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-sans tracking-tight text-neutral-900 dark:text-neutral-100 font-bold "><Library strokeWidth={1.25} className="w-8 h-8 inline-block mr-2" /> Playlists</h2>
        <button onClick={() => setIsCreating(!isCreating)} className="px-4 py-2 apple-button-active  shadow-lg flex items-center gap-2">
          {isCreating ? 'Cancel' : <><Plus strokeWidth={1.25} className="w-4 h-4"/> New Playlist</>}
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="apple-glass-card border border-black/10 dark:border-white/10 p-6 shadow-lg">
          <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Playlist Title..." className="w-full text-xl font-bold font-sans  bg-transparent outline-none border-b border-black/5 dark:border-white/5 pb-2 mb-6" />
          <div className="font-bold tracking-widest text-sm text-black/60 dark:text-white/60 mb-4 ">Select Words ({selectedWords.size})</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 max-h-60 overflow-y-auto p-2">
             {words.map(w => (
               <label key={w.id} className={cn("flex items-center gap-3 p-3 apple-glass rounded-2xl  cursor-pointer transition-colors", selectedWords.has(w.id) ? "border-neutral-200 dark:border-neutral-800 apple-glass" : "border-none")}>
                 <input type="checkbox" checked={selectedWords.has(w.id)} onChange={e => {
                    const newSet = new Set(selectedWords);
                    e.target.checked ? newSet.add(w.id) : newSet.delete(w.id);
                    setSelectedWords(newSet);
                 }} className="accent-black dark:accent-white" />
                 <span className="font-bold ">{w.word}</span>
               </label>
             ))}
          </div>
          <button type="submit" disabled={!newTitle.trim() || selectedWords.size === 0} className="w-full py-4 apple-button-active  disabled:opacity-50">Create Playlist</button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
         {playlists.map(p => (
           <div key={p.id} className="apple-glass-card border border-black/10 dark:border-white/10 p-6 shadow-lg flex flex-col group">
              <div className="flex items-start justify-between mb-4">
                 <div>
                   <h3 className="text-xl font-bold tracking-normal mb-1">{p.title}</h3>
                   <div className="text-xs font-bold text-black/50 dark:text-white/50 ">{p.words.length} words</div>
                 </div>
                 <button onClick={() => onDeletePlaylist(p.id)} className="p-2 text-black/40 hover:text-red-500 transition-colors hidden group-hover:block"><Trash2 strokeWidth={1.25} className="w-4 h-4"/></button>
              </div>
              <div className="flex gap-2 mt-auto pt-6">
                 <button onClick={() => onQuizPlaylist(p)} className="flex-1 py-2 apple-button-active  flex items-center justify-center gap-2"><CircleHelp strokeWidth={1.25} className="w-4 h-4"/> Quiz</button>
                 <button onClick={() => {
                    const url = new URL("https://ais-pre-d44gybgksgdz4p7h6uegqr-386528757659.asia-east1.run.app");
                    url.searchParams.set('playlist', p.id);
                    navigator.clipboard.writeText(url.toString());
                    alert('Copied link to clipboard!');
                 }} className="p-2 apple-glass rounded-2xl  border-none hover:bg-neutral-100 dark:hover:bg-neutral-900"><Share2 strokeWidth={1.25} className="w-4 h-4"/></button>
              </div>
           </div>
         ))}
         {playlists.length === 0 && !isCreating && <div className="col-span-full py-12 text-center text-black/50 dark:text-white/50 font-bold tracking-normal">No playlists yet.</div>}
      </div>
    </div>
  );
}

// ----------------------
// SharedPlaylist Component
// ----------------------
function SharedPlaylistView({ playlistId, currentUser, onAddWord, existingWords, onBack }: { playlistId: string, currentUser: any, onAddWord: (w: any) => Promise<void>, existingWords: any, onBack?: () => void }) {
  const [playlist, setPlaylist] = React.useState<Playlist | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchIt = async () => {
       try {
         const pRef = doc(collection(db, 'playlists'), playlistId);
         const snap = await getDoc(pRef);
         if (snap.exists()) setPlaylist({ id: snap.id, ...snap.data() } as Playlist);
       } finally {
         setLoading(false);
       }
    };
    fetchIt();
  }, [playlistId]);

  if (loading) return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-pulse">
       <div className="flex items-center gap-2 text-sm font-bold tracking-normal opacity-50"><ArrowLeft strokeWidth={1.25} className="w-4 h-4"/> Back</div>
       <div className="apple-glass rounded-3xl p-8 shadow-lg text-center">
          <div className="w-12 h-12 mx-auto mb-6 bg-black/10 dark:bg-white/10 rounded-full"></div>
          <div className="h-8 bg-black/10 dark:bg-white/10 rounded w-1/2 mx-auto mb-2"></div>
          <div className="h-4 bg-black/10 dark:bg-white/10 rounded w-1/3 mx-auto mb-8"></div>
          
          <div className="text-left space-y-4 mb-8">
             {[1, 2, 3].map(i => (
                <div key={i} className="flex justify-between items-center p-4 border border-black/5 dark:border-white/5 apple-glass rounded-xl">
                  <div>
                    <div className="w-24 h-5 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
                    <div className="w-48 h-3 bg-black/10 dark:bg-white/10 rounded"></div>
                  </div>
                  <div className="w-8 h-8 bg-black/10 dark:bg-white/10 rounded-lg"></div>
                </div>
             ))}
          </div>
          <div className="h-12 bg-black/10 dark:bg-white/10 rounded-xl max-w-sm mx-auto"></div>
       </div>
    </div>
  );
  if (!playlist) return <div className="text-center py-20"><div className="font-bold tracking-normal text-black/50 mb-4 font-sans">Playlist not found</div><button onClick={onBack} className="text-sm font-bold border-b border-neutral-200 dark:border-neutral-800 pb-1 border-dashed font-sans">Go Back</button></div>;

  return (
    <div className="max-w-2xl mx-auto w-full space-y-8">
       <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold tracking-normal hover:opacity-70 transition-opacity"><ArrowLeft strokeWidth={1.25} className="w-4 h-4"/> Back</button>
       <div className="apple-glass-card p-8 shadow-lg text-center">
          <Library strokeWidth={1.25} className="w-12 h-12 mx-auto mb-6" />
          <h2 className="text-3xl font-sans tracking-tight text-neutral-900 dark:text-neutral-100 font-bold  mb-2">{playlist.title}</h2>
          <div className="text-sm font-bold text-black/50 dark:text-white/50 tracking-normal mb-8">By {playlist.ownerName} • {playlist.words.length} words</div>
          
          <div className="text-left space-y-4 mb-8">
             {playlist.words.map(w => (
               <div key={w.id} className="p-4  shadow-sm border border-black/10 dark:border-white/10 rounded-3xl ">
                  <div className="font-bold  text-lg mb-1">{w.word}</div>
                  <div className="text-[#1d1d1f]/70 dark:text-[#f5f5f7]/70">{w.meaning}</div>
               </div>
             ))}
          </div>
          
          <div className="flex gap-4 max-w-sm mx-auto">
             <button onClick={() => {
                 // To Quiz Mode!
             }} className="flex-1 py-4 apple-button-active  disabled:opacity-50">Log in to Quiz</button>
          </div>
       </div>
    </div>
  );
}



function Leaderboard({ users, currentUserId, activities, follows, onFollow, onUnfollow, onMessageClick }: any) {
  return (
    <div className="max-w-2xl mx-auto w-full space-y-8 animate-in pb-20 pt-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Arena Ranks</h2>
        <p className="opacity-40 font-semibold text-[10px] tracking-widest uppercase mt-2">// GLOBAL_COMPETITION</p>
      </div>
      <div className="apple-glass rounded-[32px] p-2 space-y-2">
        {users.map((u: any, idx: number) => {
          const isMe = u.id === currentUserId;
          const isFollowing = follows?.find((f: any) => f.followingId === u.id);
          
          return (
          <div key={u.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-3xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
            <div className="w-8 text-center font-black text-2xl opacity-20 shrink-0">#{idx + 1}</div>
            <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between w-full">
               <div className="text-center sm:text-left flex-1 mb-3 sm:mb-0">
                 <div className="font-bold text-lg">{u.username || 'Anonymous'} {isMe && <span className="ml-2 text-xs bg-black/10 dark:bg-white/10 px-2 py-1 rounded-full font-semibold">YOU</span>}</div>
                 <div className="text-sm opacity-60 font-medium tracking-wide mt-1">{u.totalUnknownScore || 0} pts &nbsp;&middot;&nbsp; {u.addedWordsCount || 0} words</div>
               </div>
               
               {!isMe && (
                  <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0">
                     <button
                        onClick={() => isFollowing ? onUnfollow?.(isFollowing.id) : onFollow?.(u.id)}
                        className={cn("px-4 py-2 text-xs font-bold rounded-full transition-all", isFollowing ? "apple-button" : "bg-[#007aff] text-white hover:bg-[#0071e3] active:scale-95")}
                     >
                        {isFollowing ? 'Following' : 'Follow'}
                     </button>
                  </div>
               )}
            </div>
          </div>
        )})}
        {users.length === 0 && (
          <div className="p-8 text-center opacity-50 font-medium">No players yet.</div>
        )}
      </div>
    </div>
  );
}
