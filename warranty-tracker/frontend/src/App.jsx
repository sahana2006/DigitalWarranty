import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import IndexPage from './pages/IndexPage'
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import AddWarrantyPage from './pages/AddWarrantyPage'
import DashboardPage from './pages/DashboardPage'
import DeleteConfirmPage from './pages/DeleteConfirmPage'
import EditWarrantyPage from './pages/EditWarrantyPage'
import AutoFillWarrantyPage from './pages/AutoFillWarrantyPage'
import DocumentManagerPage from './pages/DocumentManagerPage';
import WarrantyStatsPage from './pages/WarrantyStatisticsPage';
import ChatbotPage from './pages/ChatbotPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  return (
      <Routes>
        <Route path="/" element={<IndexPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/add-warranty" element={<AddWarrantyPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/warranty/delete/:id" element={<DeleteConfirmPage />} />
        <Route path="/warranty/edit/:id" element={<EditWarrantyPage />} />
        <Route path="/auto-fill" element={<AutoFillWarrantyPage />} />
        <Route path="/upload" element={<DocumentManagerPage />} />
        <Route path="/stats" element={<WarrantyStatsPage />} />
        <Route path="/chatbot" element={<ChatbotPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
  );
}

export default App
