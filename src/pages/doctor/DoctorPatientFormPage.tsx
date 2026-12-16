import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { ErrorState, PageLoader } from '../../components/ui/States';
import { DoctorLayout } from '../../layouts/DoctorLayout';

export default function DoctorPatientFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    age: '',
    dateOfBirth: '',
    gender: '',
    contactNumber: '',
    email: '',
    occupation: '',
    generalNotes: '',
  });

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiClient
      .get(`/api/patients/${id}`)
      .then((res) => {
        if (!active) return;
        const p = res.data.patient;
        setForm({
          fullName: p.fullName || '',
          age: p.age != null ? String(p.age) : '',
          dateOfBirth: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : '',
          gender: p.gender || '',
          contactNumber: p.contactNumber || '',
          email: p.email || '',
          occupation: p.occupation || '',
          generalNotes: p.generalNotes || '',
        });
      })
      .catch((err) => {
        if (active) setLoadError(extractApiErrorMessage(err, 'Could not load patient record.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (form.fullName.trim().length < 2) {
      setSubmitError('Patient full name must be at least 2 characters.');
      return;
    }

    const payload: Record<string, unknown> = {
      fullName: form.fullName.trim(),
      gender: form.gender.trim() || undefined,
      contactNumber: form.contactNumber.trim() || undefined,
      email: form.email.trim() || undefined,
      occupation: form.occupation.trim() || undefined,
      generalNotes: form.generalNotes.trim() || undefined,
    };

    if (form.age.trim()) {
      const parsedAge = Number(form.age);
      if (!Number.isInteger(parsedAge) || parsedAge < 0 || parsedAge > 130) {
        setSubmitError('Age must be a whole number between 0 and 130.');
        return;
      }
      payload.age = parsedAge;
    } else if (isEdit) {
      payload.age = null;
    }

    if (form.dateOfBirth.trim()) {
      const dob = new Date(`${form.dateOfBirth.trim()}T00:00:00.000Z`);
      if (Number.isNaN(dob.getTime())) {
        setSubmitError('Invalid date of birth.');
        return;
      }
      payload.dateOfBirth = form.dateOfBirth.trim();
    } else if (isEdit) {
      payload.dateOfBirth = null;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await apiClient.patch(`/api/patients/${id}`, payload);
        navigate(`/doctor/patients/${id}`, { replace: true });
      } else {
        const res = await apiClient.post('/api/patients', payload);
        const createdId = res.data?.patient?.id;
        navigate(createdId ? `/doctor/patients/${createdId}` : '/doctor/patients', {
          replace: true,
        });
      }
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, 'Unable to save patient record.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DoctorLayout
      title={isEdit ? 'Edit Patient' : 'Add Patient'}
      breadcrumb={`Practitioner Workspace / Patients / ${isEdit ? 'Edit' : 'New'}`}
    >
      <VerifiedDoctorGate>
        <div className="max-w-2xl space-y-5">
          <Link
            to={isEdit && id ? `/doctor/patients/${id}` : '/doctor/patients'}
            className="inline-flex items-center gap-1.5 text-sm text-[#28654D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>

          {loading ? (
            <PageLoader message="Loading patient details..." />
          ) : loadError ? (
            <ErrorState message={loadError} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{isEdit ? 'Update Patient Profile' : 'Register New Clinic Patient'}</CardTitle>
                <CardDescription>
                  Practitioner-managed profiles remain scoped to your clinic. Patient account linking is only enabled separately via explicit consent.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#F5BDBD] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#991B1B]"
                    >
                      {submitError}
                    </div>
                  )}

                  <InputField
                    label="Full Name"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="e.g. Rohan Deshmukh"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <InputField
                      label="Age (years)"
                      type="number"
                      min={0}
                      max={130}
                      value={form.age}
                      onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
                      placeholder="34"
                    />
                    <InputField
                      label="Date of Birth"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))}
                    />
                    <div className="space-y-1.5">
                      <label htmlFor="patient-gender" className="block text-sm font-medium text-[#20332B]">
                        Gender (Optional)
                      </label>
                      <select
                        id="patient-gender"
                        value={form.gender}
                        onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                        className="w-full h-[42px] rounded-[10px] border border-[#DCE5DE] bg-white px-3 text-sm text-[#20332B] focus:border-[#28654D] focus:outline-none"
                      >
                        <option value="">Not specified</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Non-binary">Non-binary</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      label="Contact Number"
                      value={form.contactNumber}
                      onChange={(e) => setForm((f) => ({ ...f, contactNumber: e.target.value }))}
                      placeholder="+91-98000-00000"
                    />
                    <InputField
                      label="Email (Optional)"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="patient@example.com"
                    />
                  </div>

                  <InputField
                    label="Occupation (Optional)"
                    value={form.occupation}
                    onChange={(e) => setForm((f) => ({ ...f, occupation: e.target.value }))}
                    placeholder="e.g. Teacher, Software Engineer"
                  />

                  <TextareaField
                    label="General Notes (Optional)"
                    rows={3}
                    value={form.generalNotes}
                    onChange={(e) => setForm((f) => ({ ...f, generalNotes: e.target.value }))}
                    placeholder="Lifestyle summary, allergies, or baseline practitioner context..."
                  />

                  <div className="flex justify-end gap-2 pt-2">
                    <Link to={isEdit && id ? `/doctor/patients/${id}` : '/doctor/patients'}>
                      <Button type="button" variant="outline">
                        Cancel
                      </Button>
                    </Link>
                    <Button type="submit" loading={submitting}>
                      {isEdit ? 'Save Patient Changes' : 'Create Patient Record'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
