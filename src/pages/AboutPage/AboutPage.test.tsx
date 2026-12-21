import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AboutPage from './AboutPage';

const renderAboutPage = () =>
  render(
    <MemoryRouter>
      <AboutPage />
    </MemoryRouter>,
  );

describe('AboutPage', () => {
  it('should render author information', () => {
    renderAboutPage();

    expect(screen.getByRole('heading', { name: 'Darya Yenina' })).toBeInTheDocument();

    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
  });

  it('should render GitHub link', () => {
    renderAboutPage();

    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/DaryaEnina',
    );
  });

  it('should render RS School course link', () => {
    renderAboutPage();

    expect(screen.getByRole('link', { name: 'Visit course page' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('should open external links in a new tab safely', () => {
    renderAboutPage();

    const links = screen.getAllByRole('link');

    links.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });
});
