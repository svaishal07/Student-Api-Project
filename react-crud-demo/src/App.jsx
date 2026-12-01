import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  add_student,
  delete_student,
  get_students,
  update_student,
} from './services/student_api';
import StudentFormModal from './components/StudentFormModal';
import './App.css';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await get_students();
      setStudents(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesYear =
        yearFilter === 'all' || String(student.year) === yearFilter;
      if (!matchesYear) return false;
      if (!query) return true;
      return (
        student.name?.toLowerCase().includes(query) ||
        student.course?.toLowerCase().includes(query)
      );
    });
  }, [students, search, yearFilter]);

  const openAddModal = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setConfirmDeleteId(null);
    setEditingStudent(student);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingStudent(null);
  };

  const handleSaveStudent = async (formData) => {
    setSubmitting(true);
    try {
      if (editingStudent) {
        const result = await update_student(editingStudent._id, formData);
        const updated = result?.data;
        if (updated) {
          setStudents((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          );
        } else {
          await fetchStudents();
        }
      } else {
        const result = await add_student(formData);
        const created = result?.data;
        if (created) {
          setStudents((prev) => [...prev, created]);
        } else {
          await fetchStudents();
        }
      }
      setModalOpen(false);
      setEditingStudent(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    setError('');
    try {
      await delete_student(id);
      setStudents((prev) => prev.filter((item) => item._id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.message || 'Failed to delete student.');
    } finally {
      setDeletingId(null);
    }
  };

  const hasFilters = search.trim() !== '' || yearFilter !== 'all';

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Students</h1>
          <p className="subtitle">
            {loading
              ? 'Loading records...'
              : `${students.length} ${students.length === 1 ? 'student' : 'students'}`}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          Add student
        </button>
      </header>

      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or course"
          aria-label="Search students by name or course"
        />
        <div className="toolbar-right">
          <select
            className="filter-select"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter by year"
          >
            <option value="all">All years</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchStudents}
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="notice notice-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-text" onClick={fetchStudents}>
            Retry
          </button>
        </div>
      )}

      <main className="panel">
        {loading ? (
          <div className="empty-state">Loading students...</div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <p>No students added yet.</p>
            <button type="button" className="btn btn-secondary" onClick={openAddModal}>
              Add first student
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="empty-state">
            <p>No students match your current search.</p>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('');
                  setYearFilter('all');
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="students-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>Added</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const isConfirming = confirmDeleteId === student._id;
                  const isDeleting = deletingId === student._id;

                  return (
                    <tr key={student._id}>
                      <td>
                        <div className="student-cell">
                          {student.profile_image ? (
                            <img
                              src={student.profile_image}
                              alt={student.name}
                              className="avatar"
                            />
                          ) : (
                            <div className="avatar avatar-empty" aria-hidden="true">
                              {getInitials(student.name)}
                            </div>
                          )}
                          <span className="student-name">{student.name}</span>
                        </div>
                      </td>
                      <td>{student.course}</td>
                      <td className="num-cell">Year {student.year}</td>
                      <td className="muted-cell">{formatDate(student.createdAt)}</td>
                      <td className="col-actions">
                        {isConfirming ? (
                          <div className="action-group">
                            <button
                              type="button"
                              className="btn-text btn-danger"
                              onClick={() => handleDelete(student._id)}
                              disabled={isDeleting}
                            >
                              {isDeleting ? 'Removing...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              className="btn-text"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={isDeleting}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="action-group">
                            <button
                              type="button"
                              className="btn-text"
                              onClick={() => openEditModal(student)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-text btn-danger"
                              onClick={() => setConfirmDeleteId(student._id)}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {modalOpen && (
        <StudentFormModal
          student={editingStudent}
          onClose={closeModal}
          onSubmit={handleSaveStudent}
          submitting={submitting}
        />
      )}
    </div>
  );
}

export default App;
