import { useEffect, useState } from 'react'
import './App.css'

function App() {

const [ note, setNote ] = useState<string>('')

useEffect(()=>{
  console.log(note)
},[note])

  return (
    <>
    <textarea name="main_text" id="main_text" onChange={(e) => {setNote(e.target.value)}} value={note}>
    </textarea>
    </>
  )
}

export default App
