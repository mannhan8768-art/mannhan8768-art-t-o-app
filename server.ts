import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { parseFileText } from './server/fileParser.js';
import { generateQuizQuestionsFromText } from './server/ai.js';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Setup multer file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
});

// --- API ROUTES --- //

// Learning Areas
app.get('/api/areas', (req, res) => {
  res.json(db.getLearningAreas());
});

app.post('/api/areas', (req, res) => {
  const area = db.saveLearningArea(req.body);
  res.json(area);
});

app.delete('/api/areas/:id', (req, res) => {
  db.deleteLearningArea(req.params.id);
  res.json({ success: true });
});

// Subjects
app.get('/api/subjects', (req, res) => {
  res.json(db.getSubjects());
});

app.get('/api/subjects/:id', (req, res) => {
  const subject = db.getSubject(req.params.id);
  if (!subject) return res.status(404).json({ error: 'Subject not found' });
  const lessons = db.getLessons(req.params.id);
  res.json({ subject, lessons });
});

app.post('/api/subjects', (req, res) => {
  if (!req.body.name || !req.body.start_date) {
    return res.status(400).json({ error: 'Subject name and Start Date are required.' });
  }
  const subject = db.saveSubject(req.body);
  res.json(subject);
});

app.delete('/api/subjects/:id', (req, res) => {
  db.deleteSubject(req.params.id);
  res.json({ success: true });
});

// Lessons
app.get('/api/lessons', (req, res) => {
  const subjectId = req.query.subject_id as string | undefined;
  res.json(db.getLessons(subjectId));
});

app.get('/api/lessons/:id', (req, res) => {
  const lesson = db.getLesson(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  const resources = db.getResources(req.params.id);
  const questions = db.getQuestions(req.params.id);
  const attempts = db.getAttempts(req.params.id);
  res.json({ lesson, resources, questions, attempts });
});

app.post('/api/lessons', (req, res) => {
  if (!req.body.id && (!req.body.title || !req.body.type || !req.body.difficulty || req.body.estimated_minutes == null)) {
    return res.status(400).json({ error: 'Title, Type, Difficulty, and Estimated Minutes are required.' });
  }
  const lesson = db.saveLesson(req.body);
  res.json(lesson);
});

app.delete('/api/lessons/:id', (req, res) => {
  db.deleteLesson(req.params.id);
  res.json({ success: true });
});

// Resources & File Upload with Parser
app.get('/api/resources', (req, res) => {
  const lessonId = req.query.lesson_id as string | undefined;
  res.json(db.getResources(lessonId));
});

app.post('/api/resources/upload', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    const { lesson_id, title, notes } = req.body;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const ext = file.originalname.split('.').pop()?.toLowerCase() || 'txt';
    let fileType: 'pdf' | 'docx' | 'txt' | 'md' = 'txt';
    if (ext === 'pdf') fileType = 'pdf';
    else if (ext === 'docx' || ext === 'doc') fileType = 'docx';
    else if (ext === 'md') fileType = 'md';

    // Save file buffer to local resources directory
    const fileNameOnDisk = `${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_')}`;
    const targetPath = path.join(db.getResourcesDir(), fileNameOnDisk);
    fs.writeFileSync(targetPath, file.buffer);

    // Extract text from file
    const parsedText = await parseFileText(file.buffer, file.originalname, file.mimetype);

    const resource = db.saveResource({
      lesson_id: lesson_id || '',
      title: title || file.originalname,
      file_type: fileType,
      stored_path: `resources/${fileNameOnDisk}`,
      parsed_text_cache: parsedText,
      notes: notes || '',
    });

    res.json(resource);
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'File upload failed.' });
  }
});

app.post('/api/resources', (req, res) => {
  const resource = db.saveResource(req.body);
  res.json(resource);
});

app.delete('/api/resources/:id', (req, res) => {
  db.deleteResource(req.params.id);
  res.json({ success: true });
});

// Questions
app.get('/api/questions', (req, res) => {
  const lessonId = req.query.lesson_id as string | undefined;
  res.json(db.getQuestions(lessonId));
});

app.post('/api/questions', (req, res) => {
  const question = db.saveQuestion(req.body);
  res.json(question);
});

app.delete('/api/questions/:id', (req, res) => {
  db.deleteQuestion(req.params.id);
  res.json({ success: true });
});

// AI Draft Questions from Parsed Content
app.post('/api/ai/draft-questions', async (req, res) => {
  try {
    const { source_text, question_count } = req.body;
    if (!source_text || source_text.trim().length === 0) {
      return res.status(400).json({ error: 'Source text content is required to draft questions.' });
    }

    const settings = db.getSettings();
    const customKey = settings.custom_api_key;

    const draftQuestions = await generateQuizQuestionsFromText(
      source_text,
      question_count || 5,
      customKey
    );

    res.json({ questions: draftQuestions });
  } catch (err) {
    console.error('AI Draft Error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'AI Question Generation failed.' });
  }
});

// Quiz Attempts & Auto Grading
app.get('/api/quiz/attempts', (req, res) => {
  const lessonId = req.query.lesson_id as string | undefined;
  res.json(db.getAttempts(lessonId));
});

app.get('/api/quiz/attempts/:id/answers', (req, res) => {
  res.json(db.getAttemptAnswers(req.params.id));
});

app.post('/api/quiz/submit', (req, res) => {
  const { lesson_id, answers, started_at, notes } = req.body;
  if (!lesson_id || !answers) {
    return res.status(400).json({ error: 'Lesson ID and user answers are required.' });
  }
  const result = db.recordQuizAttempt(lesson_id, answers, started_at || new Date().toISOString(), notes);
  res.json(result);
});

app.delete('/api/quiz/attempts/:id', (req, res) => {
  db.deleteAttempt(req.params.id);
  res.json({ success: true });
});

// Settings & Backup
app.get('/api/settings', (req, res) => {
  res.json(db.getSettings());
});

app.post('/api/settings', (req, res) => {
  const settings = db.saveSettings(req.body);
  res.json(settings);
});

app.get('/api/data/export', (req, res) => {
  const data = db.exportAllData();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="PersonalLMS_Backup.json"');
  res.send(JSON.stringify(data, null, 2));
});

app.get('/api/data/export-zip', async (req, res) => {
  try {
    const zip = new JSZip();

    // 1. Export database JSON
    const data = db.exportAllData();
    const jsonStr = JSON.stringify(data, null, 2);
    zip.file('PersonalLMS.json', jsonStr);

    // 2. Add raw data files if exists on disk
    const dbFilePath = path.join(db.getStorageDir(), 'PersonalLMS.json');
    if (fs.existsSync(dbFilePath)) {
      const dbBuf = fs.readFileSync(dbFilePath);
      zip.file('data/PersonalLMS.json', dbBuf);
      zip.file('data/PersonalLMS.db', dbBuf); // Alias as PersonalLMS.db for SQLite compatibility
    }

    // 3. Add resources directory contents
    const resourcesDir = db.getResourcesDir();
    if (fs.existsSync(resourcesDir)) {
      const files = fs.readdirSync(resourcesDir);
      for (const file of files) {
        const filePath = path.join(resourcesDir, file);
        if (fs.statSync(filePath).isFile()) {
          const fileBuf = fs.readFileSync(filePath);
          zip.file(`resources/${file}`, fileBuf);
        }
      }
    }

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
    const filename = `PersonalLMS_Backup_${new Date().toISOString().split('T')[0]}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(zipBuffer);
  } catch (err) {
    console.error('ZIP Export Error:', err);
    res.status(500).json({ error: 'Failed to generate ZIP export archive.' });
  }
});

app.post('/api/data/import', (req, res) => {
  try {
    db.importAllData(req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Invalid backup format' });
  }
});

// Serve frontend / Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Personal LMS Desktop] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
