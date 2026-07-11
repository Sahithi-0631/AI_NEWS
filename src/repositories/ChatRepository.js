const db = require('./DatabaseConnection');
const mockDb = require('./MockDatabase');
const { ChatSession, ChatMessage } = require('../domain/Chat');

class ChatRepository {
  async getSessions(userId, search) {
    if (db.isOnline()) {
      try {
        let queryText = 'SELECT * FROM chat_sessions WHERE user_id = $1';
        const params = [userId];
        if (search) {
          queryText += ' AND title ILIKE $2';
          params.push(`%${search}%`);
        }
        queryText += ' ORDER BY updated_at DESC';
        const { rows } = await db.query(queryText, params);
        return rows.map(r => new ChatSession(r));
      } catch (err) {
        // Fallback
      }
    }

    let sessions = mockDb.chatSessions.filter(s => s.user_id === userId);
    if (search) {
      sessions = sessions.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));
    }
    sessions.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    return sessions.map(s => new ChatSession(s));
  }

  async createSession(userId, title) {
    const id = require('crypto').randomUUID();
    const now = new Date();
    if (db.isOnline()) {
      try {
        const { rows } = await db.query(
          'INSERT INTO chat_sessions (id, user_id, title, created_at, updated_at) VALUES ($1, $2, $3, $4, $5) RETURNING *',
          [id, userId, title, now, now]
        );
        return new ChatSession(rows[0]);
      } catch (err) {
        // Fallback
      }
    }

    const session = { id, user_id: userId, title, created_at: now, updated_at: now };
    mockDb.chatSessions.push(session);
    return new ChatSession(session);
  }

  async deleteSession(id) {
    if (db.isOnline()) {
      try {
        await db.query('DELETE FROM chat_sessions WHERE id = $1', [id]);
        return true;
      } catch (err) {
        // Fallback
      }
    }

    const index = mockDb.chatSessions.findIndex(s => s.id === id);
    if (index > -1) {
      mockDb.chatSessions.splice(index, 1);
      // Clean messages
      mockDb.chatMessages = mockDb.chatMessages.filter(m => m.session_id !== id);
      return true;
    }
    return false;
  }

  async getMessages(sessionId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query(
          'SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC',
          [sessionId]
        );
        return rows.map(r => new ChatMessage(r));
      } catch (err) {
        // Fallback
      }
    }

    const messages = mockDb.chatMessages.filter(m => m.session_id === sessionId);
    messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    return messages.map(m => new ChatMessage(m));
  }

  async insertMessage(sessionId, sender, message, sources = []) {
    const id = require('crypto').randomUUID();
    const now = new Date();
    if (db.isOnline()) {
      try {
        const { rows } = await db.query(
          'INSERT INTO chat_messages (id, session_id, sender, message, sources, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
          [id, sessionId, sender, message, JSON.stringify(sources), now]
        );
        // Update session update time
        await db.query('UPDATE chat_sessions SET updated_at = $1 WHERE id = $2', [now, sessionId]);
        return new ChatMessage(rows[0]);
      } catch (err) {
        // Fallback
      }
    }

    const msg = { id, session_id: sessionId, sender, message, sources, created_at: now };
    mockDb.chatMessages.push(msg);

    // Update in-memory session update time
    const session = mockDb.chatSessions.find(s => s.id === sessionId);
    if (session) {
      session.updated_at = now;
    }

    return new ChatMessage(msg);
  }
}

module.exports = new ChatRepository();
