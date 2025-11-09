import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link, useNavigate } from 'react-router-dom';
import Home from './Home';
import APMCPrices from './APMCPrices';
import AgroNews from './AgroNews';
import Training from './Training';
import Forecast from './Forecast';
import Login from './Login';
import Register from './Register';
import GovSchemes from './Gov';

function NavBar() {
  const navigate = useNavigate();
  const userRaw = typeof window !== 'undefined' ? localStorage.getItem('agro_user') : null;
  const user = userRaw ? JSON.parse(userRaw) : null;

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:8000/core/auth/logout/', { method: 'POST' });
    } catch (e) {}
    localStorage.removeItem('agro_user');
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold text-success" to="/">AgroCare360</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><Link className="nav-link" to="/apmc-prices">APMC Prices</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/gov-schemes">Gov Schemes</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/forecast">Forecast</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/training">Training</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/agricultural-news">News</Link></li>
          </ul>
          <div className="d-flex align-items-center gap-2">
            {user ? (
              <>
                <span className="text-muted">Hi, <strong className="text-success">{user.username}</strong></span>
                <button className="btn btn-outline-danger" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-success" to="/login">Login</Link>
                <Link className="btn btn-success" to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function Main() {
  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/apmc-prices" element={<APMCPrices />} />
        <Route path="/agricultural-news" element={<AgroNews />} />
        <Route path="/training" element={<Training />} />
        <Route path="/gov-schemes" element={<GovSchemes />} />
        <Route path="/forecast" element={<Forecast />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default Main;
