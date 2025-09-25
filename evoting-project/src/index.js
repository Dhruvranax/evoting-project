import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter} from 'react-router-dom';
import './index.css';
// import App from './app'; // Import the main App component
// import Header from './components/header';
import Login from './pages/login';
import About from './pages/about';
import NotFoundPage from './pages/404';
import AdminRegister from './pages/AdminRegister';
import AdminLogin from './pages/AdminLogin';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import HomePage from './components/home';
import AdminDashboard from './components/AdminDashboard';
import Register from './pages/register';
import VotingPage from './pages/vote';
import ResultsPage from './pages/result';
import reportWebVitals from './reportWebVitals';
import { Routes,Route } from 'react-router-dom';
import { Outlet } from 'react-router-dom';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    {/* <App /> */}
    {/* <Header /> */}
    <Outlet />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/AdminDashboard" element={<AdminDashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="/Privacy" element={<Privacy />} />
      <Route path="/*" element={<NotFoundPage />} />
      <Route path="/Contact" element={<Contact />} />
      <Route path="/about" element={<About />} />
      <Route path="/register" element={<Register />} />
      <Route path="/AdminLogin" element={<AdminLogin />} />
      <Route path="/AdminRegister" element={<AdminRegister />} />
      <Route path="/vote/:electionId" element={<VotingPage />} />
      <Route path="/results" element={<ResultsPage />} />
    </Routes>
    </BrowserRouter>
    
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
