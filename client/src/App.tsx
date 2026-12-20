import { useEffect } from 'react'

import './App.css'

function App() {
  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch("/api/health");
      const data = await response.json();

      console.log(data);
    };

    fetchData();
  }, []);

  return <h1>Full Stack MERN Application</h1>;
}

export default App;

