/**
 * Header Component
 * App header with auth UI
 */

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Modal } from '../Auth/Modal';
import { LoginForm } from '../Auth/LoginForm';
import { SignupForm } from '../Auth/SignupForm';
import './Header.css';

export const Header: React.FC = () => {
  const { user, isAnonymous, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">P4-Math Tutor</h1>

          <div className="auth-section">
            {isAnonymous ? (
              <button
                className="sign-in-button"
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
              >
                Sign In
              </button>
            ) : (
              <div className="user-menu">
                <span className="user-email">{user?.email}</span>
                <button className="sign-out-button" onClick={handleSignOut}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <Modal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title={authMode === 'login' ? 'Sign In' : 'Sign Up'}
      >
        {authMode === 'login' ? (
          <LoginForm
            onSuccess={handleAuthSuccess}
            onSwitchToSignup={() => setAuthMode('signup')}
          />
        ) : (
          <SignupForm
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setAuthMode('login')}
          />
        )}
      </Modal>
    </>
  );
};
