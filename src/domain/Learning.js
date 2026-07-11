class LearningModule {
  constructor({ id, title, description, category, difficulty, content }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.category = category;
    this.difficulty = difficulty; // 'beginner', 'intermediate', 'advanced'
    this.content = content || { explanation: '', examples: [], quiz: [] };
  }
}

class UserProgress {
  constructor({ user_id, module_id, status, quiz_score, completed_at }) {
    this.user_id = user_id;
    this.module_id = module_id;
    this.status = status || 'started'; // 'started', 'completed'
    this.quiz_score = parseFloat(quiz_score || 0.0);
    this.completed_at = completed_at;
  }
}

module.exports = { LearningModule, UserProgress };
