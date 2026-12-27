import { useEffect, useState } from 'react'
import './App.css'
import Preview from './Preview'

function App() {

const [ note, setNote ] = useState<string>('')

  return (
    <>
    <textarea name="main_text" id="main_text" onChange={(e) => {setNote(e.target.value)}} value={note}>
    </textarea>
    <Preview text={note} ></Preview>
    </>
  )
}

export default App
