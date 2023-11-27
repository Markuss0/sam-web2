import './App.css';
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Price from './pages/Price';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import User from './pages/User';
import EditStempel from './pages/EditStempel';
import PayPalButton  from './components/PayPalBtn'
import Logout from './pages/Logout';
import EditSocials from './pages/EditSocials';
import StempelStatistik from './pages/StempelStatistik';



function App() {
  return (
    <Router>
        <div className='paypal-hidden'><PayPalButton/></div>
        <Navbar/>
        <Routes>
            <Route path="/" exact Component={Home} />
            <Route path="/price" Component={Price} />
            <Route path="/about" Component={About} />
            <Route path="/login" Component={Login} />
            <Route path="/register" Component={Register} />
            <Route path="/user" Component={User} />
            <Route path="/editstempel/:id" Component={EditStempel}/>
            <Route path="/logout" Component={Logout}/>
            <Route path="/editsocials/:email" Component={EditSocials}/>
            <Route path="/stempelstatistik/:id" Component={StempelStatistik}/>
        </Routes>
    </Router>
    
  );
}

export default App;
