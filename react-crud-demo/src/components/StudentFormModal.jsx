import { useEffect, useState } from 'react';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

function StudentFormModal({ student, onClose, onSubmit, submitting }) {
  const isEditing = Boolean(student);

  const [name, setName] = useState(student?.name ?? '');
  const [course, setCourse] = useState(student?.course ?? '');
  const [year, setYear] = useState(student?.year ? String(student.year) : '1');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setFormError('');

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError('Please select a JPG, PNG, GIF, or WebP image.');
      event.target.value = '';
      setImageFile(null);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFormError('Image must be 2 MB or smaller.');
      event.target.value = '';
      setImageFile(null);
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const trimmedCourse = course.trim();
    const parsedYear = Number(year);

    if (trimmedName.length < 2) {
      setFormError('Name must be at least 2 characters.');
      return;
    }

    if (!trimmedCourse) {
      setFormError('Course is required.');
      return;
    }

    if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 4) {
      setFormError('Year must be between 1 and 4.');
      return;
    }

    const formData = new FormData();
    formData.append('name', trimmedName);
    formData.append('course', trimmedCourse);
    formData.append('year', String(parsedYear));
    if (imageFile) {
      formData.append('profile_image', imageFile);
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setFormError(err.message || 'Could not save student.');
    }
  };

  const activePhoto = previewUrl || student?.profile_image || '';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="student-form-title">{isEditing ? 'Edit student' : 'Add student'}</h2>
          <button
            type="button"
            className="btn-text"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="student-form" noValidate>
          {formError && (
            <div className="notice notice-error" role="alert">
              {formError}
            </div>
          )}

          <div className="field">
            <label htmlFor="student-name">Name</label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Rao"
              autoFocus
              disabled={submitting}
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="student-course">Course</label>
              <input
                id="student-course"
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g. Computer Science"
                disabled={submitting}
                required
              />
            </div>

            <div className="field field-year">
              <label htmlFor="student-year">Year</label>
              <select
                id="student-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                disabled={submitting}
              >
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="student-photo">Profile photo</label>
            <div className="photo-input-row">
              {activePhoto ? (
                <img src={activePhoto} alt="" className="avatar avatar-lg" />
              ) : (
                <div className="avatar avatar-lg avatar-empty" aria-hidden="true">
                  {(name.trim()[0] || '?').toUpperCase()}
                </div>
              )}
              <div className="photo-controls">
                <input
                  id="student-photo"
                  type="file"
                  accept=".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleFileChange}
                  disabled={submitting}
                />
                <p className="field-hint">
                  Optional. JPG, PNG, GIF, or WebP up to 2 MB.
                </p>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentFormModal;
