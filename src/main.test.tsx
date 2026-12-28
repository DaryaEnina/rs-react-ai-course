import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('main', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';
  });

  it('creates React root and renders the application', async () => {
    const renderMock = vi.fn();
    const createRootMock = vi.fn(() => ({
      render: renderMock,
    }));

    vi.doMock('react-dom/client', () => ({
      createRoot: createRootMock,
    }));

    await import('./main');

    expect(createRootMock).toHaveBeenCalledWith(document.querySelector('#root'));
    expect(renderMock).toHaveBeenCalledTimes(1);

    const renderedElement = renderMock.mock.calls[0][0];

    expect(renderedElement.type).toBe(StrictMode);
  });

  it('throws an error when root element is missing', async () => {
    document.body.innerHTML = '';

    vi.doMock('react-dom/client', () => ({
      createRoot: vi.fn(),
    }));

    await expect(import('./main')).rejects.toThrow(
      'Root element #root was not found in index.html',
    );
  });
});
