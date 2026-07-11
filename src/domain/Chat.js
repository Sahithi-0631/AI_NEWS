class ChatSession {
  constructor({ id, user_id, title, created_at, updated_at }) {
    this.id = id;
    this.user_id = user_id;
    this.title = title;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}

class ChatMessage {
  constructor({ id, session_id, sender, message, sources, created_at }) {
    this.id = id;
    this.session_id = session_id;
    this.sender = sender; // 'user' or 'ai'
    this.message = message;
    this.sources = sources || []; // Array of sources: { source_id, type }
    this.created_at = created_at;
  }
}

module.exports = { ChatSession, ChatMessage };
