import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Cards from './cards'
import Lekerdezes from './cards'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
        <Lekerdezes/>
    </>
  )
}

export default App
