-- =========================================================================
-- AI Financial Intelligence Platform - Database Schema & Mock Data
-- Target Database: PostgreSQL 14+
-- =========================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enable pg_trgm for full-text and string search optimizations
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Drop tables if they exist to allow clean runs (ordered by dependencies)
DROP TABLE IF EXISTS user_learning_progress CASCADE;
DROP TABLE IF EXISTS learning_modules CASCADE;
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS chat_sessions CASCADE;
DROP TABLE IF EXISTS bookmarks CASCADE;
DROP TABLE IF EXISTS ai_summaries CASCADE;
DROP TABLE IF EXISTS uploaded_reports CASCADE;
DROP TABLE IF EXISTS watchlist_companies CASCADE;
DROP TABLE IF EXISTS watchlists CASCADE;
DROP TABLE IF EXISTS article_companies CASCADE;
DROP TABLE IF EXISTS articles CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS user_preferences CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =========================================================================
-- 1. CORE USER DOMAIN
-- =========================================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'premium', 'admin')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE users IS 'Master registry of user profiles and platform access credentials.';

CREATE TABLE user_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'dark' CHECK (theme IN ('light', 'dark', 'system')),
    notifications_enabled BOOLEAN DEFAULT TRUE,
    weekly_report_enabled BOOLEAN DEFAULT TRUE,
    risk_tolerance VARCHAR(50) DEFAULT 'moderate' CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive')),
    investment_goals TEXT[] DEFAULT '{}',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE user_preferences IS 'Stores UI settings and investment preference details (1:1 with users).';

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('system', 'alert', 'summary', 'learning')),
    is_read BOOLEAN DEFAULT FALSE,
    link_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE notifications IS 'Keeps track of alerts, system events, and summaries delivered to the user.';

-- =========================================================================
-- 2. CORPORATE ENTITY & TEXT CONTENT DOMAIN
-- =========================================================================

CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticker VARCHAR(12) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    sector VARCHAR(100),
    industry VARCHAR(100),
    description TEXT,
    logo_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE companies IS 'Database of corporate stocks tracked by the system.';

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE categories IS 'Categories to group news, analysis, and research material.';

CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    source_url VARCHAR(255),
    author VARCHAR(150),
    published_at TIMESTAMP WITH TIME ZONE NOT NULL,
    sentiment_score NUMERIC(3,2) CHECK (sentiment_score BETWEEN -1.00 AND 1.00),
    sentiment_label VARCHAR(20) CHECK (sentiment_label IN ('positive', 'neutral', 'negative')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE articles IS 'News articles scraped or pulled from external feeds.';

-- Many-to-Many mapping for articles mentioning specific ticker symbols
CREATE TABLE article_companies (
    article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, company_id)
);

-- =========================================================================
-- 3. WATCHLIST & USER PERSONALIZATION DOMAIN
-- =========================================================================

CREATE TABLE watchlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, name)
);

COMMENT ON TABLE watchlists IS 'User watchlists grouping set groups of assets together.';

-- Many-to-Many map of companies contained within watchlists
CREATE TABLE watchlist_companies (
    watchlist_id UUID REFERENCES watchlists(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (watchlist_id, company_id)
);

-- =========================================================================
-- 4. DOCUMENTS & AI ANALYSIS DOMAIN
-- =========================================================================

CREATE TABLE uploaded_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(255) NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    mime_type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    extracted_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE uploaded_reports IS 'Metadata about PDFs or document reports uploaded by users.';

-- Unified AI summary referencing either an article or an uploaded PDF report
CREATE TABLE ai_summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    article_id UUID UNIQUE REFERENCES articles(id) ON DELETE CASCADE,
    report_id UUID UNIQUE REFERENCES uploaded_reports(id) ON DELETE CASCADE,
    summary_text TEXT NOT NULL,
    key_takeaways TEXT[] DEFAULT '{}',
    risk_analysis TEXT,
    model_used VARCHAR(100) NOT NULL,
    tokens_used INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_summary_target CHECK (
        (article_id IS NOT NULL AND report_id IS NULL) OR 
        (article_id IS NULL AND report_id IS NOT NULL)
    )
);

COMMENT ON TABLE ai_summaries IS 'Extractive summaries, sentiment insights, and risk scores generated by AI.';

CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
    report_id UUID REFERENCES uploaded_reports(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_bookmark_target CHECK (
        (article_id IS NOT NULL AND report_id IS NULL) OR 
        (article_id IS NULL AND report_id IS NOT NULL)
    ),
    UNIQUE (user_id, article_id),
    UNIQUE (user_id, report_id)
);

COMMENT ON TABLE bookmarks IS 'Relational links for user bookmarks matching articles or reports.';

-- =========================================================================
-- 5. AI CHAT HISTORY DOMAIN
-- =========================================================================

CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) DEFAULT 'New Conversation',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    sender VARCHAR(10) NOT NULL CHECK (sender IN ('user', 'ai')),
    message TEXT NOT NULL,
    sources JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- 6. FINANCIAL LITERACY DOMAIN
-- =========================================================================

CREATE TABLE learning_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    difficulty VARCHAR(50) NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    content JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_learning_progress (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    module_id UUID REFERENCES learning_modules(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'started' CHECK (status IN ('started', 'completed')),
    quiz_score NUMERIC(5,2),
    completed_at TIMESTAMP WITH TIME ZONE,
    PRIMARY KEY (user_id, module_id)
);

-- =========================================================================
-- PERFORMANCE OPTIMIZATION INDEXES
-- =========================================================================

-- Foreign keys index structures
CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_articles_category_id ON articles(category_id);
CREATE INDEX idx_watchlists_user_id ON watchlists(user_id);
CREATE INDEX idx_uploaded_reports_user_id ON uploaded_reports(user_id);
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);

-- Target performance partial indexes
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE is_read = FALSE;

-- Lookup optimization indexes
CREATE UNIQUE INDEX idx_companies_ticker ON companies(ticker);
CREATE INDEX idx_articles_published_at ON articles(published_at DESC);

-- JSONB document internal lookup indices
CREATE INDEX idx_chat_messages_sources ON chat_messages USING gin(sources);
CREATE INDEX idx_learning_modules_content ON learning_modules USING gin(content);

-- Trigram index for robust text search inside content
CREATE INDEX idx_articles_content_trgm ON articles USING gin (content gin_trgm_ops);

-- =========================================================================
-- SAMPLE DATA INSERT STATEMENTS
-- =========================================================================

-- 1. Users
INSERT INTO users (id, email, password_hash, first_name, last_name, role) VALUES
('b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', 'investor.pro@example.com', '$2b$12$LhO2n7V0nswH95aFexx3.ed0cSwK6Q3Jms5rL7d2nZ4L1v9U7h16O', 'Sarah', 'Connor', 'premium'),
('a37e8d72-fcfa-45b7-8dbf-c0c53ad8d7a2', 'retail.user@example.com', '$2b$12$KkQ2n7V0nswH95aFexx3.ed0cSwK6Q3Jms5rL7d2nZ4L1v9U7h17P', 'John', 'Doe', 'user');

-- 2. User Preferences
INSERT INTO user_preferences (user_id, theme, notifications_enabled, risk_tolerance, investment_goals) VALUES
('b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', 'dark', TRUE, 'aggressive', ARRAY['Retirement', 'High Growth', 'AI Startups']),
('a37e8d72-fcfa-45b7-8dbf-c0c53ad8d7a2', 'light', FALSE, 'moderate', ARRAY['Dividend Yield', 'Wealth Preservation']);

-- 3. Categories
INSERT INTO categories (id, name, slug, description) VALUES
('c1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a23', 'Earnings Release', 'earnings-releases', 'Updates on corporate quarterly earnings reports.'),
('c2a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a24', 'Macroeconomics', 'macroeconomics', 'Global monetary policy updates, inflation reports, and interest rates.');

-- 4. Companies
INSERT INTO companies (id, ticker, name, sector, industry, description) VALUES
('e1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b01', 'NVDA', 'NVIDIA Corporation', 'Technology', 'Semiconductors', 'NVIDIA Corporation designs graphics processing units (GPUs).'),
('e2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b02', 'AAPL', 'Apple Inc.', 'Technology', 'Consumer Electronics', 'Apple Inc. designs, manufactures, and markets smartphones, tablets, and personal computers.');

-- 5. Articles
INSERT INTO articles (id, category_id, title, content, source_url, author, published_at, sentiment_score, sentiment_label) VALUES
('f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', 'c1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a23', 'NVIDIA Blowout Quarter Beats Estimates', 'NVIDIA reported record revenues driven entirely by hyper-scaler GPU purchases...', 'https://finance.yahoo.com/news/nvda-q2-earnings', 'Alex Miller', '2026-07-04 16:00:00+00', 0.85, 'positive'),
('f2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b12', 'c2a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a24', 'Inflation Drops to 2.1% In June Match', 'The Fed signals potential interest rate cuts following the publication of positive consumer price index metrics...', 'https://bloomberg.com/inflation-news', 'Jane Smith', '2026-07-05 09:30:00+00', 0.45, 'positive');

-- 6. Map Articles to Companies (Article Mentions)
INSERT INTO article_companies (article_id, company_id) VALUES
('f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', 'e1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b01');

-- 7. User Watchlist
INSERT INTO watchlists (id, user_id, name, description) VALUES
('d1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', 'High-Growth Tech', 'Stocks aligned with aggressive AI exposure strategy.');

-- 8. Map Watchlist to Companies
INSERT INTO watchlist_companies (watchlist_id, company_id) VALUES
('d1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', 'e1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b01'),
('d1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', 'e2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b02');

-- 9. Insert AI Summary
INSERT INTO ai_summaries (id, article_id, report_id, summary_text, key_takeaways, risk_analysis, model_used, tokens_used) VALUES
('a1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b41', 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', NULL, 'NVIDIA outperformed fiscal projections, showing massive data center division revenues.', ARRAY['Revenue surged 206% YoY', 'AI GPU orders remain backlogged through 2027', 'Gross margins expanded to 74%'], 'Supply chain constraints represent the main downside risk for future growth cycles.', 'gemini-1.5-pro', 1240);

-- 10. Insert Uploaded Report
INSERT INTO uploaded_reports (id, user_id, file_name, file_url, file_size_bytes, mime_type, status, extracted_text) VALUES
('b1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b51', 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', 'q2_portfolio_audit.pdf', 'https://s3.amazonaws.com/uploads/q2_portfolio_audit.pdf', 2451090, 'application/pdf', 'completed', 'Total Asset Base: $1,240,000. Underweight allocation in defensive consumer goods...');

-- 11. Bookmarks
INSERT INTO bookmarks (id, user_id, article_id, report_id) VALUES
('b37e8d72-fcfa-45b7-8dbf-c0c53ad8d7c1', 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', NULL);

-- 12. Chat History
INSERT INTO chat_sessions (id, user_id, title) VALUES
('51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61', 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', 'NVIDIA Outlook Query');

INSERT INTO chat_messages (session_id, sender, message, sources) VALUES
('51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61', 'user', 'What is the risk consensus on NVIDIA based on their latest reporting?', '[]'),
('51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61', 'ai', 'According to analysts, the principal concern is hardware supply chain scaling...', '[{"source_id": "f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11", "type": "article"}]');

-- 13. Learning Modules
INSERT INTO learning_modules (id, title, description, category, difficulty, content) VALUES
('71d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b71', 'Understanding the Sharpe Ratio', 'Learn how to calculate and use the Sharpe Ratio to evaluate risk-adjusted return performance.', 'fundamentals', 'intermediate', '{"steps": ["Step 1: Understand Risk-Free Rate", "Step-2: Calculate Standard Deviation"], "quiz": [{"question": "What does a Sharpe Ratio of 2.0 generally imply?", "options": ["Poor performance", "Very good risk-adjusted returns", "High leverage"], "answer": 1}]}');

-- 14. User Learning Progress
INSERT INTO user_learning_progress (user_id, module_id, status, quiz_score) VALUES
('b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', '71d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b71', 'completed', 100.00);
