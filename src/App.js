// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import AboutUsPage from './pages/AboutUsPage';
import EncodePage from './pages/EncodePage';
import DecodePage from './pages/DecodePage';
import ProfilePage from './pages/ProfilePage'; // Import ProfilePage
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import VerifyCodePage from './pages/VerifyCodePage';
import './App.css';

const AppContent = () => {
    return (
        <div className="app-container">
            <Routes>
                {/* Home Page */}
                <Route path="/" element={<HomePage />} />

                {/* About Us Page - Public */}
                <Route path="/about" element={<AboutUsPage />} />

                {/* Auth Pages (Public) */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/verify-code" element={<VerifyCodePage />} />

                {/* Protected Routes - Require Authentication */}
                <Route
                    path="/encode"
                    element={
                        <ProtectedRoute>
                            <EncodePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/decode"
                    element={
                        <ProtectedRoute>
                            <DecodePage />
                        </ProtectedRoute>
                    }
                />

                {/* NEW: Profile Page - Protected */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />

                {/* Catch-all route - redirect to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </Router>
    );
}

export default App;