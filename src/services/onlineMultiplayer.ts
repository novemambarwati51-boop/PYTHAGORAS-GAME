import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { Difficulty, HeroId } from '../types/game';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export interface OnlinePlayerEntry {
  uid: string;
  name: string;
  heroId: HeroId;
  score: number;
  correctCount: number;
  answeredCount: number;
  lastQuestionIndex: number;
}

export interface OnlineMultiplayerRoom {
  code: string;
  hostUid: string;
  hostName: string;
  difficulty: Difficulty | 'mixed';
  questionIds: string[];
  memberUids: string[];
  players: Record<string, OnlinePlayerEntry>;
  status: 'lobby' | 'playing' | 'finished';
  currentQuestionIndex: number;
  questionDurationSec: number;
  questionStartedAtMs: number;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export function generateOnlineRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'PYT';
  for (let i = 0; i < 3; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function createOnlineRoom(params: {
  hostName: string;
  heroId: HeroId;
  difficulty: Difficulty | 'mixed';
  questionIds: string[];
  questionDurationSec?: number;
}): Promise<OnlineMultiplayerRoom> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Pengguna harus login dengan Google terlebih dahulu untuk membuat room online.');
  }
  const code = generateOnlineRoomCode();
  const cleanName = (params.hostName.trim() || user.displayName || 'Pemain 1').slice(0, 40);
  const path = `rooms/${code}`;

  const roomDoc: OnlineMultiplayerRoom = {
    code,
    hostUid: user.uid,
    hostName: cleanName,
    difficulty: params.difficulty,
    questionIds: params.questionIds.slice(0, 10),
    memberUids: [user.uid],
    players: {
      [user.uid]: {
        uid: user.uid,
        name: cleanName,
        heroId: params.heroId,
        score: 0,
        correctCount: 0,
        answeredCount: 0,
        lastQuestionIndex: -1,
      },
    },
    status: 'lobby',
    currentQuestionIndex: 0,
    questionDurationSec: params.questionDurationSec ?? 25,
    questionStartedAtMs: Date.now(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'rooms', code), roomDoc);
    return roomDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinOnlineRoom(params: {
  code: string;
  playerName: string;
  heroId: HeroId;
}): Promise<OnlineMultiplayerRoom> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan login dengan Google terlebih dahulu untuk bergabung ke room online.');
  }
  const cleanCode = params.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleanCode.length < 4 || cleanCode.length > 10) {
    throw new Error('Format kode room tidak valid.');
  }

  const path = `rooms/${cleanCode}`;
  const roomRef = doc(db, 'rooms', cleanCode);
  const cleanName = (params.playerName.trim() || user.displayName || 'Petualang').slice(0, 40);

  try {
    // Cek awal keberadaan room sebelum transaksi
    const preSnap = await getDoc(roomRef);
    if (!preSnap.exists()) {
      throw new Error(`Room dengan kode "${cleanCode}" tidak ditemukan.`);
    }

    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error(`Room dengan kode "${cleanCode}" tidak ditemukan.`);
      }
      const data = snap.data() as OnlineMultiplayerRoom;
      if (data.memberUids.includes(user.uid)) {
        return data;
      }
      if (data.status !== 'lobby') {
        throw new Error('Pertandingan pada room ini sudah dimulai atau selesai.');
      }
      if (data.memberUids.length >= 4) {
        throw new Error('Room sudah penuh (maksimal 4 siswa).');
      }

      const nextMembers = [...data.memberUids, user.uid];
      const nextPlayers = {
        ...data.players,
        [user.uid]: {
          uid: user.uid,
          name: cleanName,
          heroId: params.heroId,
          score: 0,
          correctCount: 0,
          answeredCount: 0,
          lastQuestionIndex: -1,
        },
      };

      tx.update(roomRef, {
        memberUids: nextMembers,
        players: nextPlayers,
        updatedAt: serverTimestamp(),
      });

      return {
        ...data,
        memberUids: nextMembers,
        players: nextPlayers,
      };
    });

    return result;
  } catch (error) {
    if (error instanceof Error && !error.message.toLowerCase().includes('permission')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeOnlineRoom(
  code: string,
  onRoomUpdate: (room: OnlineMultiplayerRoom | null) => void,
  onError: (err: Error) => void
): () => void {
  const path = `rooms/${code}`;
  return onSnapshot(
    doc(db, 'rooms', code),
    (snap) => {
      if (!snap.exists()) {
        onRoomUpdate(null);
        return;
      }
      onRoomUpdate(snap.data() as OnlineMultiplayerRoom);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function startOnlineMatch(code: string): Promise<void> {
  const path = `rooms/${code}`;
  const roomRef = doc(db, 'rooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error('Room tidak ditemukan.');
      const data = snap.data() as OnlineMultiplayerRoom;
      if (data.memberUids.length < 2) {
        throw new Error('Minimal 2 siswa diperlukan untuk memulai kuis kompetitif.');
      }
      tx.update(roomRef, {
        status: 'playing',
        currentQuestionIndex: 0,
        questionStartedAtMs: Date.now(),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (error instanceof Error && !error.message.toLowerCase().includes('permission')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitOnlineAnswer(params: {
  code: string;
  questionIndex: number;
  isCorrect: boolean;
  speedBonus: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `rooms/${params.code}`;
  const roomRef = doc(db, 'rooms', params.code);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.data() as OnlineMultiplayerRoom;
      if (data.status !== 'playing') return;

      const existingEntry = data.players[user.uid];
      if (!existingEntry || existingEntry.lastQuestionIndex >= params.questionIndex) {
        return; // Idempotent: sudah menjawab soal ini
      }

      const gained = params.isCorrect ? 100 + Math.max(0, Math.round(params.speedBonus)) : 0;
      const updatedEntry: OnlinePlayerEntry = {
        ...existingEntry,
        score: existingEntry.score + gained,
        correctCount: existingEntry.correctCount + (params.isCorrect ? 1 : 0),
        answeredCount: existingEntry.answeredCount + 1,
        lastQuestionIndex: params.questionIndex,
      };

      tx.update(roomRef, {
        [`players.${user.uid}`]: updatedEntry,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function advanceOnlineQuestion(
  code: string,
  expectedCurrentIndex: number
): Promise<void> {
  const path = `rooms/${code}`;
  const roomRef = doc(db, 'rooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.data() as OnlineMultiplayerRoom;
      if (data.status !== 'playing' || data.currentQuestionIndex !== expectedCurrentIndex) {
        return;
      }

      const nextIndex = data.currentQuestionIndex + 1;
      if (nextIndex >= data.questionIds.length) {
        tx.update(roomRef, {
          status: 'finished',
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(roomRef, {
          currentQuestionIndex: nextIndex,
          questionStartedAtMs: Date.now(),
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
