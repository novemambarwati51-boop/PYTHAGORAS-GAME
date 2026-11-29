import { Difficulty, HeroId, MultiplayerParticipant, MultiplayerRoom } from '../types/game';

/**
 * Arsitektur adaptor Multiplayer.
 * Saat ini menggunakan LocalSessionAdapter (bermain bergantian pada satu perangkat
 * dan dukungan pemain virtual/bot AI).
 * Disiapkan dengan kontrak antarmuka bersih agar dapat dihubungkan ke
 * Firebase Realtime Database atau layanan sinkronisasi daring di masa depan.
 */
export interface MultiplayerTransport {
  readonly mode: 'local-device' | 'firebase-rtdb';
  readonly isOnlineBackendConfigured: boolean;
  createRoom(params: {
    hostName: string;
    heroId: HeroId;
    difficulty: Difficulty | 'mixed';
    questionIds: string[];
  }): MultiplayerRoom;
  joinRoomByCode(
    rooms: Record<string, MultiplayerRoom>,
    code: string,
    playerName: string,
    heroId: HeroId
  ): MultiplayerRoom | null;
}

const ROOMS_STORAGE_KEY = 'pythagora_local_rooms_v1';

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'PYT';
  for (let i = 0; i < 3; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function loadLocalRooms(): Record<string, MultiplayerRoom> {
  try {
    const raw = localStorage.getItem(ROOMS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, MultiplayerRoom>) : {};
  } catch {
    return {};
  }
}

export function saveLocalRooms(rooms: Record<string, MultiplayerRoom>): void {
  try {
    localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
  } catch {
    // Ignore storage error
  }
}

export class LocalSessionAdapter implements MultiplayerTransport {
  public readonly mode = 'local-device' as const;
  public readonly isOnlineBackendConfigured = false;

  public createRoom(params: {
    hostName: string;
    heroId: HeroId;
    difficulty: Difficulty | 'mixed';
    questionIds: string[];
  }): MultiplayerRoom {
    const code = generateRoomCode();
    const host: MultiplayerParticipant = {
      id: `p_${Date.now()}_host`,
      name: params.hostName.trim() || 'Pemain 1',
      heroId: params.heroId,
      isBot: false,
      score: 0,
      correctCount: 0,
      answers: [],
    };
    const room: MultiplayerRoom = {
      code,
      hostName: host.name,
      difficulty: params.difficulty,
      questionIds: params.questionIds,
      participants: [host],
      status: 'lobby',
      currentQuestionIndex: 0,
      currentTurnIndex: 0,
    };
    const rooms = loadLocalRooms();
    rooms[code] = room;
    saveLocalRooms(rooms);
    return room;
  }

  public joinRoomByCode(
    rooms: Record<string, MultiplayerRoom>,
    code: string,
    playerName: string,
    heroId: HeroId
  ): MultiplayerRoom | null {
    const cleanCode = code.trim().toUpperCase();
    const room = rooms[cleanCode];
    if (!room || room.participants.length >= 4 || room.status !== 'lobby') {
      return null;
    }
    const newPlayer: MultiplayerParticipant = {
      id: `p_${Date.now()}_${room.participants.length + 1}`,
      name: playerName.trim() || `Pemain ${room.participants.length + 1}`,
      heroId,
      isBot: false,
      score: 0,
      correctCount: 0,
      answers: [],
    };
    const updated: MultiplayerRoom = {
      ...room,
      participants: [...room.participants, newPlayer],
    };
    const all = { ...rooms, [cleanCode]: updated };
    saveLocalRooms(all);
    return updated;
  }
}

/**
 * Placeholder blueprint untuk integrasi Firebase Realtime Database di masa mendatang:
 * - Path DB: `/rooms/{roomCode}`
 * - Sinkronisasi status lobby, questionIds yang sama, serta skor real-time via `onValue`.
 */
export const localMultiplayerAdapter = new LocalSessionAdapter();
