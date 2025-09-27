const express = require('express')
const prisma = require('./db')
const app = express()

app.get('/healthz', (_req, res) => res.status(200).send('ok'))

app.get('/api/books', async (_req, res) => {
  const books = await prisma.book.findMany({ orderBy: { id: 'asc' } })
  res.json(books)
})

const port = process.env.PORT || 3000
app.listen(port, () => console.log(`API listening on ${port}`))
