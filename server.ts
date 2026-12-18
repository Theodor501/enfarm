import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import type {
  AvatarId,
  OutfitId,
  PlayerAnswerRecord,
  PlayerState,
  PowerUpType,
  QuestionItem,
  RoomState,
} from './src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ClientMeta {
  ws: WebSocket;
  pin?: string;
  role?: 'host' | 'player';
  playerId?: string;
}

const rooms = new Map<string, RoomState>();
const roomClients = new Map<string, Set<ClientMeta>>();

function generatePin(): string {
  let pin = '';
  do {
    pin = String(Math.floor(100000 + Math.random() * 900000));
  } while (rooms.has(pin));
  return pin;
}

function sendJson(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(pin: string) {
  const room = rooms.get(pin);
  const clients = roomClients.get(pin);
  if (!room || !clients) return;
  const msg = JSON.stringify({ type: 'room:state', room });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(msg);
    }
  }
}

function attachClientToRoom(client: ClientMeta, pin: string) {
  if (client.pin && client.pin !== pin) {
    roomClients.get(client.pin)?.delete(client);
  }
  client.pin = pin;
  if (!roomClients.has(pin)) {
    roomClients.set(pin, new Set());
  }
  roomClients.get(pin)!.add(client);
}

function calcServerScore(
  question: QuestionItem,
  selectedOptionIds: string[]
): { pointsEarned: number; isCorrect: boolean } {
  const correctSet = new Set(question.correctOptionIds);
  const unique = Array.from(new Set(selectedOptionIds));
  if (question.type === 'multi') {
    if (correctSet.size === 0) return { pointsEarned: 0, isCorrect: false };
    let correctPicked = 0;
    let wrongPicked = 0;
    for (const id of unique) {
      if (correctSet.has(id)) correctPicked += 1;
      else wrongPicked += 1;
    }
    const ratio = Math.max(0, Math.min(1, (correctPicked - wrongPicked) / correctSet.size));
    return {
      pointsEarned: Math.round(question.points * ratio),
      isCorrect: correctPicked === correctSet.size && wrongPicked === 0,
    };
  }
  const ok =
    unique.length === correctSet.size && unique.every((id) => correctSet.has(id));
  return {
    pointsEarned: ok ? question.points : 0,
    isCorrect: ok,
  };
}

function calcStreakBonus(newStreak: number): number {
  if (newStreak < 2) return 0;
  return Math.min(120, (newStreak - 1) * 20);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const client: ClientMeta = { ws };

    ws.on('message', (raw) => {
      try {
        const data = JSON.parse(raw.toString());
        const type = data?.type as string;

        if (type === 'ping') {
          sendJson(ws, { type: 'pong', ts: Date.now() });
          return;
        }

        if (type === 'host:create') {
          const pin = data.preferredPin && !rooms.has(data.preferredPin)
            ? String(data.preferredPin)
            : generatePin();
          const questions: QuestionItem[] = Array.isArray(data.questions) ? data.questions : [];
          const newRoom: RoomState = {
            pin,
            phase: 'lobby',
            createdAt: Date.now(),
            questions,
            players: {},
            cheatLogs: [],
          };
          rooms.set(pin, newRoom);
          client.role = 'host';
          attachClientToRoom(client, pin);
          sendJson(ws, { type: 'room:state', room: newRoom });
          return;
        }

        if (type === 'host:rejoin') {
          const pin = String(data.pin || '').trim();
          const room = rooms.get(pin);
          if (!room) {
            sendJson(ws, { type: 'error', code: 'ROOM_NOT_FOUND', message: 'Phòng không tồn tại hoặc đã đóng.' });
            return;
          }
          client.role = 'host';
          attachClientToRoom(client, pin);
          sendJson(ws, { type: 'room:state', room });
          return;
        }

        if (type === 'host:update_questions') {
          const pin = String(data.pin || '').trim();
          const room = rooms.get(pin);
          if (!room) return;
          if (Array.isArray(data.questions) && data.questions.length > 0) {
            room.questions = data.questions;
            broadcastRoom(pin);
          }
          return;
        }

        if (type === 'host:start_game') {
          const pin = String(data.pin || '').trim();
          const room = rooms.get(pin);
          if (!room) return;
          room.phase = 'playing';
          room.startedAt = Date.now();
          for (const p of Object.values(room.players)) {
            if (p.status === 'waiting') {
              p.status = 'playing';
              p.lastActiveAt = Date.now();
            }
          }
          broadcastRoom(pin);
          return;
        }

        if (type === 'host:end_game') {
          const pin = String(data.pin || '').trim();
          const room = rooms.get(pin);
          if (!room) return;
          room.phase = 'finished';
          room.endedAt = Date.now();
          for (const p of Object.values(room.players)) {
            if (p.status === 'playing' || p.status === 'waiting') {
              p.status = 'finished';
            }
          }
          broadcastRoom(pin);
          return;
        }

        if (type === 'host:reset_room') {
          const pin = String(data.pin || '').trim();
          const room = rooms.get(pin);
          if (!room) return;
          room.phase = 'lobby';
          room.startedAt = undefined;
          room.endedAt = undefined;
          room.players = {};
          room.cheatLogs = [];
          broadcastRoom(pin);
          return;
        }

        if (type === 'host:kick_player') {
          const pin = String(data.pin || '').trim();
          const playerId = String(data.playerId || '');
          const room = rooms.get(pin);
          if (!room || !room.players[playerId]) return;
          if (room.phase === 'lobby') {
            delete room.players[playerId];
          } else {
            room.players[playerId].status = 'disqualified';
            room.players[playerId].disqualifyReason = 'Host đã loại khỏi phòng thi.';
          }
          broadcastRoom(pin);
          return;
        }

        if (type === 'player:leave_lobby') {
          const pin = String(data.pin || '').trim();
          const playerId = String(data.playerId || '').trim();
          const room = rooms.get(pin);
          if (!room || room.phase !== 'lobby' || !room.players[playerId]) return;
          delete room.players[playerId];
          if (client.playerId === playerId) {
            client.playerId = undefined;
          }
          broadcastRoom(pin);
          return;
        }

        if (type === 'player:join') {
          const pin = String(data.pin || '').trim();
          const room = rooms.get(pin);
          if (!room) {
            sendJson(ws, {
              type: 'player:join_error',
              code: 'ROOM_NOT_FOUND',
              message: 'Mã PIN không đúng hoặc phòng chưa được mở.',
            });
            return;
          }

          const playerId = String(data.playerId || '').trim();
          const name = String(data.name || '').trim().slice(0, 32);
          const avatarId = (data.avatarId as AvatarId) || 'sales';
          const outfitId = (data.outfitId as OutfitId) || 'enfarm_polo';
          const deviceId = String(data.deviceId || '').trim();
          const fpHash = String(data.fpHash || '').trim();

          if (!playerId || !name || !deviceId) {
            sendJson(ws, {
              type: 'player:join_error',
              code: 'INVALID_PAYLOAD',
              message: 'Vui lòng nhập đầy đủ tên và chọn nhân vật.',
            });
            return;
          }

          const existingSelf = room.players[playerId];
          if (existingSelf) {
            existingSelf.name = name || existingSelf.name;
            existingSelf.outfitId = outfitId;
            existingSelf.avatarId = avatarId;
            client.role = 'player';
            client.playerId = playerId;
            attachClientToRoom(client, pin);
            broadcastRoom(pin);
            sendJson(ws, { type: 'player:joined', playerId, room });
            return;
          }

          const duplicateNamePlayer = Object.values(room.players).find(
            (p) =>
              p.id !== playerId &&
              p.status !== 'disqualified' &&
              p.name.trim().toLowerCase() === name.trim().toLowerCase()
          );
          if (duplicateNamePlayer) {
            sendJson(ws, {
              type: 'player:join_error',
              code: 'DUPLICATE_NAME',
              message: `Tên "${name}" đã có người dùng trong phòng. Vui lòng thêm tên bộ phận (VD: ${name} - Sales).`,
            });
            return;
          }

          if (room.phase === 'finished') {
            sendJson(ws, {
              type: 'player:join_error',
              code: 'GAME_FINISHED',
              message: 'Trận đấu đã kết thúc.',
            });
            return;
          }

          const newPlayer: PlayerState = {
            id: playerId,
            name,
            avatarId,
            outfitId,
            deviceId,
            fpHash,
            score: 0,
            totalTimeMs: 0,
            currentQuestionIndex: 0,
            status: room.phase === 'playing' ? 'playing' : 'waiting',
            cheatWarnings: 0,
            joinedAt: Date.now(),
            lastActiveAt: Date.now(),
            answers: [],
            powerUps: { fifty_fifty: 1, hint: 1, score_boost: 1, bonus_points: 0 },
            bossesDefeated: 0,
            streak: 0,
            maxStreak: 0,
          };

          room.players[playerId] = newPlayer;
          client.role = 'player';
          client.playerId = playerId;
          attachClientToRoom(client, pin);
          broadcastRoom(pin);
          sendJson(ws, { type: 'player:joined', playerId, room });
          return;
        }

        if (type === 'player:change_outfit') {
          const pin = String(data.pin || '').trim();
          const playerId = String(data.playerId || '').trim();
          const outfitId = data.outfitId as OutfitId;
          const room = rooms.get(pin);
          if (!room || !room.players[playerId] || !outfitId) return;
          room.players[playerId].outfitId = outfitId;
          broadcastRoom(pin);
          return;
        }

        if (type === 'player:use_powerup') {
          const pin = String(data.pin || '').trim();
          const playerId = String(data.playerId || '').trim();
          const powerUp = data.powerUp as PowerUpType;
          const room = rooms.get(pin);
          if (!room) return;
          const player = room.players[playerId];
          if (!player || player.status !== 'playing') return;
          if (player.powerUps && player.powerUps[powerUp] > 0) {
            player.powerUps[powerUp] -= 1;
            if (powerUp === 'bonus_points') {
              player.score += 100;
            }
            broadcastRoom(pin);
          }
          return;
        }

        if (type === 'player:submit_answer') {
          const pin = String(data.pin || '').trim();
          const playerId = String(data.playerId || '').trim();
          const questionId = String(data.questionId || '').trim();
          const selectedOptionIds: string[] = Array.isArray(data.selectedOptionIds)
            ? data.selectedOptionIds.map(String)
            : [];
          const timeTakenMs = Math.max(50, Math.round(Number(data.timeTakenMs) || 0));
          const cheated = Boolean(data.cheated);
          const usedPowerUp = data.usedPowerUp as PowerUpType | undefined;

          const room = rooms.get(pin);
          if (!room) return;
          const player = room.players[playerId];
          if (!player || player.status === 'disqualified' || room.phase !== 'playing') return;

          const qIdx = room.questions.findIndex((q) => q.id === questionId);
          const question = qIdx >= 0 ? room.questions[qIdx] : undefined;
          if (!question) return;

          if (player.answers.some((a) => a.questionId === questionId)) {
            const minNext = Math.min(room.questions.length, Math.max(player.answers.length, qIdx + 1));
            if (player.currentQuestionIndex < minNext) {
              player.currentQuestionIndex = minNext;
              if (minNext >= room.questions.length && player.status === 'playing') {
                player.status = 'finished';
              }
              broadcastRoom(pin);
              return;
            }
            sendJson(ws, { type: 'room:state', room });
            return;
          }

          const base = cheated
            ? { pointsEarned: 0, isCorrect: false }
            : calcServerScore(question, selectedOptionIds);

          let finalPoints = base.pointsEarned;
          if (!cheated && finalPoints > 0 && usedPowerUp === 'score_boost') {
            finalPoints = Math.round(finalPoints * 1.5);
          }

          const prevStreak = player.streak ?? 0;
          const nextStreak = !cheated && base.isCorrect ? prevStreak + 1 : 0;
          const streakBonus = !cheated && base.isCorrect ? calcStreakBonus(nextStreak) : 0;
          finalPoints += streakBonus;

          player.streak = nextStreak;
          player.maxStreak = Math.max(player.maxStreak ?? 0, nextStreak);

          const bossDefeated = question.type === 'boss' && base.isCorrect && !cheated;
          let bossRandomReward: 'fifty_fifty' | 'hint' | 'score_boost' | undefined;
          if (bossDefeated) {
            player.bossesDefeated += 1;
            // Dạng 1: +1 nút cộng +100 điểm
            player.powerUps.bonus_points += 1;
            // Dạng 2: Random nhận 1 trong 3 chức năng cố định
            const pool: Array<'fifty_fifty' | 'hint' | 'score_boost'> = [
              'fifty_fifty',
              'hint',
              'score_boost',
            ];
            bossRandomReward = pool[Math.floor(Math.random() * pool.length)];
            player.powerUps[bossRandomReward] += 1;
          }

          const answerRecord: PlayerAnswerRecord = {
            questionId,
            selectedOptionIds,
            pointsEarned: finalPoints,
            maxPoints: question.points,
            timeTakenMs,
            isCorrect: base.isCorrect,
            cheated,
            usedPowerUp,
            bossDefeated,
            bossRandomReward,
            streakAfter: nextStreak,
            streakBonus,
          };

          player.answers.push(answerRecord);
          player.score += finalPoints;
          player.totalTimeMs += timeTakenMs;
          player.currentQuestionIndex = Math.min(
            room.questions.length,
            player.answers.length
          );
          player.lastActiveAt = Date.now();
          if (player.currentQuestionIndex >= room.questions.length && player.status === 'playing') {
            player.status = 'finished';
          }

          broadcastRoom(pin);
          return;
        }

        if (type === 'player:cheat_event') {
          const pin = String(data.pin || '').trim();
          const playerId = String(data.playerId || '').trim();
          const questionId = String(data.questionId || '').trim();
          const durationMs = Math.max(1000, Math.round(Number(data.durationMs) || 10000));

          const room = rooms.get(pin);
          if (!room) return;
          const player = room.players[playerId];
          if (!player || player.status === 'disqualified' || room.phase !== 'playing') return;
          if (questionId && player.answers.some((a) => a.questionId === questionId)) {
            return;
          }

          player.cheatWarnings += 1;
          player.violations = (player.violations ?? 0) + 1;
          player.streak = 0;

          if (questionId) {
            const question = room.questions.find((q) => q.id === questionId);
            if (question) {
              const penaltyMs = Math.min(question.timeLimitSec * 1000, durationMs);
              player.answers.push({
                questionId,
                selectedOptionIds: [],
                pointsEarned: 0,
                maxPoints: question.points,
                timeTakenMs: penaltyMs,
                isCorrect: false,
                cheated: true,
                streakAfter: 0,
                streakBonus: 0,
              });
              player.totalTimeMs += penaltyMs;
              player.currentQuestionIndex = Math.min(room.questions.length, player.answers.length);
              player.currentMap = Math.min(
                5,
                Math.floor(
                  player.currentQuestionIndex / Math.max(1, Math.ceil(room.questions.length / 6))
                )
              );
            }
          }

          const isDisq = player.cheatWarnings > 2;
          if (isDisq) {
            player.status = 'disqualified';
            player.disqualifyReason = `Rời màn hình quá 10 giây nhiều hơn 2 lần (lần thứ ${player.cheatWarnings}).`;
          } else if (player.currentQuestionIndex >= room.questions.length) {
            player.status = 'finished';
          }
          player.lastActiveAt = Date.now();

          room.cheatLogs = [
            {
              id: `cheat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              playerId: player.id,
              playerName: player.name,
              avatarId: player.avatarId,
              outfitId: player.outfitId,
              deviceId: player.deviceId,
              reason: isDisq ? 'TAB_SWITCH_LIMIT' : 'TAB_SWITCH_WARNING',
              message: isDisq
                ? `LOẠI KHỎI CUỘC CHƠI: Rời màn hình ${(durationMs / 1000).toFixed(1)}s (lần ${player.cheatWarnings}/2).`
                : `Cảnh báo ${player.cheatWarnings}/2: Rời màn hình ${(durationMs / 1000).toFixed(1)}s (> 10s) → 0 điểm câu này.`,
              timestamp: Date.now(),
              severity: isDisq ? 'critical' : 'warning',
            },
            ...room.cheatLogs,
          ];

          broadcastRoom(pin);
          return;
        }
      } catch {
        // Ignore malformed packets
      }
    });

    ws.on('close', () => {
      if (client.pin) {
        roomClients.get(client.pin)?.delete(client);
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`enfarm game server running on http://0.0.0.0:${port}`);
  });
}

startServer();
