"use client";

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AttendanceGroup, ParticipantProfile } from '@/lib/types';
import { LoadingSpinner, EmptyState } from '@/components/EmptyState';
import { Modal } from '@/components/Modal';
import {
  Users,
  Search,
  Phone,
  UserPlus,
  Upload,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';

interface CreatedCredential {
  full_name: string;
  email: string;
  temporary_password: string;
  group_name?: string | null;
}

export default function ParticipantsDirectoryPage() {
  const [participants, setParticipants] = useState<ParticipantProfile[]>([]);
  const [groups, setGroups] = useState<AttendanceGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Single student modal
  const [addOpen, setAddOpen] = useState(false);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    identifier: '',
    department: '',
    group_id: '',
    password: '',
  });

  // Bulk import modal
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkGroupId, setBulkGroupId] = useState('');
  const [bulkText, setBulkText] = useState('');

  // Credentials summary modal
  const [createdList, setCreatedList] = useState<CreatedCredential[]>([]);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  useEffect(() => {
    fetchParticipants();
    fetchGroups();
  }, []);

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const res: any = await api.get('/participants/taker-list/');
      const list = res.results || res.data || res;
      setParticipants(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    try {
      const res: any = await api.get('/groups/');
      const list = res.results || res.data || res;
      setGroups(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddSubmitting(true);
    try {
      const res: any = await api.post('/participants/taker-create/', studentForm);
      const created = res.data;
      setAddOpen(false);
      setStudentForm({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        identifier: '',
        department: '',
        group_id: '',
        password: '',
      });
      if (created) {
        setCreatedList([created]);
      }
      fetchParticipants();
    } catch (err: any) {
      setAddError(err.message || 'Failed to create student account.');
    } finally {
      setAddSubmitting(false);
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError(null);

    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setBulkError('Paste at least one student row.');
      return;
    }

    const students = lines.map((line) => {
      const [first_name = '', last_name = '', email = '', identifier = '', phone_number = '', password = ''] =
        line.split(',').map((s) => s.trim());
      return { first_name, last_name, email, identifier, phone_number, password };
    });

    setBulkSubmitting(true);
    try {
      const res: any = await api.post('/participants/taker-bulk-create/', {
        group_id: bulkGroupId || undefined,
        students,
      });
      const created = res.data?.created || [];
      setBulkOpen(false);
      setBulkText('');
      if (created.length > 0) {
        setCreatedList(created);
      }
      fetchParticipants();
    } catch (err: any) {
      setBulkError(err.message || 'Bulk import failed.');
    } finally {
      setBulkSubmitting(false);
    }
  };

  const copyCredentials = (item: CreatedCredential) => {
    const text = `Email: ${item.email}\nTemporary Password: ${item.temporary_password}`;
    navigator.clipboard.writeText(text);
    setCopiedEmail(item.email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const filtered = participants.filter((p) =>
    p.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.identifier?.toLowerCase().includes(search.toLowerCase()) ||
    p.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Participants Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            View enrolled students or add student accounts directly with temporary login credentials
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setBulkError(null);
              setBulkOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={() => {
              setAddError(null);
              setAddOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Created Credentials Banner */}
      {createdList.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Student Login Credentials Ready ({createdList.length})</span>
            </div>
            <button
              onClick={() => setCreatedList([])}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
          <p className="text-xs text-emerald-700">
            Share these credentials with your student(s). They can log in immediately and will be prompted to change their temporary password.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {createdList.map((item) => (
              <div
                key={item.email}
                className="bg-white rounded-xl border border-emerald-200 p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{item.full_name}</div>
                  <div className="text-slate-600 truncate font-mono text-[11px]">{item.email}</div>
                  <div className="text-emerald-700 font-mono text-[11px] mt-0.5">
                    Pass: <strong>{item.temporary_password}</strong>
                  </div>
                </div>
                <button
                  onClick={() => copyCredentials(item)}
                  className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 shrink-0"
                  title="Copy credentials"
                >
                  {copiedEmail === item.email ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, student ID, department, or email..."
          className="w-full text-xs text-slate-800 placeholder-slate-400 bg-transparent outline-none"
        />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading participants..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-8 h-8" />}
          title="No Participants Found"
          description="Add students directly using 'Add Student', or let them self-register using your group code."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Participant</th>
                  <th className="px-6 py-3.5">Student / Badge ID</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Contact</th>
                  <th className="px-6 py-3.5">Gender</th>
                  <th className="px-6 py-3.5">NFC Card UID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{item.user?.full_name}</div>
                      <div className="text-[11px] text-slate-500">{item.user?.email}</div>
                    </td>

                    <td className="px-6 py-4 font-mono font-semibold text-slate-800">
                      {item.identifier || <span className="text-slate-400 font-normal">Not Set</span>}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {item.department || <span className="text-slate-400">Not Set</span>}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.user?.phone_number || 'N/A'}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 capitalize text-slate-700">
                      {item.gender?.replace('_', ' ')}
                    </td>

                    <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                      {item.nfc_card_uid ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {item.nfc_card_uid}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Single Add Student Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Student Account" maxWidth="lg">
        {addError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{addError}</span>
          </div>
        )}
        <form onSubmit={handleCreateStudent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">First Name *</label>
              <input
                type="text"
                required
                value={studentForm.first_name}
                onChange={(e) => setStudentForm({ ...studentForm, first_name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name *</label>
              <input
                type="text"
                required
                value={studentForm.last_name}
                onChange={(e) => setStudentForm({ ...studentForm, last_name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={studentForm.email}
                onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student / Badge ID</label>
              <input
                type="text"
                value={studentForm.identifier}
                onChange={(e) => setStudentForm({ ...studentForm, identifier: e.target.value })}
                placeholder="e.g. UGR/1234/16"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={studentForm.phone_number}
                onChange={(e) => setStudentForm({ ...studentForm, phone_number: e.target.value })}
                placeholder="+251..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={studentForm.department}
                onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                placeholder="e.g. Computer Science"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Enroll in Group</label>
              <select
                value={studentForm.group_id}
                onChange={(e) => setStudentForm({ ...studentForm, group_id: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none bg-white focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Select Group (Recommended) --</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.unique_code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Password <span className="text-slate-400 font-normal">(Optional — auto-generates)</span>
              </label>
              <input
                type="text"
                value={studentForm.password}
                onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                placeholder="Leave blank to auto-generate"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addSubmitting}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              {addSubmitting ? 'Creating...' : 'Create Student Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Import Modal */}
      <Modal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Import Students" maxWidth="lg">
        {bulkError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{bulkError}</span>
          </div>
        )}
        <form onSubmit={handleBulkImport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Enroll All in Group</label>
            <select
              value={bulkGroupId}
              onChange={(e) => setBulkGroupId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none bg-white focus:ring-2 focus:ring-brand-500"
            >
              <option value="">-- Select Group (Recommended) --</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.unique_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Paste Student Rows (One per line)
            </label>
            <p className="text-[11px] text-slate-500 mb-2">
              Format: <code className="bg-slate-100 px-1 rounded">first_name, last_name, email, student_id, phone, password</code> (last 3 optional)
            </p>
            <textarea
              rows={6}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"Abebe, Bikila, abebe@school.edu, UGR/001, +251911000001\nTigist, Alemu, tigist@school.edu, UGR/002"}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={bulkSubmitting}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              {bulkSubmitting ? 'Importing...' : 'Create Accounts'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
