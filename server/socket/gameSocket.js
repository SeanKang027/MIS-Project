const db = require('../config/db');

// In-memory room state
const rooms = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function broadcastQuestion(io, room) {
  room.currentAnswers = new Map();
  room.questionStartTime = Date.now();
  room.status = 'question';

  const q = room.questions[room.currentQuestion];
  io.to(room.code).emit('question-start', {
    index: room.currentQuestion,
    total: room.questions.length,
    question: q.question,
    options: q.options,
    timeLimit: 120,
    monsterHp: room.monsterHp,
    maxHp: room.maxHp,
  });

  room.timer = setTimeout(() => endQuestion(io, room), 120000);
}

function endQuestion(io, room) {
  if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  if (room.status !== 'question') return;
  room.status = 'result';

  const q = room.questions[room.currentQuestion];
  const playerCount = room.players.size;
  const answerCounts = [0, 0, 0, 0];
  const timeLimit = 120;

  room.currentAnswers.forEach(({ answerIndex }) => {
    if (answerIndex >= 0 && answerIndex <= 3) answerCounts[answerIndex]++;
  });

  const correctCount = answerCounts[q.answer_index];
  const correctRate = playerCount > 0 ? correctCount / playerCount : 0;

  // 時間加權傷害：答對越早貢獻越高
  let rawDamage = 0;
  if (playerCount > 0) {
    room.currentAnswers.forEach(({ answerIndex, submitTime }) => {
      if (answerIndex === q.answer_index) {
        const responseTime = Math.min((submitTime - room.questionStartTime) / 1000, timeLimit);
        const timeRatio = 1 - responseTime / timeLimit;
        rawDamage += (100 / playerCount) * (0.5 + timeRatio * 1.5);
      }
    });
  }
  const damage = Math.round(rawDamage);

  room.monsterHp = Math.max(0, room.monsterHp - damage);
  room.totalDamage += damage;

  // 依時間加權計算個人傷害貢獻，累計到 score
  if (playerCount > 0) {
    room.currentAnswers.forEach(({ answerIndex, submitTime }, socketId) => {
      if (answerIndex === q.answer_index) {
        const player = room.players.get(socketId);
        if (player) {
          const responseTime = Math.min((submitTime - room.questionStartTime) / 1000, timeLimit);
          const timeRatio = 1 - responseTime / timeLimit;
          const contrib = Math.round((100 / playerCount) * (0.5 + timeRatio * 1.5));
          player.score += contrib;
        }
      }
    });
  }

  const leaderboard = [...room.players.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  console.log('[endQuestion] players:', [...room.players.values()], 'leaderboard:', leaderboard);

  io.to(room.code).emit('question-result', {
    correctIndex: q.answer_index,
    explanation: q.explanation,
    answerCounts,
    playerCount,
    correctRate,
    damage,
    monsterHp: room.monsterHp,
    maxHp: room.maxHp,
    questionIndex: room.currentQuestion,
    isLast: room.currentQuestion + 1 >= room.questions.length,
    leaderboard,
  });
}

module.exports = (io) => {
  io.on('connection', (socket) => {

    // ── Teacher: create room ──────────────────────────────────────────
    socket.on('create-room', async ({ setId }, cb) => {
      try {
        const { rows } = await db.query(
          'SELECT detail FROM question WHERE set_id = $1', [setId]
        );
        if (!rows.length) return cb({ error: '題組不存在' });

        const { dungeon_name, questions } = rows[0].detail;
        const code = generateCode();
        const maxHp = questions.length * 70;

        rooms.set(code, {
          code,
          teacherId: socket.id,
          dungeonName: dungeon_name,
          questions,
          players: new Map(),        // socketId → { nickname }
          status: 'waiting',
          currentQuestion: 0,
          currentAnswers: new Map(), // socketId → answerIndex
          monsterHp: maxHp,
          maxHp,
          totalDamage: 0,
          timer: null,
        });

        socket.join(code);
        socket.data.roomCode = code;
        socket.data.role = 'teacher';
        cb({ code, dungeonName: dungeon_name, questionCount: questions.length, maxHp });
      } catch (err) {
        cb({ error: err.message });
      }
    });

    // ── Student: join room ────────────────────────────────────────────
    socket.on('join-room', ({ code, nickname }, cb) => {
      const room = rooms.get(code);
      if (!room) return cb({ error: '房間不存在' });
      if (room.status !== 'waiting') return cb({ error: '遊戲已開始，無法加入' });

      room.players.set(socket.id, { nickname, score: 0 });
      socket.join(code);
      socket.data.roomCode = code;
      socket.data.role = 'student';

      io.to(code).emit('room-update', {
        players: [...room.players.values()],
      });
      cb({ ok: true, dungeonName: room.dungeonName, maxHp: room.maxHp });
    });

    // ── Teacher: start game ───────────────────────────────────────────
    socket.on('start-game', ({ code }) => {
      const room = rooms.get(code);
      if (!room || room.teacherId !== socket.id) return;
      if (room.players.size === 0) return;
      broadcastQuestion(io, room);
    });

    // ── Student: submit answer ────────────────────────────────────────
    socket.on('submit-answer', ({ code, answerIndex }) => {
      const room = rooms.get(code);
      if (!room || room.status !== 'question') return;
      if (!room.players.has(socket.id)) return;
      if (room.currentAnswers.has(socket.id)) return;

      room.currentAnswers.set(socket.id, { answerIndex, submitTime: Date.now() });

      // Early end if everyone answered
      if (room.currentAnswers.size >= room.players.size) {
        endQuestion(io, room);
      }
    });

    // ── Teacher: next question ────────────────────────────────────────
    socket.on('next-question', ({ code }) => {
      const room = rooms.get(code);
      if (!room || room.teacherId !== socket.id) return;
      if (room.status !== 'result') return;

      room.currentQuestion++;
      if (room.currentQuestion >= room.questions.length) {
        room.status = 'ended';
        const win = room.totalDamage >= room.maxHp;
        const leaderboard = [...room.players.values()]
          .sort((a, b) => b.score - a.score);
        io.to(code).emit('game-over', { win, totalDamage: room.totalDamage, maxHp: room.maxHp, leaderboard });
      } else {
        broadcastQuestion(io, room);
      }
    });

    // ── Cleanup on disconnect ─────────────────────────────────────────
    socket.on('disconnect', () => {
      const code = socket.data.roomCode;
      if (!code) return;
      const room = rooms.get(code);
      if (!room) return;

      if (socket.data.role === 'student') {
        room.players.delete(socket.id);
        io.to(code).emit('room-update', { players: [...room.players.values()] });
      }
    });
  });
};
