import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from './context/theme/ThemeContext';
import { store } from './store/store';
import { App } from './App';

describe('App', () => {
  it('renders the catalog page at the root route', async () => {
    render(
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );

    expect(
      await screen.findByRole('heading', {
        name: /discover our products/iu,
      }),
    ).toBeInTheDocument();
  });

  it('renders the shopping cart page', async () => {
    window.history.pushState({}, '', '/cart');

    render(
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );

    expect(
      await screen.findByRole('heading', {
        name: /shopping cart/iu,
      }),
    ).toBeInTheDocument();
  });
});
