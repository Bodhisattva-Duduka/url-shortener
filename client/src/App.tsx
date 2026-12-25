import { useEffect } from 'react'

import './App.css'

function App() {
  useEffect(() => {
    const fetchData = async () => {
      const path = window.location.pathname
      const response = await fetch(`/api${path}`);
      const data = await response.json();

      if(data.redirectUrl){
        window.location.href = data.redirectUrl
      }

    };

    fetchData();
  }, []);

  return <h1>Full Stack MERN Application</h1>;
}

export default App;

