import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Copy, Crown, Play, Plus, Trash2, Users } from 'lucide-react';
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
import { QuestionCard } from '../components/QuestionCard';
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
  const [hostName, setHostName] = useState(defaultName || 'Petualang 1');
  const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>('mixed');
  const [joinCode, setJoinCode] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinError, setJoinError] = useState('');
  const [newLocalPlayerName, setNewLocalPlayerName] = useState('');
  const [newLocalHero, setNewLocalHero] = useState<HeroId>('luna');
  const [room, setRoom] = useState<MultiplayerRoom | null>(null);
  const [handoffConfirmed, setHandoffConfirmed] = useState(false);
  const [botThinking, setBotThinking] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const pickFiveQuestions = (diff: Difficulty | 'mixed'): string[] => {
    const pool =
      diff === 'mixed'
        ? QUESTION_BANK.filter((q) => q.options && q.options.length > 0)
        : QUESTION_BANK.filter((q) => q.difficulty === diff && q.options && q.options.length > 0);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5).map((q) => q.id);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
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

  const handleJoinRoom = (e: React.FormEvent) => {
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
      setJoinError('Kode room tidak ditemukan di perangkat ini, sudah penuh (maks 4), atau sudah dimulai.');
      return;
    }
    audioEngine.playSfx('unlock');
    setRoom(joined);
    setJoinError('');
  };

  const syncRoom = (updated: MultiplayerRoom) => {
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
    syncRoom({ ...room, participants: [...room.participants, p] });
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
    syncRoom({ ...room, participants: [...room.participants, p] });
  };

  const removeParticipant = (id: string) => {
    if (!room || room.participants.length <= 1) return;
    audioEngine.playSfx('click');
    syncRoom({
      ...room,
      participants: room.participants.filter((p) => p.id !== id),
    });
  };

  const startMatch = () => {
    if (!room || room.participants.length < 2) return;
    audioEngine.playSfx('unlock');
    setHandoffConfirmed(false);
    syncRoom({
      ...room,
      status: 'playing',
      currentQuestionIndex: 0,
      currentTurnIndex: 0,
    });
  };

  const currentQuestion: Question | undefined = room
    ? QUESTION_BANK.find((q) => q.id === room.questionIds[room.currentQuestionIndex])
    : undefined;

  const activePlayer = room ? room.participants[room.currentTurnIndex] : undefined;

  // Bot turn simulation (realistic 700ms delay)
  useEffect(() => {
    if (!room || room.status !== 'playing' || !activePlayer || !activePlayer.isBot || !currentQuestion) {
      return;
    }
    setBotThinking(true);
    const timer = window.setTimeout(() => {
      const botAccuracy = 0.72;
      const isCorrect = Math.random() < botAccuracy;
      const points = isCorrect ? 100 : 0;

      const updatedParticipants = room.participants.map((p, idx) =>
        idx === room.currentTurnIndex
          ? {
              ...p,
              score: p.score + points,
              correctCount: p.correctCount + (isCorrect ? 1 : 0),
              answers: [
                ...p.answers,
                { questionId: currentQuestion.id, isCorrect, points },
              ],
            }
          : p
      );

      const nextTurn = room.currentTurnIndex + 1;
      const isLastPlayerForQ = nextTurn >= updatedParticipants.length;
      const nextQ = isLastPlayerForQ ? room.currentQuestionIndex + 1 : room.currentQuestionIndex;
      const matchFinished = nextQ >= room.questionIds.length;

      setBotThinking(false);
      setHandoffConfirmed(false);
      syncRoom({
        ...room,
        participants: updatedParticipants,
        currentTurnIndex: isLastPlayerForQ ? 0 : nextTurn,
        currentQuestionIndex: matchFinished ? room.currentQuestionIndex : nextQ,
        status: matchFinished ? 'finished' : 'playing',
      });
    }, 750);

    return () => window.clearTimeout(timer);
  }, [room, activePlayer, currentQuestion]);

  const handleHumanAnswer = (res: { isCorrect: boolean }) => {
    if (!room || !activePlayer || !currentQuestion) return;
    const points = res.isCorrect ? 100 : 0;

    const updatedParticipants = room.participants.map((p, idx) =>
      idx === room.currentTurnIndex
        ? {
            ...p,
            score: p.score + points,
            correctCount: p.correctCount + (res.isCorrect ? 1 : 0),
            answers: [
              ...p.answers,
              { questionId: currentQuestion.id, isCorrect: res.isCorrect, points },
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
    syncRoom({
      ...room,
      participants: updatedParticipants,
      currentTurnIndex: isLastPlayerForQ ? 0 : nextTurn,
      currentQuestionIndex: matchFinished ? room.currentQuestionIndex : nextQ,
      status: matchFinished ? 'finished' : 'playing',
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-sky-700">
            Mode Lokal Bergantian & Pemain Virtual (2–4 Pemain)
          </p>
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

      {/* Pemberitahuan transparan mengenai status mode lokal vs online */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs sm:text-sm text-sky-950">
        <strong>Info Mode Multiplayer:</strong> Backend daring (Firebase Realtime Database) belum
        dikonfigurasi pada lingkungan ini, sehingga mode ini berjalan sebagai{' '}
        <strong>Multiplayer Demonstrasi Lokal</strong> (bermain bergantian pada satu perangkat bersama
        teman atau melawan Pemain Virtual/Bot AI dengan soal yang sama).
      </div>

      {/* Belum punya room: Buat Room atau Gabung Room */}
      {!room && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateRoom}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
          >
            <h2 className="font-display text-xl font-extrabold text-slate-900">Buat Room Baru</h2>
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
                Tingkat Kesulitan Soal (5 Soal Sama untuk Semua)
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
            onSubmit={handleJoinRoom}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
          >
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Gabung Room dengan Kode
            </h2>
            <p className="text-xs text-slate-600">
              Masukkan kode room lokal yang dibuat di perangkat ini untuk bergabung ke daftar pemain.
            </p>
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

      {/* Lobby Room */}
      {room && room.status === 'lobby' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold text-slate-500">Lobby Pertandingan Lokal</p>
              <div className="flex items-center gap-3 mt-1">
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  Kode Room: <span className="font-math text-purple-700">{room.code}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(room.code).catch(() => {});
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
              onClick={() => setRoom(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Keluar Room
            </button>
          </div>

          {/* Daftar Pemain (2-4 pemain) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {room.participants.map((p, idx) => {
              const hero = HERO_PROFILES[p.heroId];
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3 justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={hero.image}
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
              );
            })}
          </div>

          {/* Tambah Pemain Lokal atau Bot AI */}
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
                <span>Tambah Pemain Virtual (Bot AI)</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-sky-600" />
              <span>
                Pemain siap: <strong className="tabular-nums">{room.participants.length}/4</strong>{' '}
                (Minimal 2 pemain untuk mulai)
              </span>
            </p>
            <button
              type="button"
              disabled={room.participants.length < 2}
              onClick={startMatch}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Mulai Pertandingan</span>
            </button>
          </div>
        </div>
      )}

      {/* Bermain Bergantian */}
      {room && room.status === 'playing' && activePlayer && currentQuestion && (
        <div className="space-y-4">
          {/* Papan Skor Langsung */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {room.participants.map((p, idx) => {
              const isTurn = idx === room.currentTurnIndex;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-3 transition-all ${
                    isTurn
                      ? 'border-purple-600 bg-purple-50 ring-2 ring-purple-200'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-500">
                    {isTurn ? 'Sedang Menjawab' : p.isBot ? 'Bot AI' : 'Menunggu'}
                  </p>
                  <p className="text-sm font-extrabold text-slate-900 truncate">{p.name}</p>
                  <p className="text-xs font-bold text-purple-700 tabular-nums mt-0.5">
                    Skor: {p.score} ({p.correctCount} benar)
                  </p>
                </div>
              );
            })}
          </div>

          {activePlayer.isBot ? (
            <div className="rounded-2xl border border-purple-200 bg-white p-8 text-center space-y-3">
              <Bot className="h-10 w-10 text-purple-700 mx-auto" />
              <h3 className="text-lg font-extrabold text-slate-900">
                {activePlayer.name} sedang menghitung Soal #{room.currentQuestionIndex + 1}...
              </h3>
              <p className="text-xs text-slate-500">
                {botThinking ? 'Memilih jawaban terbaik berdasarkan algoritma geometri...' : 'Selesai!'}
              </p>
            </div>
          ) : !handoffConfirmed ? (
            <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center space-y-4 shadow-sm">
              <img
                src={HERO_PROFILES[activePlayer.heroId].image}
                alt={activePlayer.name}
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-2xl object-cover mx-auto border-2 border-amber-400"
              />
              <div className="space-y-1">
                <p className="text-xs font-bold text-amber-700">
                  Soal {room.currentQuestionIndex + 1} dari {room.questionIds.length}
                </p>
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  Giliran {activePlayer.name}!
                </h2>
                <p className="text-sm text-slate-600">
                  Pastikan pemain lain tidak mengintip layar sebelum kamu membuka soal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setHandoffConfirmed(true);
                }}
                className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-sky-700 cursor-pointer"
              >
                Saya {activePlayer.name}, Buka Soal!
              </button>
            </div>
          ) : (
            <QuestionCard
              question={currentQuestion}
              questionNumber={room.currentQuestionIndex + 1}
              totalQuestions={room.questionIds.length}
              mode="multiplayer"
              playerLabel={activePlayer.name}
              onCompleteQuestion={handleHumanAnswer}
            />
          )}
        </div>
      )}

      {/* Leaderboard Akhir Multiplayer */}
      {room && room.status === 'finished' && (
        <div className="rounded-2xl border border-amber-300 bg-white p-6 sm:p-8 shadow-md space-y-6">
          <div className="text-center space-y-2">
            <Crown className="h-10 w-10 text-amber-500 mx-auto" />
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Hasil Akhir Pertandingan Multiplayer
            </h2>
            <p className="text-sm text-slate-600">
              Pemenang ditentukan berdasarkan total skor dan ketepatan jawaban dari 5 soal yang sama.
            </p>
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
                      rank === 0
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums ${
                          rank === 0
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-200 text-slate-700'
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
                          {p.name} {rank === 0 && '· Pemenang!'}
                        </p>
                        <p className="text-xs text-slate-600">
                          {p.isBot ? 'Pemain Virtual (AI)' : 'Pemain Lokal'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 text-sm font-bold tabular-nums">
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        {p.correctCount}/{room.questionIds.length} Benar ({accuracy}%)
                      </span>
                      <span className="text-lg text-purple-700">{p.score} Poin</span>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setRoom(null);
              }}
              className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              Main Pertandingan Baru
            </button>
            <button
              type="button"
              onClick={onBackMenu}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Kembali ke Menu Utama
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
