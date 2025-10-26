import express from 'express';
import http from 'http'; // import full module
import { Server } from 'socket.io';
import cors from 'cors';
import bodyParser from 'body-parser';
import { db } from './db.js';

const app = express();
const server = http.createServer(app); // use http.createServer
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(bodyParser.json());

// Store online users
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected: ', socket.id);

  socket.on('register', (userId) => {
    onlineUsers.set(userId, socket.id);
  });

  socket.on('disconnect', () => {
    for (let [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) onlineUsers.delete(userId);
    }
  });
});

// Assign task API
app.post('/assign-task', async (req, res) => {
  const { title, description, assignedTo } = req.body;
  const [result] = await db.query(
    'INSERT INTO tasks (title, description, assigned_to) VALUES (?, ?, ?)',
    [title, description, assignedTo]
  );

  const task = { id: result.insertId, title, description };

  const socketId = onlineUsers.get(assignedTo);
  if (socketId) {
    io.to(socketId).emit('new-task', {
      ...task,
      message: `A new task "${title}" is assigned to you`,
    });
  }

  res.json({ success: true, task });
});

// Fetch tasks for user
app.get('/tasks/:userId', async (req, res) => {
  const { userId } = req.params;
  const [tasks] = await db.query('SELECT * FROM tasks WHERE assigned_to = ?', [userId]);
  res.json(tasks);
});

server.listen(5000, () => console.log('Server running on port 5000'));
