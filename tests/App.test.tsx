import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { apiClient } from '../src/Config';
import { AuthProvider } from '../src/context/AuthContext';
import PatientAiPage from '../src/pages/patient/PatientAiPage';
import { MemoryRouter } from 'react-router-dom';

function mockMeAndRoutes(
  meUser: {
    id: string;
    username: string;
    email?: string;
    role: 'USER' | 'DOCTOR' | 'ADMIN';
    doctorVerificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
    doctorProfileId?: string;
    fullName?: string;
  },
  extraHandlers?: (url: string, config?: unknown) => unknown
) {
  return vi.spyOn(apiClient, 'get').mockImplementation((async (url: string, config?: unknown) => {
    if (url === '/api/me') {
      return { data: { user: meUser } };
    }
    if (extraHandlers) {
      const handled = extraHandlers(url, config);
      if (handled !== undefined) return handled;
    }
    return { data: {} };
  }) as typeof apiClient.get);
}

describe('Prakriti AI Milestone 7.1 Client', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('renders redesigned light landing page at / with Start Assessment and Sign In links', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Understand your unique Ayurvedic constitution\./i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Assessment/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Explore AI Assistant/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Sign In/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Powered by Gemini/i)).not.toBeInTheDocument();
  });

  it('redirects unauthenticated visitors from protected patient, doctor, and admin routes to /login', () => {
    for (const protectedPath of ['/app/dashboard', '/home', '/doctor/dashboard', '/admin/dashboard']) {
      window.history.pushState({}, '', protectedPath);
      const { unmount } = render(<App />);
      expect(
        screen.getByRole('heading', { level: 1, name: /Sign in to Prakriti AI/i })
      ).toBeInTheDocument();
      unmount();
    }
  });

  it('renders 404 NotFound page for unknown routes', () => {
    window.history.pushState({}, '', '/does-not-exist');
    render(<App />);
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText(/Page not found/i)).toBeInTheDocument();
  });

  it('enforces password complexity on /signup before calling API', async () => {
    const postSpy = vi.spyOn(apiClient, 'post');
    window.history.pushState({}, '', '/signup');
    render(<App />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'asha@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: 'asha_patient' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'weakpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(
      await screen.findByText(/Password must be at least 8 characters and include uppercase/i)
    ).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('signs in as DOCTOR and navigates to /doctor/dashboard', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        token: 'jwt-doctor-token',
        user: {
          id: 'doc-user-1',
          username: 'dr_meera',
          email: 'meera@clinic.example',
          role: 'DOCTOR',
          doctorVerificationStatus: 'PENDING',
        },
      },
    } as never);
    mockMeAndRoutes(
      {
        id: 'doc-user-1',
        username: 'dr_meera',
        email: 'meera@clinic.example',
        role: 'DOCTOR',
        doctorVerificationStatus: 'PENDING',
      },
      (url) => {
        if (url === '/api/doctors/me') {
          return {
            data: {
              doctorProfile: {
                id: 'dp-1',
                fullName: 'Dr. Meera Sharma',
                email: 'meera@clinic.example',
                qualification: 'BAMS',
                specialization: 'Kayachikitsa',
                registrationNumber: 'AYU-54321',
                registrationAuthority: 'NCISM',
                clinicName: 'Prana Clinic',
                bio: null,
                verificationStatus: 'PENDING',
                rejectionReason: null,
                reviewedAt: null,
              },
              clinic: null,
            },
          };
        }
        return undefined;
      }
    );

    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.change(screen.getByLabelText(/^Username/i), { target: { value: 'dr_meera' } });
    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'StrongPass1!' } });
    const submitButton = screen
      .getAllByRole('button', { name: /^Sign In$/i })
      .find((b) => b.getAttribute('type') === 'submit');
    expect(submitButton).toBeDefined();
    fireEvent.click(submitButton!);

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith('/api/signin', {
        username: 'dr_meera',
        password: 'StrongPass1!',
      });
    });

    expect(await screen.findByText(/Application Pending Verification/i)).toBeInTheDocument();
    expect(screen.getByText(/AYU-54321/)).toBeInTheDocument();
  });

  it('submits /doctor/register without client-supplied role or verificationStatus', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        message: 'Doctor registration submitted. Your account is pending administrator verification.',
      },
    } as never);

    window.history.pushState({}, '', '/doctor/register');
    render(<App />);

    fireEvent.change(screen.getByLabelText(/^Full Name/i), { target: { value: 'Dr. Aarav Patel' } });
    fireEvent.change(screen.getByLabelText(/^Username/i), { target: { value: 'dr_aarav' } });
    fireEvent.change(screen.getByLabelText(/^Email Address/i), {
      target: { value: 'aarav@clinic.example' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'StrongPass1!' } });
    fireEvent.change(screen.getByLabelText(/Qualification/i), { target: { value: 'BAMS, MD' } });
    fireEvent.change(screen.getByLabelText(/Specialization/i), { target: { value: 'Panchakarma' } });
    fireEvent.change(screen.getByLabelText(/Registration Number/i), {
      target: { value: 'REG-99887' },
    });
    fireEvent.change(screen.getByLabelText(/Registration Authority/i), {
      target: { value: 'CCIM' },
    });
    fireEvent.change(screen.getByLabelText(/Clinic Name/i), { target: { value: 'Veda Wellness' } });

    fireEvent.click(screen.getByRole('button', { name: /Submit Practitioner Application/i }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith('/api/doctors/register', {
        fullName: 'Dr. Aarav Patel',
        username: 'dr_aarav',
        email: 'aarav@clinic.example',
        password: 'StrongPass1!',
        qualification: 'BAMS, MD',
        specialization: 'Panchakarma',
        registrationNumber: 'REG-99887',
        registrationAuthority: 'CCIM',
        clinicName: 'Veda Wellness',
      });
    });

    expect(
      await screen.findByText(/Doctor registration submitted with Pending verification status/i)
    ).toBeInTheDocument();
  });

  it('prevents cross-role access: USER visiting /admin/dashboard is redirected to /app/dashboard', async () => {
    localStorage.setItem('token', 'patient-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-1', username: 'asha', role: 'USER' })
    );
    mockMeAndRoutes({ id: 'u-1', username: 'asha', role: 'USER' });

    window.history.pushState({}, '', '/admin/dashboard');
    render(<App />);

    expect(await screen.findByText(/Welcome back, asha/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Assessment/i })).toBeInTheDocument();
  });

  it('keeps backward compatibility: /home redirects authenticated USER to /app/assessment', async () => {
    localStorage.setItem('token', 'patient-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-1', username: 'asha', role: 'USER' })
    );
    mockMeAndRoutes({ id: 'u-1', username: 'asha', role: 'USER' });

    window.history.pushState({}, '', '/home');
    render(<App />);

    expect(await screen.findByText(/Unvalidated Prototype:/i)).toBeInTheDocument();
    expect(screen.getByText('0 of 18 answered')).toBeInTheDocument();
  });

  it('computes dominant Vata result on PatientAssessmentPage after 18 answers', async () => {
    localStorage.setItem('token', 'patient-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-1', username: 'asha', role: 'USER' })
    );
    mockMeAndRoutes({ id: 'u-1', username: 'asha', role: 'USER' });

    window.history.pushState({}, '', '/app/assessment');
    render(<App />);

    expect(await screen.findByText('0 of 18 answered')).toBeInTheDocument();

    for (let i = 0; i < 18; i++) {
      const vataOption = await screen.findByRole('button', { name: /\(Vata\)/i });
      fireEvent.click(vataOption);
      await screen.findByText(`${i + 1} of 18 answered`);
    }

    expect(await screen.findByText(/Dominant Prakriti:\s*Vata/i)).toBeInTheDocument();
    expect(screen.getByText('18 of 18 answered')).toBeInTheDocument();
  });

  it('renders REJECTED and VERIFIED doctor workspace states accurately', async () => {
    localStorage.setItem('token', 'doc-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'd-2',
        username: 'dr_kiran',
        role: 'DOCTOR',
        doctorVerificationStatus: 'REJECTED',
      })
    );

    const getSpy = mockMeAndRoutes(
      {
        id: 'd-2',
        username: 'dr_kiran',
        role: 'DOCTOR',
        doctorVerificationStatus: 'REJECTED',
      },
      (url) => {
        if (url === '/api/doctors/me') {
          return {
            data: {
              doctorProfile: {
                id: 'dp-2',
                fullName: 'Dr. Kiran Rao',
                email: 'kiran@clinic.example',
                qualification: 'BAMS',
                specialization: 'Nadi',
                registrationNumber: 'REG-222',
                registrationAuthority: 'NCISM',
                clinicName: 'Ayur Care',
                bio: null,
                verificationStatus: 'REJECTED',
                rejectionReason: 'Registration certificate unreadable',
                reviewedAt: '2026-12-16T00:00:00.000Z',
              },
              clinic: null,
            },
          };
        }
        return undefined;
      }
    );

    window.history.pushState({}, '', '/doctor/dashboard');
    const { unmount } = render(<App />);
    expect(await screen.findByText(/Verification Application Rejected/i)).toBeInTheDocument();
    expect(screen.getByText(/Registration certificate unreadable/i)).toBeInTheDocument();
    expect(getSpy).not.toHaveBeenCalledWith('/api/doctors/dashboard');
    unmount();

    vi.restoreAllMocks();
    localStorage.setItem('token', 'doc-token');
    mockMeAndRoutes(
      {
        id: 'd-3',
        username: 'dr_verified',
        role: 'DOCTOR',
        doctorVerificationStatus: 'VERIFIED',
      },
      (url) => {
        if (url === '/api/doctors/me') {
          return {
            data: {
              doctorProfile: {
                id: 'dp-3',
                fullName: 'Dr. Suman Joshi',
                email: 'suman@clinic.example',
                qualification: 'BAMS, MD',
                specialization: 'Kayachikitsa',
                registrationNumber: 'REG-333',
                registrationAuthority: 'NCISM',
                clinicName: 'Joshi Ayur Clinic',
                bio: 'Senior practitioner',
                verificationStatus: 'VERIFIED',
                rejectionReason: null,
                reviewedAt: '2026-12-16T00:00:00.000Z',
              },
              clinic: { id: 'c-1', name: 'Joshi Ayur Clinic', createdAt: '2026-12-16T00:00:00.000Z' },
            },
          };
        }
        if (url === '/api/doctors/dashboard') {
          return {
            data: {
              metrics: {
                authorizedPatients: 2,
                appointmentsToday: 1,
                upcomingAppointments: 3,
                completedConsultations: 4,
                pendingFollowUps: 1,
                overdueFollowUps: 0,
              },
              clinic: { id: 'c-1', name: 'Joshi Ayur Clinic', createdAt: '2026-12-16T00:00:00.000Z' },
              recentPatients: [],
              recentConsultations: [],
              upcomingAppointmentsList: [],
              followUpAlerts: [],
            },
          };
        }
        return undefined;
      }
    );

    window.history.pushState({}, '', '/doctor/dashboard');
    render(<App />);
    expect(await screen.findByText(/Joshi Ayur Clinic · Verified Ayurvedic Workspace/i)).toBeInTheDocument();
    expect(screen.getByText('Total Patients')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Add Patient/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/M7\.3|M7\.4|Milestone/i)).not.toBeInTheDocument();
  });

  it('allows ADMIN to review and approve pending doctor application in /admin/dashboard', async () => {
    localStorage.setItem('token', 'admin-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'a-1', username: 'sysadmin', role: 'ADMIN' })
    );

    let approved = false;
    mockMeAndRoutes(
      { id: 'a-1', username: 'sysadmin', role: 'ADMIN' },
      (url) => {
        if (url === '/api/admin/doctors') {
          return {
            data: {
              items: [
                {
                  id: 'dp-10',
                  userId: 'u-10',
                  fullName: 'Dr. Neha Verma',
                  email: 'neha@clinic.example',
                  qualification: 'BAMS',
                  specialization: 'Swasthavritta',
                  registrationNumber: 'REG-777',
                  registrationAuthority: 'NCISM',
                  clinicName: 'Neha Clinic',
                  bio: null,
                  verificationStatus: approved ? 'VERIFIED' : 'PENDING',
                  rejectionReason: null,
                  createdAt: '2026-12-16T00:00:00.000Z',
                  user: { username: 'dr_neha' },
                },
              ],
            },
          };
        }
        return undefined;
      }
    );

    const patchSpy = vi.spyOn(apiClient, 'patch').mockImplementation((async () => {
      approved = true;
      return { data: { message: 'Doctor verified successfully.' } };
    }) as typeof apiClient.patch);

    window.history.pushState({}, '', '/admin/dashboard');
    render(<App />);

    expect(await screen.findByText('Dr. Neha Verma')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Approve/i }));

    await waitFor(() => {
      expect(patchSpy).toHaveBeenCalledWith('/api/admin/doctors/dp-10/verification', {
        status: 'VERIFIED',
      });
    });

    expect(await screen.findByText('Doctor verified successfully.')).toBeInTheDocument();
  });

  it('connects PatientAiPage with WS ticket and streams part/complete messages safely', async () => {
    localStorage.setItem('token', 'test-jwt-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-1', username: 'asha', role: 'USER' })
    );

    class MockWebSocket {
      static OPEN = 1;
      readyState = 1;
      onopen: (() => void) | null = null;
      onmessage: ((ev: { data: string }) => void) | null = null;
      onerror: (() => void) | null = null;
      onclose: (() => void) | null = null;
      sent: string[] = [];

      constructor(public url: string) {
        MockWebSocket.instances.push(this);
      }
      send(data: string) {
        this.sent.push(data);
      }
      close() {
        this.readyState = 3;
      }
      static instances: MockWebSocket[] = [];
    }

    vi.stubGlobal('WebSocket', MockWebSocket as unknown as typeof WebSocket);
    mockMeAndRoutes(
      { id: 'u-1', username: 'asha', role: 'USER' },
      (url) => {
        if (url === '/api/conversations') return { data: { conversations: [] } };
        return undefined;
      }
    );
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: { ticket: 'short-lived-ws-ticket-123' },
    } as never);

    render(
      <MemoryRouter>
        <AuthProvider>
          <PatientAiPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(MockWebSocket.instances.length).toBe(1));
    const ws = MockWebSocket.instances[0];
    expect(ws.url).toContain('ticket=short-lived-ws-ticket-123');
    expect(ws.url).not.toContain('test-jwt-token');

    await act(async () => {
      ws.onopen?.();
    });

    const input = await screen.findByPlaceholderText(
      /Ask an educational question about Prakriti or Ayurveda/i
    );
    fireEvent.change(input, { target: { value: 'What balances Vata?' } });
    fireEvent.click(screen.getByRole('button', { name: /Send/i }));

    expect(ws.sent.length).toBe(1);
    expect(JSON.parse(ws.sent[0])).toMatchObject({
      type: 'prakriti-doubt',
      question: 'What balances Vata?',
    });

    await act(async () => {
      ws.onmessage?.({
        data: JSON.stringify({ type: 'conversation', conversationId: 'conv-123' }),
      });
      ws.onmessage?.({
        data: JSON.stringify({ type: 'prakriti-answer-part', part: 'Warm foods ' }),
      });
      ws.onmessage?.({
        data: JSON.stringify({ type: 'prakriti-answer-part', part: 'help calm Vata.' }),
      });
      ws.onmessage?.({ data: JSON.stringify({ type: 'prakriti-answer-complete' }) });
    });

    expect(await screen.findByText('Warm foods help calm Vata.')).toBeInTheDocument();
  });

  it('supports patient search and archive confirmation workflow in DoctorPatientsPage', async () => {
    localStorage.setItem('token', 'doc-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'd-3',
        username: 'dr_verified',
        role: 'DOCTOR',
        doctorVerificationStatus: 'VERIFIED',
      })
    );

    let archived = false;
    mockMeAndRoutes(
      {
        id: 'd-3',
        username: 'dr_verified',
        role: 'DOCTOR',
        doctorVerificationStatus: 'VERIFIED',
      },
      (url, cfg) => {
        if (url === '/api/patients') {
          const status = (cfg as { params?: { status?: string } })?.params?.status;
          const activeList = archived
            ? []
            : [
                {
                  id: 'pat-1',
                  fullName: 'Rohan Deshmukh',
                  age: 34,
                  gender: 'Male',
                  contactNumber: '+91-98000-00001',
                  status: 'ACTIVE',
                  createdAt: '2026-12-16T00:00:00.000Z',
                  updatedAt: '2026-12-16T00:00:00.000Z',
                },
              ];
          return {
            data: {
              items: status === 'archived' ? [] : activeList,
              pagination: { page: 1, limit: 12, total: activeList.length, totalPages: 1 },
            },
          };
        }
        return undefined;
      }
    );
    const deleteSpy = vi.spyOn(apiClient, 'delete').mockImplementation((async () => {
      archived = true;
      return { data: { message: 'Patient record archived.' } };
    }) as typeof apiClient.delete);

    window.history.pushState({}, '', '/doctor/patients');
    render(<App />);

    expect(await screen.findByText('Rohan Deshmukh')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Archive Rohan Deshmukh/i }));
    expect(
      await screen.findByText(/Historical notes and consultations are preserved/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Archive/i }));

    await waitFor(() => expect(deleteSpy).toHaveBeenCalledWith('/api/patients/pat-1'));
    expect(await screen.findByText(/No patient records yet/i)).toBeInTheDocument();
  });

  it('enforces explicit consent confirmation before linking accounts and records Vikriti observations in DoctorPatientDetailPage', async () => {
    localStorage.setItem('token', 'doc-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'd-3',
        username: 'dr_verified',
        role: 'DOCTOR',
        doctorVerificationStatus: 'VERIFIED',
      })
    );

    const vikritiNotes: Array<{
      id: string;
      patientProfileId: string;
      noteType: string;
      content: string;
      createdAt: string;
      updatedAt: string;
      authorDoctor: { id: string; fullName: string };
    }> = [];

    mockMeAndRoutes(
      {
        id: 'd-3',
        username: 'dr_verified',
        role: 'DOCTOR',
        doctorVerificationStatus: 'VERIFIED',
      },
      (url) => {
        if (url === '/api/patients/pat-1') {
          return {
            data: {
              patient: {
                id: 'pat-1',
                fullName: 'Meera Nair',
                age: 29,
                gender: 'Female',
                status: 'ACTIVE',
                createdAt: '2026-12-16T00:00:00.000Z',
                updatedAt: '2026-12-16T00:00:00.000Z',
                consents: [],
                consultations: [],
                clinicalNotes: [...vikritiNotes],
                appointments: [],
                followUps: [],
              },
              timeline: [],
            },
          };
        }
        return undefined;
      }
    );

    const postSpy = vi.spyOn(apiClient, 'post').mockImplementation((async (url: string, body: unknown) => {
      if (url === '/api/patients/pat-1/notes') {
        vikritiNotes.push({
          id: 'note-1',
          patientProfileId: 'pat-1',
          noteType: 'VIKRITI',
          content: (body as { content: string }).content,
          createdAt: '2026-12-16T09:00:00.000Z',
          updatedAt: '2026-12-16T09:00:00.000Z',
          authorDoctor: { id: 'dp-3', fullName: 'Dr. Suman Joshi' },
        });
        return { data: { note: vikritiNotes[0] } };
      }
      return { data: {} };
    }) as typeof apiClient.post);

    window.history.pushState({}, '', '/doctor/patients/pat-1');
    render(<App />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Meera Nair' })).toBeInTheDocument();

    // Consent link requires checkbox confirmation
    fireEvent.change(screen.getByLabelText(/Registered Patient Username/i), {
      target: { value: 'meera_user' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Record Consent & Link/i }));
    expect(
      await screen.findByText(/Confirm explicit patient consent before linking accounts/i)
    ).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();

    // Switch to Vikriti Observations tab and record practitioner observation
    fireEvent.click(screen.getByRole('button', { name: 'Vikriti Observations' }));
    fireEvent.change(screen.getByLabelText(/Vikriti Observation/i), {
      target: { value: 'Observed Mandagni tendency with seasonal dry skin.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Vikriti Note/i }));

    await waitFor(() =>
      expect(postSpy).toHaveBeenCalledWith('/api/patients/pat-1/notes', {
        noteType: 'VIKRITI',
        content: 'Observed Mandagni tendency with seasonal dry skin.',
      })
    );
    expect(
      await screen.findByText(/Observed Mandagni tendency with seasonal dry skin\./i)
    ).toBeInTheDocument();

    // Verify Documents tab states private storage deferral notice
    fireEvent.click(screen.getByRole('button', { name: 'Documents' }));
    expect(await screen.findByText(/Private Document Storage Not Configured/i)).toBeInTheDocument();
  });

  it('prevents pending doctors from accessing clinical patient workspace UI', async () => {
    localStorage.setItem('token', 'doc-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'd-1',
        username: 'dr_pending',
        role: 'DOCTOR',
        doctorVerificationStatus: 'PENDING',
      })
    );
    mockMeAndRoutes({
      id: 'd-1',
      username: 'dr_pending',
      role: 'DOCTOR',
      doctorVerificationStatus: 'PENDING',
    });

    window.history.pushState({}, '', '/doctor/patients');
    render(<App />);

    expect(await screen.findByText(/Verified Practitioner Access Required/i)).toBeInTheDocument();
  });

  it('supports one-click Try Patient Demo from /login, displays Demo Mode banner, and exits demo cleanly', async () => {
    const demoUser = {
      id: 'demo-p-1',
      username: 'demo_patient_12345',
      email: 'demo_patient_12345@demo.prakriti.local',
      role: 'USER' as const,
      fullName: 'Demo Patient',
      isDemo: true,
      demoAiLimit: 5,
      demoAiUsed: 0,
    };

    const postSpy = vi.spyOn(apiClient, 'post').mockImplementation((async (url: string) => {
      if (url === '/api/auth/demo') {
        return { data: { token: 'demo-patient-jwt', user: demoUser } };
      }
      if (url === '/api/auth/demo/logout') {
        return { data: { message: 'Demo session ended' } };
      }
      return { data: {} };
    }) as typeof apiClient.post);

    mockMeAndRoutes(demoUser);

    window.history.pushState({}, '', '/login');
    render(<App />);

    expect(screen.getByText('or explore')).toBeInTheDocument();
    expect(screen.getByText('No registration required.')).toBeInTheDocument();
    expect(screen.getByText('Explore the clinical workspace without registering.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Try Patient Demo/i }));

    await waitFor(() =>
      expect(postSpy).toHaveBeenCalledWith('/api/auth/demo', { role: 'patient' })
    );
    expect(
      await screen.findByRole('status', { name: 'Demo Mode — Exploring fictional data' })
    ).toBeInTheDocument();
    expect(screen.getByText('Demo Mode')).toBeInTheDocument();
    expect(screen.getByText(/Welcome back, Demo Patient/i)).toBeInTheDocument();
    expect(screen.getByText('Discover your Prakriti')).toBeInTheDocument();
    expect(screen.queryByText('demo_patient_12345')).not.toBeInTheDocument();
    expect(screen.queryByText(/M7\.3|M7\.4|Milestone/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Exit Demo' }));
    await waitFor(() =>
      expect(postSpy).toHaveBeenCalledWith(
        '/api/auth/demo/logout',
        {},
        { headers: { Authorization: 'Bearer demo-patient-jwt' } }
      )
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: /Sign in to Prakriti AI/i })
    ).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('launches Doctor Demo directly from LandingPage Try Demo menu without registration', async () => {
    const demoDoctor = {
      id: 'demo-d-1',
      username: 'demo_doctor_abc',
      email: 'demo_doctor_abc@demo.prakriti.local',
      role: 'DOCTOR' as const,
      doctorVerificationStatus: 'VERIFIED' as const,
      doctorProfileId: 'demo-dp-1',
      fullName: 'Dr. Ananya Kulkarni (Demo)',
      isDemo: true,
    };

    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: { token: 'demo-doctor-jwt', user: demoDoctor },
    } as never);

    mockMeAndRoutes(demoDoctor, (url) => {
      if (url === '/api/doctors/me') {
        return {
          data: {
            doctorProfile: {
              id: 'demo-dp-1',
              fullName: 'Dr. Ananya Kulkarni (Demo)',
              qualification: 'BAMS, MD',
              specialization: 'Kayachikitsa',
              registrationNumber: 'DEMO-ABC',
              registrationAuthority: 'NCISM (Demo Showcase)',
              clinicName: 'Prana Demo Ayurveda Clinic',
              verificationStatus: 'VERIFIED',
            },
            clinic: { id: 'demo-clinic-1', name: 'Prana Demo Ayurveda Clinic' },
          },
        };
      }
      if (url === '/api/doctors/dashboard') {
        return {
          data: {
            clinic: { id: 'demo-clinic-1', name: 'Prana Demo Ayurveda Clinic' },
            metrics: {
              authorizedPatients: 8,
              appointmentsToday: 1,
              upcomingAppointments: 4,
              completedConsultations: 4,
              pendingFollowUps: 3,
              overdueFollowUps: 1,
            },
            recentPatients: [],
            recentConsultations: [],
            upcomingAppointmentsList: [],
            followUpAlerts: [],
          },
        };
      }
      return undefined;
    });

    window.history.pushState({}, '', '/');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Try Demo/i }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Explore as Doctor/i }));

    await waitFor(() =>
      expect(postSpy).toHaveBeenCalledWith('/api/auth/demo', { role: 'doctor' })
    );
    expect(
      await screen.findByText(/Prana Demo Ayurveda Clinic · Verified Ayurvedic Workspace/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('status', { name: 'Demo Mode — Exploring fictional data' })
    ).toBeInTheDocument();
    expect(screen.getByText('Demo Mode')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Details/i })).not.toBeInTheDocument();
  });

  it('displays Try Patient Demo and Try Doctor Demo on /signup and /doctor/register and launches Patient Demo from /signup', async () => {
    const demoUser = {
      id: 'demo-p-signup',
      username: 'demo_patient_signup',
      email: 'demo_patient_signup@demo.prakriti.local',
      role: 'USER' as const,
      fullName: 'Demo Patient',
      isDemo: true,
    };

    const postSpy = vi.spyOn(apiClient, 'post').mockImplementation((async (url: string) => {
      if (url === '/api/auth/demo') {
        return { data: { token: 'demo-patient-signup-jwt', user: demoUser } };
      }
      return { data: {} };
    }) as typeof apiClient.post);

    mockMeAndRoutes(demoUser);

    window.history.pushState({}, '', '/doctor/register');
    const view = render(<App />);
    expect(screen.getByRole('button', { name: /Try Patient Demo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Try Doctor Demo/i })).toBeInTheDocument();
    view.unmount();

    window.history.pushState({}, '', '/signup');
    render(<App />);
    expect(screen.getByRole('button', { name: /Try Doctor Demo/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Try Patient Demo/i }));

    await waitFor(() =>
      expect(postSpy).toHaveBeenCalledWith('/api/auth/demo', { role: 'patient' })
    );
    expect(await screen.findByText(/Welcome back, Demo Patient/i)).toBeInTheDocument();
  });
});
