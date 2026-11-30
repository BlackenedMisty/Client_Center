'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type FormField = {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
};

const FIELDS: FormField[] = [
  { name: 'name', label: 'Client name', placeholder: 'Acme Corp', required: true },
  { name: 'projectName', label: 'Project name', placeholder: 'Acme Portal', required: true },
  { name: 'projectPath', label: 'Project path', placeholder: '/opt/dev/acme', required: true },
  { name: 'description', label: 'Description', placeholder: 'Short description' },
  { name: 'websiteUrl', label: 'Website URL', placeholder: 'https://example.com', type: 'url' },
  { name: 'contactEmail', label: 'Contact email', placeholder: 'ops@example.com', type: 'email' },
  { name: 'contactPhone', label: 'Contact phone', placeholder: '+1 555 0100' },
];

export default function AddClientButton() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    if (isSubmitting) return;
    setIsOpen(false);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current) return;

    setIsSubmitting(true);
    setError(null);

    const data = new FormData(formRef.current);
    const payload = {
      name: data.get('name'),
      projectName: data.get('projectName'),
      projectPath: data.get('projectPath'),
      description: data.get('description') || undefined,
      websiteUrl: data.get('websiteUrl') || undefined,
      contactEmail: data.get('contactEmail') || undefined,
      contactPhone: data.get('contactPhone') || undefined,
      status: data.get('status') || 'active',
    };

    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? 'Failed to create client');
        return;
      }

      formRef.current.reset();
      setIsOpen(false);
      router.refresh();
    } catch {
      setError('Network error - could not reach the server');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
      >
        + Add Client
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-client-title"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="add-client-title" className="text-xl font-semibold text-gray-900 mb-4">
              Add Client
            </h2>

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
              {FIELDS.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={`client-${field.name}`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {field.label}
                    {field.required && <span className="text-red-600"> *</span>}
                  </label>
                  <input
                    id={`client-${field.name}`}
                    name={field.name}
                    type={field.type ?? 'text'}
                    placeholder={field.placeholder}
                    required={field.required}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              ))}

              <div>
                <label htmlFor="client-status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  id="client-status"
                  name="status"
                  defaultValue="active"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {error && (
                <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={close}
                  disabled={isSubmitting}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
