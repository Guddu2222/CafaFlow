import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

describe('CaféFlow Frontend Core Components', () => {
  it('renders Button with primary variant correctly', () => {
    render(<Button variant="primary">Sign In</Button>);
    const btn = screen.getByRole('button', { name: /sign in/i });
    expect(btn).toBeDefined();
  });

  it('renders Input with label and error correctly', () => {
    render(<Input label="Email Address" error="Invalid email address" />);
    expect(screen.getByText('Email Address')).toBeDefined();
    expect(screen.getByText('Invalid email address')).toBeDefined();
  });
});
