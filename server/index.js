require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const { pruneOldDoneItems } = require('./prune');

const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || 'sunny';

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI. Add it to .env locally, or to Render environment variables.');
  process.exit(1);
}

const taskSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    date: { type: String, required: true },
    time: { type: String, default: null },
    timeBlock: { type: String, default: null },
    recurrence: {
      type: {
        type: String,
        default: 'none',
      },
      days: { type: [Number], default: [] },
    },
    createdAt: { type: String, required: true },
  },
  { versionKey: false },
);

const completionSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true },
    date: { type: String, required: true },
    completedAt: { type: String, required: true },
  },
  { versionKey: false },
);

completionSchema.index({ taskId: 1, date: 1 }, { unique: true });

const Task = mongoose.model('Task', taskSchema);
const Completion = mongoose.model('Completion', completionSchema);

function toClientTask(doc) {
  return {
    id: doc.id,
    title: doc.title,
    description: doc.description || '',
    date: doc.date,
    time: doc.time ?? null,
    timeBlock: doc.timeBlock ?? null,
    recurrence: {
      type: doc.recurrence?.type || 'none',
      days: Array.isArray(doc.recurrence?.days) ? doc.recurrence.days : [],
    },
    createdAt: doc.createdAt,
  };
}

function toClientCompletion(doc) {
  return {
    taskId: doc.taskId,
    date: doc.date,
    completedAt: doc.completedAt,
  };
}

async function readData() {
  const [tasks, completions] = await Promise.all([Task.find().lean(), Completion.find().lean()]);
  return {
    tasks: tasks.map(toClientTask),
    completions: completions.map(toClientCompletion),
  };
}

async function writeData(data) {
  const pruned = pruneOldDoneItems({
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    completions: Array.isArray(data.completions) ? data.completions : [],
  });

  await Promise.all([Task.deleteMany({}), Completion.deleteMany({})]);

  if (pruned.tasks.length > 0) {
    await Task.insertMany(pruned.tasks);
  }
  if (pruned.completions.length > 0) {
    await Completion.insertMany(pruned.completions);
  }

  return pruned;
}

async function loadPrunedData() {
  const current = await readData();
  const pruned = pruneOldDoneItems(current);
  const removed =
    current.tasks.length +
    current.completions.length -
    (pruned.tasks.length + pruned.completions.length);

  if (removed > 0) {
    await writeData(pruned);
  }

  return { data: pruned, removed };
}

async function start() {
  await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB });
  console.log(`Connected to MongoDB database "${MONGODB_DB}"`);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({ ok: true, service: 'sunny-api' });
  });

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/data', async (_req, res) => {
    try {
      const { data } = await loadPrunedData();
      res.json(data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Could not load tasks from MongoDB.' });
    }
  });

  app.put('/data', async (req, res) => {
    try {
      const data = await writeData(req.body || {});
      res.json(data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Could not save tasks to MongoDB.' });
    }
  });

  app.post('/cleanup', async (_req, res) => {
    try {
      const result = await loadPrunedData();
      res.json(result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Could not clean up MongoDB tasks.' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sunny API running on 0.0.0.0:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start Sunny API:', error.message);
  process.exit(1);
});
