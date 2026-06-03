import express from 'express'
import cors from 'cors'
import pg from 'pg'

const { Pool } = pg

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    'postgresql://anki:anki@localhost:5433/anki_coach',
})

const app = express()
const port = Number(process.env.PORT ?? 3001)

app.use(cors({ origin: true }))
app.use(express.json())

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true })
  } catch {
    res.status(503).json({ ok: false })
  }
})

app.post('/api/sessoes', async (req, res) => {
  const { id_sessao, transcricao } = req.body ?? {}

  if (!id_sessao || typeof transcricao !== 'string') {
    res.status(400).json({ error: 'id_sessao e transcricao são obrigatórios' })
    return
  }

  try {
    await pool.query(
      `INSERT INTO sessoes_iterativas (id_sessao, transcricao, historico, status)
       VALUES ($1, $2, '[]'::jsonb, 'em_andamento')`,
      [id_sessao, transcricao],
    )
    res.status(201).json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao criar sessão' })
  }
})

app.get('/api/sessoes/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM sessoes_iterativas WHERE id_sessao = $1',
      [req.params.id],
    )
    if (rows.length === 0) {
      res.status(404).json({ error: 'Sessão não encontrada' })
      return
    }
    res.json(rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao buscar sessão' })
  }
})

app.patch('/api/sessoes/:id', async (req, res) => {
  const { historico, status, transcricao } = req.body ?? {}
  const sets = ['ultima_interacao = now()']
  const values = []
  let i = 1

  if (historico !== undefined) {
    sets.push(`historico = $${i++}`)
    values.push(JSON.stringify(historico))
  }
  if (status !== undefined) {
    sets.push(`status = $${i++}`)
    values.push(status)
  }
  if (transcricao !== undefined) {
    sets.push(`transcricao = $${i++}`)
    values.push(transcricao)
  }

  values.push(req.params.id)

  try {
    const { rowCount } = await pool.query(
      `UPDATE sessoes_iterativas SET ${sets.join(', ')} WHERE id_sessao = $${i}`,
      values,
    )
    if (rowCount === 0) {
      res.status(404).json({ error: 'Sessão não encontrada' })
      return
    }
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao atualizar sessão' })
  }
})

app.listen(port, () => {
  console.log(`API Anki Coach rodando em http://localhost:${port}`)
})
