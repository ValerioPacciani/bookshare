import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link,Outlet,Navigate } from "react-router-dom";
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
import { useAuth } from "./context/context";


//TODO quando creo una chiamata di post se ho un immagine devo farlo sempre con multipart/form-data altimenti multer mi da errore nel backend
//Funzione di protezione a lato frontend:
function ProtectedRoute() {
  const { token, user } = useAuth(); //dal context

  if (!token) { //se non c è il token
    return <Navigate to="/login" replace />; //torna a login
  } 

    return <Outlet />; //ritorna i figli
  }

  




function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />


        <Route element = {<ProtectedRoute/>}> {/* protezione */}
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<Map />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/map/user/:id" element={<User/>}/>
          <Route path="/settings" element = {<Settings/>}/>
          <Route path="/pending" element = {<Pending/>}/>
          <Route path="/faq" element = {<Faq/>} /> 
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} /> {/*qualunque rotta non corretta*/}
      </Routes>
    </BrowserRouter>
  )
}

export default App


