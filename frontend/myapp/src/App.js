import React, { useEffect } from 'react';
import axios from 'axios';
import Main from './Main'

function App() {
  useEffect(() => {
    axios.get('http://localhost:8000/core/sample/')
      .then(response => {
        console.log(response.data.message)

      })
      .catch(error => {
        console.error('Error fetching data:', error);
      });
  }, []);

  return (
    <>
      <Main/>
    </>
  );
}

export default App;
