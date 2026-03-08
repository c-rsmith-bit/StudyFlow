import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("studyflow.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS question_sets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    set_id TEXT NOT NULL,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    resources TEXT,
    topic TEXT,
    FOREIGN KEY (set_id) REFERENCES question_sets(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.post("/api/sets", (req, res) => {
    const { name, questions } = req.body;
    const setId = Math.random().toString(36).substring(2, 15);

    try {
      const insertSet = db.prepare("INSERT INTO question_sets (id, name) VALUES (?, ?)");
      const insertQuestion = db.prepare(`
        INSERT INTO questions (set_id, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, resources, topic)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const transaction = db.transaction((setId, name, questions) => {
        insertSet.run(setId, name);
        for (const q of questions) {
          insertQuestion.run(
            setId,
            q.question,
            q.a,
            q.b,
            q.c,
            q.d,
            q.correctAnswer,
            q.explanation,
            q.resources,
            q.topic
          );
        }
      });

      transaction(setId, name, questions);
      res.json({ id: setId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to save question set" });
    }
  });

  app.get("/api/sets/:id", (req, res) => {
    try {
      const set = db.prepare("SELECT * FROM question_sets WHERE id = ?").get(req.params.id);
      if (!set) return res.status(404).json({ error: "Set not found" });

      const questions = db.prepare("SELECT * FROM questions WHERE set_id = ?").all(req.params.id);
      res.json({ ...set, questions });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch set" });
    }
  });

  app.get("/api/sets", (req, res) => {
    try {
      const sets = db.prepare("SELECT * FROM question_sets ORDER BY created_at DESC").all();
      res.json(sets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sets" });
    }
  });

  app.delete("/api/sets/:id", (req, res) => {
    try {
      const deleteQuestions = db.prepare("DELETE FROM questions WHERE set_id = ?");
      const deleteSet = db.prepare("DELETE FROM question_sets WHERE id = ?");

      const transaction = db.transaction((id) => {
        deleteQuestions.run(id);
        deleteSet.run(id);
      });

      transaction(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to delete set" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
