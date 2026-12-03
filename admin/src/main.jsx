import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import {BrowserRouter} from 'react-router-dom'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
// Browser loads index.html
// Sees <script type="module" src="/src/main.jsx">
// Downloads main.jsx
// Executes it
// main.jsx renders React inside <div id="root"></div>