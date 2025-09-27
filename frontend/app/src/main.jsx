import React from 'react'
import { createRoot } from 'react-dom/client'

function App() {
  const [books, setBooks] = React.useState([])
  React.useEffect(() => {
    fetch('/api/books').then(r => r.json()).then(setBooks).catch(console.error)
  }, [])
  return (
    <main style={{fontFamily:'sans-serif', padding:24}}>
      <h1>Three-Tier App</h1>
      <p>Frontend ↔ API ↔ Postgres</p>
      <ul>
        {books.map(b => <li key={b.id}>{b.title}</li>)}
      </ul>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
