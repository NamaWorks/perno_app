import { useEffect, useState } from 'react'
import './App.css'
import Preview from './Preview'
import { getNote } from './db'

function App() {

  const [ note, setNote ] = useState<string>('')

  useEffect(() => {
    const getNoteDb = async () => {
     const dbNote =  await getNote('1') as {body: string}
      setNote(dbNote==null ? '' : dbNote.body)
    }
    getNoteDb()
    console.log(note)
  }, [])

  return (
    <>
    <textarea name="main_text" id="main_text" onChange={(e) => {setNote(e.target.value)}} value={note}>
    </textarea>
    <Preview text={note} ></Preview>
    </>
  )
}

export default App
