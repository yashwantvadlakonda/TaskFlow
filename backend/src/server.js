import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import 'dotenv/config';
import { pool } from './db.js';
import { auth, errorHandler } from './middleware.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
const subtaskSchema = z.object({ id: z.string().min(1).max(40), title: z.string().trim().min(1).max(160), done: z.boolean().default(false) });
const taskSchema = z.object({ title: z.string().trim().min(1).max(160), description: z.string().max(5000).default(''), priority: z.enum(['Low','Medium','High']).default('Medium'), status: z.enum(['Pending','In Progress','Completed']).default('Pending'), dueDate: z.string().nullable().optional().transform(v => v || null), tags: z.array(z.string().trim().min(1).max(30)).max(6).default([]), subtasks: z.array(subtaskSchema).max(30).default([]) });
const credentials = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email().transform(v => v.toLowerCase()), password: z.string().min(8).max(100) });
const loginSchema = z.object({ email: z.string().email().transform(v => v.toLowerCase()), password: z.string().min(1) });
const tokenFor = user => jwt.sign({ id: user.id, name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = user => ({ id: user.id, name: user.name, email: user.email });

app.get('/api/health', async (req, res, next) => { try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); } catch (e) { next(e); } });
app.post('/api/auth/register', async (req, res, next) => { try { const input = credentials.parse(req.body); const hash = await bcrypt.hash(input.password, 12); const { rows } = await pool.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email', [input.name,input.email,hash]); const user = rows[0]; res.status(201).json({ token: tokenFor(user), user: publicUser(user) }); } catch (e) { if (e.code === '23505') return res.status(409).json({ error: 'Email is already registered' }); next(e); } });
app.post('/api/auth/login', async (req, res, next) => { try { const input = loginSchema.parse(req.body); const { rows } = await pool.query('SELECT id,name,email,password_hash FROM users WHERE email=$1', [input.email]); const user = rows[0]; if (!user || !(await bcrypt.compare(input.password, user.password_hash))) return res.status(401).json({ error: 'Invalid email or password' }); res.json({ token: tokenFor(user), user: publicUser(user) }); } catch (e) { next(e); } });
app.get('/api/auth/me', auth, async (req, res, next) => { try { const { rows } = await pool.query('SELECT id,name,email FROM users WHERE id=$1', [req.user.id]); if (!rows[0]) return res.status(404).json({ error:'User not found' }); res.json({ user: rows[0] }); } catch (e) { next(e); } });
app.patch('/api/auth/me', auth, async (req, res, next) => { try { const name = z.string().trim().min(2).max(100).parse(req.body.name); const { rows } = await pool.query('UPDATE users SET name=$1 WHERE id=$2 RETURNING id,name,email', [name, req.user.id]); res.json({ user: rows[0] }); } catch (e) { next(e); } });

const selectTask = `SELECT id,title,description,priority,status,due_date AS "dueDate",tags,subtasks,created_at AS "createdAt",updated_at AS "updatedAt" FROM tasks WHERE user_id=$1`;
app.get('/api/tasks', auth, async (req, res, next) => { try { const q = String(req.query.search || '').trim(); const status = req.query.status; const priority = req.query.priority; const sort = req.query.sort === 'priority' ? 'CASE priority WHEN \'High\' THEN 1 WHEN \'Medium\' THEN 2 ELSE 3 END' : 'due_date NULLS LAST'; const vals=[req.user.id]; const conditions=['user_id=$1']; if(q){ vals.push(`%${q}%`); conditions.push(`(title ILIKE $${vals.length} OR description ILIKE $${vals.length})`); } if(['Pending','In Progress','Completed'].includes(status)){ vals.push(status); conditions.push(`status=$${vals.length}`); } if(['Low','Medium','High'].includes(priority)){ vals.push(priority); conditions.push(`priority=$${vals.length}`); } const { rows }=await pool.query(`${selectTask} AND ${conditions.slice(1).join(' AND ') || 'TRUE'} ORDER BY ${sort}, created_at DESC`, vals); res.json({ tasks: rows }); } catch(e){next(e);} });
app.get('/api/tasks/stats', auth, async (req,res,next)=>{try{const {rows} = await pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status='Pending')::int AS pending, COUNT(*) FILTER (WHERE status='Completed')::int AS completed, COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status <> 'Completed')::int AS overdue FROM tasks WHERE user_id=$1`,[req.user.id]); res.json(rows[0]);}catch(e){next(e);}});
app.post('/api/tasks', auth, async(req,res,next)=>{try{const i=taskSchema.parse(req.body); const {rows}=await pool.query('INSERT INTO tasks(user_id,title,description,priority,status,due_date,tags,subtasks) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,title,description,priority,status,due_date AS "dueDate",tags,subtasks,created_at AS "createdAt",updated_at AS "updatedAt"',[req.user.id,i.title,i.description,i.priority,i.status,i.dueDate,i.tags,JSON.stringify(i.subtasks)]);res.status(201).json({task:rows[0]});}catch(e){next(e);}});
app.put('/api/tasks/:id', auth, async(req,res,next)=>{try{const i=taskSchema.parse(req.body); const {rows}=await pool.query('UPDATE tasks SET title=$1,description=$2,priority=$3,status=$4,due_date=$5,tags=$6,subtasks=$7,updated_at=NOW() WHERE id=$8 AND user_id=$9 RETURNING id,title,description,priority,status,due_date AS "dueDate",tags,subtasks,created_at AS "createdAt",updated_at AS "updatedAt"',[i.title,i.description,i.priority,i.status,i.dueDate,i.tags,JSON.stringify(i.subtasks),req.params.id,req.user.id]);if(!rows[0])return res.status(404).json({error:'Task not found'});res.json({task:rows[0]});}catch(e){next(e);}});
app.delete('/api/tasks/:id', auth, async(req,res,next)=>{try{const result=await pool.query('DELETE FROM tasks WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);if(!result.rowCount)return res.status(404).json({error:'Task not found'});res.status(204).end();}catch(e){next(e);}});
app.use(errorHandler);
const port=Number(process.env.PORT||4000); app.listen(port,()=>console.log(`TaskFlow API listening on http://localhost:${port}`));
