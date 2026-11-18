import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Requests from './pages/Requests'
import Map from './pages/Map'
import BookDetail from './pages/BookDetail'
import Profile from './pages/Profile'
import User from "./pages/User";
import Settings from "./pages/Settings";
import Pending from "./pages/Pending";
import Faq from "./pages/Faq";

//TODO quando creo una chiamata di post se ho un immagine devo farlo sempre con multipart/form-data altimenti multer mi da errore nel backend

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/map" element={<Map />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/map/user/:id" element={<User/>}/>
        <Route path="/settings" element = {<Settings/>}/>
        <Route path="/pending" element = {<Pending/>}/>
        <Route path="/faq" element = {<Faq/>} /> 
      </Routes>
    </BrowserRouter>
  )
}

export default App


