import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import ChatBot from '../src/components/ChatBot';
import { AuthProvider } from '../src/context/AuthContext';
import { apiClient } from '../src/Config';

vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    context: (fn: () => void) => {
      fn();
      return { revert: vi.fn() };
    },
    timeline: () => ({ from: vi.fn().mockReturnThis(), to: vi.fn().mockReturnThis(), kill: vi.fn() }),
    fromTo: vi.fn(),
    to: () => ({ kill: vi.fn() }),
    utils: { selector: () => () => [] },
  },
}));
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }));

describe('Prakriti Client Application', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('renders landing page at / with accessible Login button', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Discover your Ayurvedic Constitution/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Assessment/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Login/i }).length).toBeGreaterThanOrEqual(1);
  });

  it('redirects unauthenticated visitors from /home to /signin', () => {
    window.history.pushState({}, '', '/home');
    render(<App />);
    expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
  });

  it('renders 404 NotFound page for unknown routes', () => {
    window.history.pushState({}, '', '/does-not-exist');
    render(<App />);
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText(/Page Not Found/i)).toBeInTheDocument();
  });

  it('enforces password complexity on /signup before calling API', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    window.history.pushState({}, '', '/signup');
    render(<App />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'asha@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: 'doctor_asha' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'simplepass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(
      await screen.findByText(/include uppercase, lowercase, a number, and a special character/i)
    ).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('shows clear backend cold-start/network error on /signin without alert()', async () => {
    vi.spyOn(apiClient, 'post').mockRejectedValueOnce({
      isAxiosError: true,
      code: 'ECONNABORTED',
      message: 'timeout of 20000ms exceeded',
    });

    window.history.pushState({}, '', '/signin');
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'asha' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'StrongPass1!' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/cold start/i);
  });

  it('signs in cleanly, completes 18-question prototype quiz, displays result, and logs out', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      data: { user: { id: 'u1', username: 'asha', role: 'USER' } },
    });
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: { token: 'jwt-token-abc', user: { id: 'u1', username: 'asha', role: 'USER' } },
    });

    window.history.pushState({}, '', '/signin');
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'asha' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'StrongPass1!' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(/Prakriti Assessment/i)).toBeInTheDocument();
    expect(screen.getByText(/Unvalidated Prototype:/i)).toBeInTheDocument();

    // Answer all 18 questions choosing Vata
    vi.useFakeTimers();
    for (let i = 0; i < 18; i += 1) {
      const optionButtons = screen
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes('Vata'));
      fireEvent.click(optionButtons[0]);
      act(() => {
        vi.advanceTimersByTime(160);
      });
    }
    vi.useRealTimers();

    expect(screen.getByText(/Your Prakriti is: Vata/i)).toBeInTheDocument();
    expect(screen.getByText(/Vata: 18/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Logout/i }));
    expect(await screen.findByText(/Welcome Back/i)).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('connects ChatBot using single-use ws-ticket and renders streamed Gemini parts', async () => {
    localStorage.setItem('token', 'jwt-token-abc');
    localStorage.setItem('user', JSON.stringify({ id: 'u1', username: 'asha', role: 'USER' }));

    vi.spyOn(apiClient, 'get').mockImplementation(async (url: string) => {
      if (url === '/api/me') return { data: { user: { id: 'u1', username: 'asha', role: 'USER' } } };
      if (url === '/api/conversations') return { data: { conversations: [] } };
      return { data: {} };
    });
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: { ticket: 'ticket_xyz_12345678901234567890123456' },
    });

    interface MockWsShape {
      url: string;
      readyState: number;
      onopen: (() => void) | null;
      onmessage: ((e: { data: string }) => void) | null;
      send: ReturnType<typeof vi.fn>;
      close: ReturnType<typeof vi.fn>;
    }
    const createdSockets: MockWsShape[] = [];

    class MockWebSocket {
      static OPEN = 1;
      url: string;
      readyState = 1;
      onopen: (() => void) | null = null;
      onmessage: ((e: { data: string }) => void) | null = null;
      onerror: (() => void) | null = null;
      onclose: (() => void) | null = null;
      send = vi.fn();
      close = vi.fn();
      constructor(url: string) {
        this.url = url;
        createdSockets.push(this as unknown as MockWsShape);
        setTimeout(() => {
          act(() => {
            this.onopen?.();
          });
        }, 0);
      }
    }
    vi.stubGlobal('WebSocket', MockWebSocket);

    render(
      <AuthProvider>
        <ChatBot isOpen={true} onClose={vi.fn()} />
      </AuthProvider>
    );

    await waitFor(() => expect(createdSockets.length).toBe(1));
    const wsInstance = createdSockets[0];
    expect(wsInstance.url).toContain('ticket=ticket_xyz_12345678901234567890123456');

    await waitFor(() => expect(screen.getByText(/Connected \(Gemini\)/i)).toBeInTheDocument());

    fireEvent.change(screen.getByPlaceholderText('Ask Prakriti AI'), {
      target: { value: 'What is Vata?' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send/i }));

    expect(wsInstance.send).toHaveBeenCalledWith(
      JSON.stringify({ type: 'prakriti-doubt', question: 'What is Vata?' })
    );

    act(() => {
      wsInstance.onmessage?.({
        data: JSON.stringify({
          type: 'prakriti-answer-part',
          part: 'Vata embodies air and ether.',
          conversationId: 'conv-1',
        }),
      });
      wsInstance.onmessage?.({
        data: JSON.stringify({ type: 'prakriti-answer-complete', conversationId: 'conv-1' }),
      });
    });

    expect(await screen.findByText(/Vata embodies air and ether\./i)).toBeInTheDocument();
    expect(localStorage.getItem('prakriti_active_conversation_id')).toBe('conv-1');
  });
});
