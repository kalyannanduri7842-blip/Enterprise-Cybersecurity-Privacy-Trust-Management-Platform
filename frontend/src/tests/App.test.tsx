import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import authReducer from '../store/authSlice';
import { App } from '../App';

describe('SecureVault App', () => {
  it('renders enterprise cybersecurity login portal and role quick cards', () => {
    const store = configureStore({ reducer: { auth: authReducer } });
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );
    expect(screen.getByText('SECUREVAULT')).toBeInTheDocument();
    expect(screen.getByText('Authenticate Securely')).toBeInTheDocument();
    expect(screen.getByText('Security Auditor')).toBeInTheDocument();
  });
});
