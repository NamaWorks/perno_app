import { useEffect, useState } from 'react'
import './App.css'
import Preview from './Preview'
import { getNote, putNote } from './db'

function App() {

  const [ note, setNote ] = useState<string>('')

  useEffect(() => {
    const getNoteDb = async () => {
     const dbNote =  await getNote('1')
      setNote(dbNote==null ? '' : dbNote.body)
    }
    getNoteDb()
  }, [])

  useEffect(() => {
    if (note === '') return
    putNote(
      {
        id: '1',
        body: note,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
        version: 0,
        dirty: true
      }
    )
  },[note])

  return (
    <>
    <textarea name="main_text" id="main_text" onChange={(e) => { setNote(e.target.value)}} value={note}>
    </textarea>
    <Preview text={note} ></Preview>
    </>
  )
}

export default App
