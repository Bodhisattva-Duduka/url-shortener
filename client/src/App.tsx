import { useEffect, useRef } from 'react'

import './App.css'

function App() {
  const redirectStarted = useRef(false)

  useEffect(() => {
    const path = window.location.pathname
    
    if (path === '/' || redirectStarted.current) return

    redirectStarted.current = true
    window.location.replace(`/api${path}`)
  }, []);

  return <h1>{window.location.pathname === '/' ? 'Full Stack MERN Application' : 'Redirecting…'}</h1>;
}

export default App;

