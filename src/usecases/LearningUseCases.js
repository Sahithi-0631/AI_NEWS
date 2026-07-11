const learningRepo = require('../repositories/LearningRepository');
const db = require('../repositories/DatabaseConnection');
const mockDb = require('../repositories/MockDatabase');

class LearningUseCases {
  async getModulesList(userId) {
    const list = await learningRepo.getModules(userId);
    
    // Map bookmarks state
    let bookmarkedIds = new Set();
    if (userId) {
      if (db.isOnline()) {
        try {
          const { rows } = await db.query('SELECT module_id FROM bookmarks WHERE user_id = $1 AND module_id IS NOT NULL', [userId]);
          bookmarkedIds = new Set(rows.map(r => r.module_id));
        } catch (err) {}
      } else {
        bookmarkedIds = new Set(
          mockDb.bookmarks.filter(b => b.user_id === userId && b.module_id !== undefined).map(b => b.module_id)
        );
      }
    }

    return list.map(mod => ({
      ...mod,
      is_bookmarked: bookmarkedIds.has(mod.id)
    }));
  }

  async getModuleDetails(id, userId) {
    const details = await learningRepo.getModuleById(id, userId);
    if (!details) return null;

    let is_bookmarked = false;
    if (userId) {
      if (db.isOnline()) {
        try {
          const { rows } = await db.query('SELECT 1 FROM bookmarks WHERE user_id = $1 AND module_id = $2', [userId, id]);
          is_bookmarked = rows.length > 0;
        } catch (err) {}
      } else {
        is_bookmarked = mockDb.bookmarks.some(b => b.user_id === userId && b.module_id === id);
      }
    }

    return {
      ...details,
      is_bookmarked
    };
  }

  async submitQuiz(userId, moduleId, { answers }) {
    const lesson = await learningRepo.getModuleById(moduleId, userId);
    if (!lesson) throw new Error('Module not found');

    const questions = lesson.content.quiz;
    let correctCount = 0;

    questions.forEach((q, idx) => {
      if (answers[idx] === q.answer) {
        correctCount++;
      }
    });

    const score = (correctCount / questions.length) * 100;
    const status = score >= 50 ? 'completed' : 'started'; // Pass boundary is 50%

    const progress = await learningRepo.saveProgress(userId, moduleId, status, score);
    return {
      score,
      status,
      correct_count: correctCount,
      total_questions: questions.length,
      progress
    };
  }

  async toggleModuleBookmark(userId, moduleId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT id FROM bookmarks WHERE user_id = $1 AND module_id = $2', [userId, moduleId]);
        if (rows.length > 0) {
          await db.query('DELETE FROM bookmarks WHERE user_id = $1 AND module_id = $2', [userId, moduleId]);
          return { bookmarked: false };
        } else {
          await db.query('INSERT INTO bookmarks (id, user_id, module_id) VALUES ($1, $2, $3)', [require('crypto').randomUUID(), userId, moduleId]);
          return { bookmarked: true };
        }
      } catch (err) {}
    }

    const idx = mockDb.bookmarks.findIndex(b => b.user_id === userId && b.module_id === moduleId);
    if (idx > -1) {
      mockDb.bookmarks.splice(idx, 1);
      return { bookmarked: false };
    } else {
      mockDb.bookmarks.push({ id: require('crypto').randomUUID(), user_id: userId, module_id: moduleId, created_at: new Date() });
      return { bookmarked: true };
    }
  }
}

module.exports = new LearningUseCases();
