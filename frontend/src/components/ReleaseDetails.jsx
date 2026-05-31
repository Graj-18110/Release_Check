import React, { useState, useEffect } from 'react';
import { Calendar, FileText, CheckCircle2, Circle, AlertCircle, Trash2, Check, ArrowLeft } from 'lucide-react';

const STEPS_CONFIG = [
  { id: 'code_freeze', label: 'Code Freeze & Branch Cut', desc: 'All planned features merged; staging branch cut and locked.' },
  { id: 'unit_tests', label: 'Unit & Integration Tests Run', desc: 'Run the complete test suite on the release branch; verify all green.' },
  { id: 'db_migration', label: 'Database Schema Migration Applied', desc: 'Review, test, and apply migration scripts to staging/production.' },
  { id: 'smoke_tests', label: 'Staging Deploy & QA Smoke Tests', desc: 'Deploy to staging cluster; run standard QA verify checks.' },
  { id: 'security_scan', label: 'Security & Vulnerability Scan Completed', desc: 'Execute container, codebase, and dependency vulnerability scans.' },
  { id: 'release_notes', label: 'Documentation & Release Notes Updated', desc: 'Generate changelogs, update release documents, notify product teams.' },
  { id: 'prod_deploy', label: 'Production Server Deployment', desc: 'Deploy release builds to prod cluster using rolling update strategy.' },
  { id: 'post_verification', label: 'Post-Deployment Live Verification', desc: 'Run automated active monitoring health check tests in live production.' }
];


const formatToDatetimeLocal = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const tzoffset = date.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(date - tzoffset)).toISOString().slice(0, 16);
  return localISOTime;
};

const ReleaseDetails = ({ release, onStepToggle, onUpdateRelease, onDeleteRelease, onBack }) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);


  useEffect(() => {
    if (release) {
      setName(release.name);
      setDate(formatToDatetimeLocal(release.date));
      setNotes(release.additional_info || '');
      setShowDeleteConfirm(false);
    }
  }, [release]);

  if (!release) {
    return (
      <div className="empty-details glass-panel">
        <AlertCircle size={40} className="empty-icon" />
        <h2>No Release Selected</h2>
        <p>Go back to all releases and select a pipeline card to begin editing checklist milestones.</p>
        <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={onBack}>
          <ArrowLeft size={16} />
          <span>All Releases</span>
        </button>
      </div>
    );
  }

  const completedSteps = release.completed_steps || [];
  const completedCount = completedSteps.length;

  const progressPercent = Math.round((completedCount / STEPS_CONFIG.length) * 100);
  const isOverdue = new Date() > new Date(release.date) && release.status !== 'done';


  const hasChanges =
    name !== release.name ||
    date !== formatToDatetimeLocal(release.date) ||
    notes !== (release.additional_info || '');


  const handleSave = async (e) => {
    e.preventDefault();
    if (!hasChanges) return;

    if (!name.trim()) {
      alert('Release name cannot be empty.');
      return;
    }
    if (!date) {
      alert('Release target date cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      await onUpdateRelease(release.id, {
        name: name.trim(),
        date: new Date(date).toISOString(),
        additional_info: notes.trim() || null
      });
      console.log('Saved successfully');
    } catch (err) {
      alert('Failed to save release: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDeleteRelease(release.id);
    } catch (err) {
      alert('Failed to delete release: ' + err.message);
      setIsDeleting(false);
    }
  };

  return (
    <div className="release-details-page">
      {}
      <div className="branding-header">
        <h1>ReleaseCheck</h1>
        <p className="branding-subtitle">Your all-in-one release checklist tool</p>
      </div>

      {}
      <main className="release-details-container glass-panel">

        {}
        <div className="details-header-row">
          <div className="breadcrumbs">
            <span className="breadcrumb-link" onClick={onBack}>All releases</span>
            <span className="breadcrumb-separator"> &gt; </span>
            <span className="breadcrumb-active">{release.name}</span>
            {isOverdue && <span className="overdue-tag details-overdue-badge">Overdue</span>}
          </div>

          <div className="details-actions">
            {!showDeleteConfirm ? (
              <button className="btn btn-danger" onClick={() => setShowDeleteConfirm(true)}>
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            ) : (
              <div className="delete-confirm-group">
                <span>Are you sure?</span>
                <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {}
        <div className="details-progress-section" style={{ padding: '0 2rem' }}>
          <div className="progress-label-row">
            <span>Cheklist Milestones Progress</span>
            <span>{completedCount} of {STEPS_CONFIG.length} completed ({progressPercent}%)</span>
          </div>
          <div className="progress-bar-container large">
            <div
              className={`progress-bar-fill ${isOverdue ? 'progress-fill-overdue' : `progress-fill-${release.status}`}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSave} className="details-form-body">
          {}
          <div className="form-row-grid">
            <div className="form-group edit-field-group">
              <label htmlFor="edit-release-name">Release</label>
              <input
                id="edit-release-name"
                type="text"
                placeholder="e.g. Version 1.0.1"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isSaving}
              />
            </div>

            <div className="form-group edit-field-group">
              <label htmlFor="edit-release-date">Date</label>
              <input
                id="edit-release-date"
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                disabled={isSaving}
              />
            </div>
          </div>

          {}
          <div className="checklist-section">
            <div className="checklist-grid-list">
              {STEPS_CONFIG.map((step) => {
                const isCompleted = completedSteps.includes(step.id);

                return (
                  <div
                    key={step.id}
                    className={`step-card horizontal-step ${isCompleted ? 'completed' : ''}`}
                    onClick={() => onStepToggle(release.id, step.id)}
                  >
                    <div className="step-card-checkbox">
                      {isCompleted ? (
                        <CheckCircle2 className="checkbox-icon checked" size={20} />
                      ) : (
                        <Circle className="checkbox-icon unchecked" size={20} />
                      )}
                    </div>
                    <span className="step-label">{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {}
          <div className="notes-section detail-notes">
            <div className="notes-header">
              <div className="notes-title">
                <FileText size={15} />
                <h3>Additional remarks / tasks</h3>
              </div>
            </div>

            <textarea
              className={`notes-textarea ${notes !== (release.additional_info || '') ? 'notes-dirty' : ''}`}
              placeholder="Please enter any other important notes for the release..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isSaving}
              maxLength={5000}
            />
          </div>

          {}
          <div className="details-form-actions">
            <button
              type="submit"
              className="btn btn-primary btn-save-action"
              disabled={!hasChanges || isSaving}
            >
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
              <Check size={16} />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default ReleaseDetails;
export { STEPS_CONFIG };
