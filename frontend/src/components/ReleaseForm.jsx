import React, { useState } from 'react';
import { X, Calendar, FileText, Info } from 'lucide-react';

const ReleaseForm = ({ isOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('');

  const getDefaultDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    date.setHours(12, 0, 0, 0);


    const tzoffset = date.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(date - tzoffset)).toISOString().slice(0, 16);
    return localISOTime;
  };

  const [date, setDate] = useState(getDefaultDate());
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Release name is required');
      return;
    }
    if (!date) {
      setError('Release due date is required');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        date: new Date(date).toISOString(),
        additional_info: additionalInfo.trim() || null
      });

      setName('');
      setDate(getDefaultDate());
      setAdditionalInfo('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create release. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Release</h2>
          <button className="btn-close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="form-error">
              <Info size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="release-name">Release Name <span className="required">*</span></label>
            <input
              id="release-name"
              type="text"
              placeholder="e.g., v1.0.0-stable or Major Upgrade Q2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={255}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="release-date">Due Date & Time <span className="required">*</span></label>
            <div className="input-with-icon">
              <Calendar className="input-icon" size={16} />
              <input
                id="release-date"
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="release-info">Additional Information <span className="text-muted">(Optional)</span></label>
            <div className="textarea-with-icon">
              <FileText className="textarea-icon" size={16} />
              <textarea
                id="release-info"
                placeholder="List release goals, scope, deployment environments, or team contact info..."
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                rows={4}
                maxLength={2000}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Release'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReleaseForm;
