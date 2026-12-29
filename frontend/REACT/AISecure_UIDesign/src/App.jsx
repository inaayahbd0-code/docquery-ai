import React, { useState } from 'react'
import reactLogo from './assets/react.svg'
import { ProtectedRoute, PublicOnlyRoute } from "./components/routeguards";
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";

const App = () => {
  return (
    
     <Routes>
      
       <Route path="/" element={<PublicOnlyRoute><Login/></PublicOnlyRoute>}/> 
       <Route path="/signup" element={<PublicOnlyRoute><Signup/></PublicOnlyRoute>}/> 
       <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
     </Routes>
  );
}
export default App;