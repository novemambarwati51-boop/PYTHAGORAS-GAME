import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Bot,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Globe,
  LogIn,
  LogOut,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { QUESTION_BANK } from '../data/questions';
import {
  Difficulty,
  HERO_PROFILES,
  HeroId,
  MultiplayerParticipant,
  MultiplayerRoom,
  Question,
} from '../types/game';
import {
  loadLocalRooms,
  localMultiplayerAdapter,
  saveLocalRooms,
} from '../services/multiplayerAdapter';
import {
  FirebaseConnectionStatus,
  signInWithGoogleForMultiplayer,
  signOutMultiplayer,
  subscribeAuthState,
  testFirebaseConnection,
} from '../services/firebase';
import {
  advanceOnlineQuestion,
  createOnlineRoom,
  joinOnlineRoom,
  OnlineMultiplayerRoom,
  startOnlineMatch,
  submitOnlineAnswer,
  subscribeOnlineRoom,
} from '../services/onlineMultiplayer';
import { GeometricDiagram } from '../components/GeometricDiagram';
import { MagicParticles } from '../components/MagicParticles';
import { audioEngine } from '../utils/audioEngine';

interface MultiplayerScreenProps {
  defaultName: string;
  defaultHeroId: HeroId;
  onBackMenu: () => void;
}

export const MultiplayerScreen: React.FC<MultiplayerScreenProps> = ({
  defaultName,
  defaultHeroId,
  onBackMenu,
}) => {
  // Status koneksi Firebase & Autentikasi
  const [connStatus, setConnStatus] = useState<FirebaseConnectionStatus>('checking');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [modeTab, setModeTab] = useState<'online' | 'local'>('online');
  const [onlineError, setOnlineError] = useState<string>('');
  const [onlineBusy, setOnlineBusy] = useState<boolean>(false);

  // Pengaturan Room Online
  const [onlineCodeInput, setOnlineCodeInput] = useState('');
  const [onlinePlayerName, setOnlinePlayerName] = useState(defaultName || 'Petualang');
  const [onlineHero, setOnlineHero] = useState<HeroId>(defaultHeroId);
  const [onlineDifficulty, setOnlineDifficulty] = useState<Difficulty | 'mixed'>('mixed');
  const [onlineDurationSec, setOnlineDurationSec] = useState<number>(25);
  const [activeOnlineCode, setActiveOnlineCode] = useState<string | null>(null);
  const [onlineRoom, setOnlineRoom] = useState<OnlineMultiplayerRoom | null>(null);
  const [onlineNowMs, setOnlineNowMs] = useState<number>(Date.now());
  const [onlineSelectedOpt, setOnlineSelectedOpt] = useState<string>('');
  const [onlineNumericVal, setOnlineNumericVal] = useState<string>('');

  // Pengaturan & State Mode Lokal Fallback
  const [hostName, setHostName] = useState(defaultName || 'Petualang 1');
  const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>('mixed');
  const [joinCode, setJoinCode] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinError, setJoinError] = useState('');
  const [newLocalPlayerName, setNewLocalPlayerName] = useState('');
  const [newLocalHero, setNewLocalHero] = useState<HeroId>('luna');
  const [room, setRoom] = useState<MultiplayerRoom | null>(null);
  const [handoffConfirmed, setHandoffConfirmed] = useState(false);
  const [localTimeLeft, setLocalTimeLeft] = useState<number>(25);
  const [localSelectedOpt, setLocalSelectedOpt] = useState<string>('');
  const [localNumericVal, setLocalNumericVal] = useState<string>('');
  const [botThinking, setBotThinking] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const runConnectionTest = async () => {
    setConnStatus('checking');
    const res = await testFirebaseConnection();
    setConnStatus(res);
    if (res === 'offline') {
      setModeTab('local');
    }
  };

  useEffect(() => {
    runConnectionTest();
    const unsubAuth = subscribeAuthState((u) => {
      setAuthUser(u);
      if (u && !onlinePlayerName) {
        setOnlinePlayerName(u.displayName || 'Petualang');
      }
    });
    return () => unsubAuth();
  }, []);

  // Subscribe ke dokumen room Firestore secara realtime hanya bila user terautentikasi & terkoneksi
  useEffect(() => {
    if (!activeOnlineCode || !authUser || connStatus !== 'connected') return;
    const unsub = subscribeOnlineRoom(
      activeOnlineCode,
      (nextRoom) => {
        setOnlineRoom(nextRoom);
      },
      (err) => {
        setOnlineError(err.message);
      }
    );
    return () => unsub();
  }, [activeOnlineCode, authUser, connStatus]);

  // Reset input lokal tiap kali indeks soal online berubah
  useEffect(() => {
    setOnlineSelectedOpt('');
    setOnlineNumericVal('');
  }, [onlineRoom?.currentQuestionIndex, onlineRoom?.status]);

  // Timer sinkronisasi real-time untuk mode online
  useEffect(() => {
    if (!onlineRoom || onlineRoom.status !== 'playing') return;
    const tick = window.setInterval(() => {
      setOnlineNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(tick);
  }, [onlineRoom?.status, onlineRoom?.currentQuestionIndex]);

  const pickFiveQuestions = (diff: Difficulty | 'mixed'): string[] => {
    const pool =
      diff === 'mixed'
        ? QUESTION_BANK
        : QUESTION_BANK.filter((q) => q.difficulty === diff);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5).map((q) => q.id);
  };

  // Hitungan timer tersinkronisasi untuk online room
  const onlineRemainingSec = useMemo(() => {
    if (!onlineRoom || onlineRoom.status !== 'playing') return 0;
    const elapsedSec = Math.floor((onlineNowMs - onlineRoom.questionStartedAtMs) / 1000);
    return Math.max(0, onlineRoom.questionDurationSec - elapsedSec);
  }, [onlineRoom, onlineNowMs]);

  const onlineCurrentQuestion: Question | undefined = useMemo(() => {
    if (!onlineRoom) return undefined;
    const qId = onlineRoom.questionIds[onlineRoom.currentQuestionIndex];
    return QUESTION_BANK.find((q) => q.id === qId);
  }, [onlineRoom]);

  const onlinePlayersList = useMemo(() => {
    if (!onlineRoom) return [];
    return Object.values(onlineRoom.players).sort(
      (a, b) => b.score - a.score || b.correctCount - a.correctCount
    );
  }, [onlineRoom]);

  const myOnlineEntry =
    onlineRoom && authUser ? onlineRoom.players[authUser.uid] : undefined;
  const isOnlineHost = Boolean(onlineRoom && authUser && onlineRoom.hostUid === authUser.uid);
  const allOnlineAnswered = Boolean(
    onlineRoom &&
      onlineRoom.status === 'playing' &&
      Object.values(onlineRoom.players).every(
        (p) => p.lastQuestionIndex >= onlineRoom.currentQuestionIndex
      )
  );

  // Host otomatis memajukan soal online saat semua selesai menjawab atau timer habis
  useEffect(() => {
    if (!onlineRoom || onlineRoom.status !== 'playing' || !isOnlineHost) return;
    if (allOnlineAnswered || onlineRemainingSec === 0) {
      const t = window.setTimeout(() => {
        advanceOnlineQuestion(onlineRoom.code, onlineRoom.currentQuestionIndex).catch(() => {});
      }, 1200);
      return () => window.clearTimeout(t);
    }
  }, [onlineRoom, isOnlineHost, allOnlineAnswered, onlineRemainingSec]);

  useEffect(() => {
    if (onlineRoom?.status === 'finished') {
      audioEngine.playSfx('victory');
    }
  }, [onlineRoom?.status]);

  // Handler Mode Online Firebase
  const handleGoogleSignIn = async () => {
    setOnlineError('');
    setOnlineBusy(true);
    try {
      await signInWithGoogleForMultiplayer();
      audioEngine.playSfx('unlock');
    } catch (err) {
      setOnlineError(
        err instanceof Error
          ? err.message
          : 'Gagal login dengan Google. Silakan coba lagi atau gunakan Mode Lokal.'
      );
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleCreateOnlineRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnlineError('');
    setOnlineBusy(true);
    try {
      const created = await createOnlineRoom({
        hostName: onlinePlayerName,
        heroId: onlineHero,
        difficulty: onlineDifficulty,
        questionIds: pickFiveQuestions(onlineDifficulty),
        questionDurationSec: onlineDurationSec,
      });
      audioEngine.playSfx('unlock');
      setActiveOnlineCode(created.code);
      setOnlineRoom(created);
    } catch (err) {
      audioEngine.playSfx('wrong');
      setOnlineError(err instanceof Error ? err.message : 'Gagal membuat room online.');
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleJoinOnlineRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnlineError('');
    setOnlineBusy(true);
    try {
      const joined = await joinOnlineRoom({
        code: onlineCodeInput,
        playerName: onlinePlayerName,
        heroId: onlineHero,
      });
      audioEngine.playSfx('unlock');
      setActiveOnlineCode(joined.code);
      setOnlineRoom(joined);
    } catch (err) {
      audioEngine.playSfx('wrong');
      setOnlineError(err instanceof Error ? err.message : 'Gagal bergabung ke room.');
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleSubmitOnlineAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onlineRoom || !onlineCurrentQuestion || !myOnlineEntry) return;
    if (myOnlineEntry.lastQuestionIndex >= onlineRoom.currentQuestionIndex) return;

    const isNumeric = !onlineCurrentQuestion.options || onlineCurrentQuestion.options.length === 0;
    const raw = isNumeric ? onlineNumericVal.trim() : onlineSelectedOpt.trim();
    if (!raw) return;

    let isCorrect = false;
    if (isNumeric) {
      const n = Number(raw.replace(',', '.'));
      const target = Number(onlineCurrentQuestion.correctAnswer);
      isCorrect = !Number.isNaN(n) && Math.abs(n - target) <= 0.01;
    } else {
      isCorrect = raw.toLowerCase() === onlineCurrentQuestion.correctAnswer.toLowerCase();
    }

    audioEngine.playSfx(isCorrect ? 'correct' : 'wrong');
    const speedBonus = Math.round((onlineRemainingSec / onlineRoom.questionDurationSec) * 50);

    await submitOnlineAnswer({
      code: onlineRoom.code,
      questionIndex: onlineRoom.currentQuestionIndex,
      isCorrect,
      speedBonus,
    });
  };

  // ==========================================
  // HANDLER MODE LOKAL FALLBACK (SATU PERANGKAT & BOT AI)
  // ==========================================
  const handleCreateLocalRoom = (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playSfx('unlock');
    const created = localMultiplayerAdapter.createRoom({
      hostName: hostName.trim() || 'Pemain 1',
      heroId: defaultHeroId,
      difficulty,
      questionIds: pickFiveQuestions(difficulty),
    });
    setRoom(created);
    setJoinError('');
  };

  const handleJoinLocalRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const rooms = loadLocalRooms();
    const joined = localMultiplayerAdapter.joinRoomByCode(
      rooms,
      joinCode,
      joinName.trim() || 'Pemain Tamu',
      defaultHeroId
    );
    if (!joined) {
      audioEngine.playSfx('wrong');
      setJoinError('Kode room lokal tidak ditemukan di perangkat ini, sudah penuh (maks 4), atau sudah dimulai.');
      return;
    }
    audioEngine.playSfx('unlock');
    setRoom(joined);
    setJoinError('');
  };

  const syncLocalRoom = (updated: MultiplayerRoom) => {
    setRoom(updated);
    const rooms = loadLocalRooms();
    rooms[updated.code] = updated;
    saveLocalRooms(rooms);
  };

  const addLocalHuman = () => {
    if (!room || room.participants.length >= 4) return;
    const clean = newLocalPlayerName.trim() || `Pemain ${room.participants.length + 1}`;
    audioEngine.playSfx('click');
    const p: MultiplayerParticipant = {
      id: `p_${Date.now()}_${Math.random()}`,
      name: clean,
      heroId: newLocalHero,
      isBot: false,
      score: 0,
      correctCount: 0,
      answers: [],
    };
    syncLocalRoom({ ...room, participants: [...room.participants, p] });
    setNewLocalPlayerName('');
  };

  const addVirtualBot = () => {
    if (!room || room.participants.length >= 4) return;
    audioEngine.playSfx('click');
    const botNames = ['Bot Pythagoras', 'Bot Euclid', 'Bot Archimedes'];
    const botIdx = room.participants.filter((p) => p.isBot).length;
    const p: MultiplayerParticipant = {
      id: `bot_${Date.now()}_${botIdx}`,
      name: botNames[botIdx % botNames.length],
      heroId: botIdx % 2 === 0 ? 'luna' : 'arka',
      isBot: true,
      score: 0,
      correctCount: 0,
      answers: [],
    };
    syncLocalRoom({ ...room, participants: [...room.participants, p] });
  };

  const removeParticipant = (id: string) => {
    if (!room || room.participants.length <= 1) return;
    audioEngine.playSfx('click');
    syncLocalRoom({
      ...room,
      participants: room.participants.filter((p) => p.id !== id),
    });
  };

  const startLocalMatch = () => {
    if (!room || room.participants.length < 2) return;
    audioEngine.playSfx('unlock');
    setHandoffConfirmed(false);
    setLocalTimeLeft(25);
    syncLocalRoom({
      ...room,
      status: 'playing',
      currentQuestionIndex: 0,
      currentTurnIndex: 0,
    });
  };

  const currentLocalQuestion: Question | undefined = room
    ? QUESTION_BANK.find((q) => q.id === room.questionIds[room.currentQuestionIndex])
    : undefined;
  const activeLocalPlayer = room ? room.participants[room.currentTurnIndex] : undefined;

  const commitLocalAnswer = (isCorrect: boolean, bonusPts: number) => {
    if (!room || !activeLocalPlayer || !currentLocalQuestion) return;
    const points = isCorrect ? 100 + bonusPts : 0;

    const updatedParticipants = room.participants.map((p, idx) =>
      idx === room.currentTurnIndex
        ? {
            ...p,
            score: p.score + points,
            correctCount: p.correctCount + (isCorrect ? 1 : 0),
            answers: [
              ...p.answers,
              { questionId: currentLocalQuestion.id, isCorrect, points },
            ],
          }
        : p
    );

    const nextTurn = room.currentTurnIndex + 1;
    const isLastPlayerForQ = nextTurn >= updatedParticipants.length;
    const nextQ = isLastPlayerForQ ? room.currentQuestionIndex + 1 : room.currentQuestionIndex;
    const matchFinished = nextQ >= room.questionIds.length;

    if (matchFinished) {
      audioEngine.playSfx('victory');
    }

    setHandoffConfirmed(false);
    setLocalSelectedOpt('');
    setLocalNumericVal('');
    setLocalTimeLeft(25);
    syncLocalRoom({
      ...room,
      participants: updatedParticipants,
      currentTurnIndex: isLastPlayerForQ ? 0 : nextTurn,
      currentQuestionIndex: matchFinished ? room.currentQuestionIndex : nextQ,
      status: matchFinished ? 'finished' : 'playing',
    });
  };

  // Timer kompetitif untuk mode lokal saat giliran manusia aktif
  useEffect(() => {
    if (!room || room.status !== 'playing' || !activeLocalPlayer || activeLocalPlayer.isBot || !handoffConfirmed) {
      return;
    }
    if (localTimeLeft <= 0) {
      audioEngine.playSfx('wrong');
      commitLocalAnswer(false, 0);
      return;
    }
    const t = window.setTimeout(() => setLocalTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [room, activeLocalPlayer, handoffConfirmed, localTimeLeft]);

  // Bot AI turn
  useEffect(() => {
    if (!room || room.status !== 'playing' || !activeLocalPlayer || !activeLocalPlayer.isBot || !currentLocalQuestion) {
      return;
    }
    setBotThinking(true);
    const timer = window.setTimeout(() => {
      const isCorrect = Math.random() < 0.72;
      const bonus = isCorrect ? Math.floor(Math.random() * 35) : 0;
      setBotThinking(false);
      commitLocalAnswer(isCorrect, bonus);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [room, activeLocalPlayer, currentLocalQuestion]);

  const handleSubmitLocalAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLocalQuestion) return;
    const isNumeric = !currentLocalQuestion.options || currentLocalQuestion.options.length === 0;
    const raw = isNumeric ? localNumericVal.trim() : localSelectedOpt.trim();
    if (!raw) return;

    let isCorrect = false;
    if (isNumeric) {
      const n = Number(raw.replace(',', '.'));
      const target = Number(currentLocalQuestion.correctAnswer);
      isCorrect = !Number.isNaN(n) && Math.abs(n - target) <= 0.01;
    } else {
      isCorrect = raw.toLowerCase() === currentLocalQuestion.correctAnswer.toLowerCase();
    }

    audioEngine.playSfx(isCorrect ? 'correct' : 'wrong');
    const bonus = Math.round((localTimeLeft / 25) * 50);
    commitLocalAnswer(isCorrect, bonus);
  };

  const renderQuizQuestionBody = (
    q: Question,
    selectedOpt: string,
    setSelectedOpt: (v: string) => void,
    numericVal: string,
    setNumericVal: (v: string) => void,
    onSubmit: (e: React.FormEvent) => void,
    disabled: boolean,
    submitLabel: string
  ) => {
    const isNumeric = !q.options || q.options.length === 0;
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={onSubmit} className={q.diagram ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">{q.prompt}</h3>

            {isNumeric ? (
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  step="any"
                  disabled={disabled}
                  value={numericVal}
                  onChange={(e) => setNumericVal(e.target.value)}
                  placeholder="Ketik jawaban angka..."
                  className="w-48 rounded-xl border-2 border-slate-300 px-4 py-3 text-lg font-bold font-math"
                />
                {q.unit && <span className="text-sm font-bold text-slate-600">{q.unit}</span>}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options?.map((opt) => {
                  const active = selectedOpt === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedOpt(opt.id);
                      }}
                      className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all cursor-pointer disabled:opacity-60 ${
                        active
                          ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200'
                          : 'border-slate-200 bg-slate-50/70 hover:bg-sky-50'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          active ? 'bg-sky-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                        }`}
                      >
                        {opt.id.toUpperCase()}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="submit"
              disabled={disabled || (isNumeric ? !numericVal.trim() : !selectedOpt)}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer"
            >
              {submitLabel}
            </button>
          </form>

          {q.diagram && (
            <div className="lg:col-span-5">
              <GeometricDiagram
                diagram={q.diagram}
                interactiveSideSelect={q.type === 'identify_side'}
                selectedSide={selectedOpt}
                disabled={disabled}
                onSelectSide={(sideId) => {
                  audioEngine.playSfx('click');
                  setSelectedOpt(sideId);
                }}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-sky-700">Kuis Kompetitif 2–4 Siswa</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Arena Multiplayer Pythagoras
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onBackMenu();
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>

      {/* Bar Status Koneksi Nyata + Pemilihan Mode Online vs Lokal */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm">
          {connStatus === 'connected' ? (
            <Wifi className="h-5 w-5 text-emerald-600 shrink-0" />
          ) : (
            <WifiOff className="h-5 w-5 text-amber-600 shrink-0" />
          )}
          <div>
            <p className="font-bold text-slate-900">
              {connStatus === 'checking' && 'Menguji koneksi server Firebase Firestore...'}
              {connStatus === 'connected' && 'Koneksi Server Firebase Firestore Terverifikasi'}
              {connStatus === 'offline' && 'Server Firebase Tidak Terjangkau — Mode Lokal Aktif'}
            </p>
            <p className="text-xs text-slate-500">
              {connStatus === 'connected'
                ? 'Siswa dapat bermain lintas perangkat dengan room code dan skor realtime.'
                : 'Gunakan Mode Lokal untuk bermain bergantian di satu perangkat atau melawan Bot AI.'}
            </p>
          </div>
          <button
            type="button"
            onClick={runConnectionTest}
            aria-label="Uji ulang koneksi Firebase"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${connStatus === 'checking' ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            disabled={connStatus !== 'connected'}
            onClick={() => {
              audioEngine.playSfx('click');
              setModeTab('online');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              modeTab === 'online' ? 'bg-white text-purple-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Online Firebase</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setModeTab('local');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              modeTab === 'local' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Lokal Fallback</span>
          </button>
        </div>
      </div>

      {/* ========================================== */}
      {/* TAB 1: MODE ONLINE FIREBASE FIRESTORE      */}
      {/* ========================================== */}
      {modeTab === 'online' && connStatus === 'connected' && (
        <div className="space-y-6">
          {/* Status Login Google */}
          {!authUser ? (
            <div className="rounded-2xl border border-purple-200 bg-white p-6 text-center space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Masuk dengan Akun Google untuk Multiplayer Online
              </h2>
              <p className="max-w-lg mx-auto text-sm text-slate-600">
                Untuk menjaga keamanan room dan skor realtime pada server Firebase Firestore, silakan
                masuk menggunakan akun Google atau gunakan tab <strong>Lokal Fallback</strong> jika tanpa login.
              </p>
              {onlineError && <p className="text-xs font-bold text-rose-600">{onlineError}</p>}
              <button
                type="button"
                disabled={onlineBusy}
                onClick={handleGoogleSignIn}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-purple-800 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                <span>{onlineBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
              </button>
            </div>
          ) : (
            <>
              {/* Info Akun Aktif */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs">
                <span className="font-bold text-emerald-950">
                  Terhubung sebagai: {authUser.displayName || authUser.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    signOutMultiplayer();
                    setActiveOnlineCode(null);
                    setOnlineRoom(null);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-rose-700 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar Akun</span>
                </button>
              </div>

              {onlineError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                  {onlineError}
                </div>
              )}

              {/* Belum di dalam room: Buat Room atau Gabung Room */}
              {!onlineRoom && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <form
                    onSubmit={handleCreateOnlineRoom}
                    className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
                  >
                    <h2 className="font-display text-xl font-extrabold text-slate-900">
                      Buat Room Kompetitif (Online)
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Nama Kamu</label>
                        <input
                          type="text"
                          value={onlinePlayerName}
                          onChange={(e) => setOnlinePlayerName(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Hero</label>
                        <select
                          value={onlineHero}
                          onChange={(e) => setOnlineHero(e.target.value as HeroId)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                        >
                          <option value="arka">Arka (Penyihir)</option>
                          <option value="luna">Luna (Ksatria)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Tingkat Soal</label>
                        <select
                          value={onlineDifficulty}
                          onChange={(e) => setOnlineDifficulty(e.target.value as Difficulty | 'mixed')}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                        >
                          <option value="mixed">Campuran</option>
                          <option value="easy">Mudah</option>
                          <option value="medium">Sedang</option>
                          <option value="hard">Sulit</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Timer / Soal</label>
                        <select
                          value={onlineDurationSec}
                          onChange={(e) => setOnlineDurationSec(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                        >
                          <option value={20}>20 Detik</option>
                          <option value={25}>25 Detik</option>
                          <option value={35}>35 Detik</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={onlineBusy}
                      className="w-full rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer disabled:opacity-60"
                    >
                      {onlineBusy ? 'Membuat Room...' : 'Buat Room Online & Dapatkan Kode'}
                    </button>
                  </form>

                  <form
                    onSubmit={handleJoinOnlineRoom}
                    className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
                  >
                    <h2 className="font-display text-xl font-extrabold text-slate-900">
                      Gabung Room Teman (Kode Room)
                    </h2>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Kode Room</label>
                      <input
                        type="text"
                        value={onlineCodeInput}
                        onChange={(e) => setOnlineCodeInput(e.target.value.toUpperCase())}
                        placeholder="Contoh: PYT482"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold font-math uppercase"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Nama Kamu</label>
                        <input
                          type="text"
                          value={onlinePlayerName}
                          onChange={(e) => setOnlinePlayerName(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Hero</label>
                        <select
                          value={onlineHero}
                          onChange={(e) => setOnlineHero(e.target.value as HeroId)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                        >
                          <option value="arka">Arka</option>
                          <option value="luna">Luna</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={onlineBusy || !onlineCodeInput.trim()}
                      className="w-full rounded-xl bg-purple-700 px-5 py-3 text-sm font-bold text-white hover:bg-purple-800 cursor-pointer disabled:opacity-60"
                    >
                      {onlineBusy ? 'Bergabung...' : 'Gabung Room Online'}
                    </button>
                  </form>
                </div>
              )}

              {/* Lobby Room Online */}
              {onlineRoom && onlineRoom.status === 'lobby' && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-bold text-purple-700">Lobby Online Realtime (Maks 4 Siswa)</p>
                      <div className="flex items-center gap-3 mt-1">
                        <h2 className="font-display text-2xl font-extrabold text-slate-900">
                          Kode Room: <span className="font-math text-purple-700">{onlineRoom.code}</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(onlineRoom.code).catch(() => {});
                            setCopiedCode(true);
                            window.setTimeout(() => setCopiedCode(false), 1500);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copiedCode ? 'Tersalin' : 'Salin'}</span>
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveOnlineCode(null);
                        setOnlineRoom(null);
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Keluar Room
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {onlinePlayersList.map((p) => (
                      <div
                        key={p.uid}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3"
                      >
                        <img
                          src={HERO_PROFILES[p.heroId].image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-xl object-cover border border-slate-300 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-900 truncate">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            {p.uid === onlineRoom.hostUid ? 'Ketua Room' : 'Peserta Siap'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs font-semibold text-slate-600">
                      Bagikan kode <strong>{onlineRoom.code}</strong> kepada temanmu (minimal 2 siswa, maksimal 4 siswa).
                    </p>
                    {isOnlineHost ? (
                      <button
                        type="button"
                        disabled={onlinePlayersList.length < 2}
                        onClick={() => startOnlineMatch(onlineRoom.code)}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Mulai Kuis Sekarang</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-purple-700">
                        Menunggu ketua room ({onlineRoom.hostName}) memulai kuis...
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Pertandingan Online Sedang Berlangsung */}
              {onlineRoom && onlineRoom.status === 'playing' && onlineCurrentQuestion && (
                <div className="space-y-4">
                  {/* Bar Timer + Skor Realtime */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                    <div className="text-xs font-bold text-slate-700">
                      Soal <span className="tabular-nums text-sky-700">{onlineRoom.currentQuestionIndex + 1}/{onlineRoom.questionIds.length}</span>
                      <span className="mx-2">·</span>
                      <span>Room {onlineRoom.code}</span>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-extrabold tabular-nums ${
                        onlineRemainingSec <= 5
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      <Clock className="h-4 w-4" />
                      <span>{onlineRemainingSec} detik</span>
                    </div>
                  </div>

                  {/* Papan Skor Realtime Semua Siswa */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {onlinePlayersList.map((p, idx) => {
                      const answeredThis = p.lastQuestionIndex >= onlineRoom.currentQuestionIndex;
                      return (
                        <div
                          key={p.uid}
                          className={`rounded-xl border p-3 ${
                            p.uid === authUser.uid
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                            <span>Peringkat #{idx + 1}</span>
                            <span>{answeredThis ? 'Sudah Jawab' : 'Menghitung...'}</span>
                          </div>
                          <p className="text-sm font-extrabold text-slate-900 truncate mt-0.5">{p.name}</p>
                          <p className="text-xs font-bold text-purple-700 tabular-nums">
                            {p.score} Poin ({p.correctCount} benar)
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {myOnlineEntry && myOnlineEntry.lastQuestionIndex >= onlineRoom.currentQuestionIndex ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
                      <h3 className="text-base font-extrabold text-emerald-950">
                        Jawaban Kamu Terkirim!
                      </h3>
                      <p className="text-xs text-emerald-800">
                        Menunggu peserta lain menyelesaikan soal ini atau timer berakhir...
                      </p>
                    </div>
                  ) : (
                    renderQuizQuestionBody(
                      onlineCurrentQuestion,
                      onlineSelectedOpt,
                      setOnlineSelectedOpt,
                      onlineNumericVal,
                      setOnlineNumericVal,
                      handleSubmitOnlineAnswer,
                      onlineRemainingSec <= 0,
                      'Kunci Jawaban Cepat'
                    )
                  )}
                </div>
              )}

              {/* Leaderboard Akhir Online */}
              {onlineRoom && onlineRoom.status === 'finished' && (
                <div className="relative overflow-hidden rounded-2xl border border-amber-300 bg-white p-6 sm:p-8 shadow-md space-y-6">
                  <MagicParticles palette="victory" burstTrigger={1} />
                  <div className="relative z-10 text-center space-y-2">
                    <Crown className="h-10 w-10 text-amber-500 mx-auto" />
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                      Leaderboard Akhir Kuis Kompetitif
                    </h2>
                    <p className="text-sm text-slate-600">
                      Skor dihitung dari ketepatan jawaban serta bonus kecepatan timer.
                    </p>
                  </div>

                  <div className="relative z-10 space-y-3">
                    {onlinePlayersList.map((p, rank) => {
                      const acc = Math.round((p.correctCount / onlineRoom.questionIds.length) * 100);
                      return (
                        <div
                          key={p.uid}
                          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
                            rank === 0
                              ? 'border-amber-300 bg-amber-50'
                              : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums ${
                                rank === 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              #{rank + 1}
                            </span>
                            <img
                              src={HERO_PROFILES[p.heroId].image}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="h-11 w-11 rounded-xl object-cover border border-slate-300"
                            />
                            <div>
                              <p className="text-base font-extrabold text-slate-900">
                                {p.name} {rank === 0 && '· Juara 1!'}
                              </p>
                              <p className="text-xs text-slate-600">Peserta Online</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-5 text-sm font-bold tabular-nums">
                            <span className="text-emerald-700">
                              {p.correctCount}/{onlineRoom.questionIds.length} Benar ({acc}%)
                            </span>
                            <span className="text-lg text-purple-700">{p.score} Poin</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="relative z-10 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveOnlineCode(null);
                        setOnlineRoom(null);
                      }}
                      className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
                    >
                      Main Kuis Baru
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ========================================== */}
      {/* TAB 2: MODE LOKAL FALLBACK                 */}
      {/* ========================================== */}
      {modeTab === 'local' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs sm:text-sm text-sky-950">
            <strong>Mode Lokal (Fallback Satu Perangkat):</strong> Bermain bergantian dengan 2–4 siswa di satu perangkat atau tantang Bot AI lengkap dengan timer 25 detik per giliran dan skor kecepatan!
          </div>

          {!room && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleCreateLocalRoom}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
              >
                <h2 className="font-display text-xl font-extrabold text-slate-900">Buat Room Lokal</h2>
                <div className="space-y-1.5">
                  <label htmlFor="mp-host" className="text-xs font-bold text-slate-700">
                    Nama Ketua Room (Pemain 1)
                  </label>
                  <input
                    id="mp-host"
                    type="text"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="mp-diff" className="text-xs font-bold text-slate-700">
                    Tingkat Kesulitan Soal (5 Soal Sama)
                  </label>
                  <select
                    id="mp-diff"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Difficulty | 'mixed')}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold"
                  >
                    <option value="mixed">Campuran (Mudah, Sedang, Sulit)</option>
                    <option value="easy">Mudah (Forest of Triangles)</option>
                    <option value="medium">Sedang (Mountain of Numbers)</option>
                    <option value="hard">Sulit (Shadow Math Castle)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  Buat Room & Dapatkan Kode
                </button>
              </form>

              <form
                onSubmit={handleJoinLocalRoom}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
              >
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  Gabung Room Lokal dengan Kode
                </h2>
                <div className="space-y-1.5">
                  <label htmlFor="mp-join-code" className="text-xs font-bold text-slate-700">
                    Kode Room (Contoh: PYT482)
                  </label>
                  <input
                    id="mp-join-code"
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="PYT..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold font-math uppercase"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="mp-join-name" className="text-xs font-bold text-slate-700">
                    Nama Kamu
                  </label>
                  <input
                    id="mp-join-name"
                    type="text"
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder="Tulis namamu..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold"
                  />
                </div>
                {joinError && <p className="text-xs font-semibold text-rose-600">{joinError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-purple-700 px-5 py-3 text-sm font-bold text-white hover:bg-purple-800 cursor-pointer"
                >
                  Gabung Room
                </button>
              </form>
            </div>
          )}

          {room && room.status === 'lobby' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-500">Lobby Pertandingan Lokal</p>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    Kode Room: <span className="font-math text-purple-700">{room.code}</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setRoom(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Keluar Room
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {room.participants.map((p, idx) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3 justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={HERO_PROFILES[p.heroId].image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 rounded-xl object-cover border border-slate-300 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-900 truncate">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {p.isBot ? 'Pemain Virtual (AI)' : `Pemain ${idx + 1} · Lokal`}
                        </p>
                      </div>
                    </div>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => removeParticipant(p.id)}
                        aria-label={`Hapus ${p.name}`}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {room.participants.length < 4 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div className="flex flex-wrap items-end gap-3 flex-1">
                    <div className="space-y-1 flex-1 min-w-[180px]">
                      <label className="text-xs font-bold text-slate-700">
                        Tambah Teman di Perangkat Ini
                      </label>
                      <input
                        type="text"
                        value={newLocalPlayerName}
                        onChange={(e) => setNewLocalPlayerName(e.target.value)}
                        placeholder="Nama pemain berikutnya..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <select
                      value={newLocalHero}
                      onChange={(e) => setNewLocalHero(e.target.value as HeroId)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      <option value="arka">Hero: Arka</option>
                      <option value="luna">Hero: Luna</option>
                    </select>
                    <button
                      type="button"
                      onClick={addLocalHuman}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Tambah Pemain</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={addVirtualBot}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2.5 text-xs font-bold text-purple-800 hover:bg-purple-100 cursor-pointer whitespace-nowrap"
                  >
                    <Bot className="h-4 w-4" />
                    <span>Tambah Bot AI</span>
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs font-semibold text-slate-600">
                  Pemain siap: <strong className="tabular-nums">{room.participants.length}/4</strong> (Minimal 2 pemain)
                </p>
                <button
                  type="button"
                  disabled={room.participants.length < 2}
                  onClick={startLocalMatch}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Mulai Kuis Lokal</span>
                </button>
              </div>
            </div>
          )}

          {room && room.status === 'playing' && activeLocalPlayer && currentLocalQuestion && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {room.participants.map((p, idx) => {
                  const isTurn = idx === room.currentTurnIndex;
                  return (
                    <div
                      key={p.id}
                      className={`rounded-xl border p-3 ${
                        isTurn ? 'border-purple-600 bg-purple-50 ring-2 ring-purple-200' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-500">
                        {isTurn ? 'Giliran Aktif' : p.isBot ? 'Bot AI' : 'Menunggu'}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs font-bold text-purple-700 tabular-nums mt-0.5">
                        {p.score} Poin ({p.correctCount} benar)
                      </p>
                    </div>
                  );
                })}
              </div>

              {activeLocalPlayer.isBot ? (
                <div className="rounded-2xl border border-purple-200 bg-white p-8 text-center space-y-3">
                  <Bot className="h-10 w-10 text-purple-700 mx-auto" />
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {activeLocalPlayer.name} sedang menjawab Soal #{room.currentQuestionIndex + 1}...
                  </h3>
                  <p className="text-xs text-slate-500">
                    {botThinking ? 'Menghitung dengan cepat...' : 'Selesai!'}
                  </p>
                </div>
              ) : !handoffConfirmed ? (
                <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center space-y-4 shadow-sm">
                  <img
                    src={HERO_PROFILES[activeLocalPlayer.heroId].image}
                    alt={activeLocalPlayer.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 rounded-2xl object-cover mx-auto border-2 border-amber-400"
                  />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-amber-700">
                      Soal {room.currentQuestionIndex + 1} dari {room.questionIds.length} · Timer 25 detik
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-slate-900">
                      Giliran {activeLocalPlayer.name}!
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setLocalTimeLeft(25);
                      setHandoffConfirmed(true);
                    }}
                    className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-sky-700 cursor-pointer"
                  >
                    Saya {activeLocalPlayer.name}, Mulai Timer & Buka Soal!
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold">
                    <span className="text-purple-700">
                      Giliran: {activeLocalPlayer.name} (Soal {room.currentQuestionIndex + 1}/{room.questionIds.length})
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 tabular-nums ${
                        localTimeLeft <= 5 ? 'text-rose-600' : 'text-sky-700'
                      }`}
                    >
                      <Clock className="h-4 w-4" />
                      {localTimeLeft} detik
                    </span>
                  </div>
                  {renderQuizQuestionBody(
                    currentLocalQuestion,
                    localSelectedOpt,
                    setLocalSelectedOpt,
                    localNumericVal,
                    setLocalNumericVal,
                    handleSubmitLocalAnswer,
                    false,
                    'Kunci Jawaban Cepat'
                  )}
                </div>
              )}
            </div>
          )}

          {room && room.status === 'finished' && (
            <div className="rounded-2xl border border-amber-300 bg-white p-6 sm:p-8 shadow-md space-y-6">
              <div className="text-center space-y-2">
                <Crown className="h-10 w-10 text-amber-500 mx-auto" />
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Leaderboard Akhir Mode Lokal
                </h2>
              </div>

              <div className="space-y-3">
                {[...room.participants]
                  .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount)
                  .map((p, rank) => {
                    const accuracy = Math.round((p.correctCount / room.questionIds.length) * 100);
                    return (
                      <div
                        key={p.id}
                        className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 ${
                          rank === 0 ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums ${
                              rank === 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            #{rank + 1}
                          </span>
                          <img
                            src={HERO_PROFILES[p.heroId].image}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 rounded-xl object-cover border border-slate-300"
                          />
                          <div>
                            <p className="text-base font-extrabold text-slate-900">
                              {p.name} {rank === 0 && '· Juara 1!'}
                            </p>
                            <p className="text-xs text-slate-600">
                              {p.isBot ? 'Pemain Virtual (AI)' : 'Pemain Lokal'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 text-sm font-bold tabular-nums">
                          <span className="text-emerald-700">
                            {p.correctCount}/{room.questionIds.length} Benar ({accuracy}%)
                          </span>
                          <span className="text-lg text-purple-700">{p.score} Poin</span>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setRoom(null)}
                  className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  Main Pertandingan Baru
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
