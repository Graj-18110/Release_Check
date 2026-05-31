import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ReleaseList from './components/ReleaseList';
import ReleaseDetails from './components/ReleaseDetails';
import ReleaseForm from './components/ReleaseForm';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import './App.css';

const App = () => {
  const [releases, setReleases] = useState([]);
  const [selectedReleaseId, setSelectedReleaseId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);


  const [view, setView] = useState('list');


  const fetchReleases = async (autoSelect = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/releases');
      if (!response.ok) {
        throw new Error(`Failed to load releases: ${response.statusText}`);
      }
      const data = await response.json();
      setReleases(data);


      if (data.length > 0 && (!selectedReleaseId || autoSelect)) {
        setSelectedReleaseId(data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the API. Make sure the backend server is running and MySQL is active.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReleases(true);
  }, []);


  const selectedRelease = releases.find((r) => r.id === selectedReleaseId) || null;


  const handleViewRelease = (id) => {
    setSelectedReleaseId(id);
    setView('details');
  };


  const handleCreateRelease = async (releaseData) => {
    const response = await fetch('/api/releases', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(releaseData),
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to create release');
    }

    const newRelease = await response.json();


    setReleases((prev) => [newRelease, ...prev]);
    setSelectedReleaseId(newRelease.id);
    setView('details');
  };


  const handleStepToggle = async (releaseId, stepId) => {

    const targetRelease = releases.find((r) => r.id === releaseId);
    if (!targetRelease) return;

    const currentCompleted = targetRelease.completed_steps || [];


    let newCompleted;
    if (currentCompleted.includes(stepId)) {
      newCompleted = currentCompleted.filter((id) => id !== stepId);
    } else {
      newCompleted = [...currentCompleted, stepId];
    }


    const getStatus = (steps) => {
      if (steps.length === 0) return 'planned';
      if (steps.length >= 8) return 'done';
      return 'ongoing';
    };


    const originalReleases = [...releases];


    setReleases((prevReleases) =>
      prevReleases.map((r) => {
        if (r.id === releaseId) {
          return {
            ...r,
            completed_steps: newCompleted,
            status: getStatus(newCompleted),
          };
        }
        return r;
      })
    );


    try {
      const response = await fetch(`/api/releases/${releaseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed_steps: newCompleted }),
      });

      if (!response.ok) {
        throw new Error('API server rejected the toggle request.');
      }

      const updatedRelease = await response.json();


      setReleases((prevReleases) =>
        prevReleases.map((r) => (r.id === releaseId ? updatedRelease : r))
      );
    } catch (err) {
      console.error('Optimistic update failed, rolling back:', err);
      setError('Failed to update step: Server connection failed. Rolling back change.');
      setReleases(originalReleases);
    }
  };


  const handleUpdateRelease = async (releaseId, releaseData) => {
    const response = await fetch(`/api/releases/${releaseId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(releaseData),
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to save release details');
    }

    const updatedRelease = await response.json();


    setReleases((prev) =>
      prev.map((r) => (r.id === releaseId ? updatedRelease : r))
    );
  };


  const handleDeleteRelease = async (releaseId) => {
    const response = await fetch(`/api/releases/${releaseId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to delete release');
    }


    const updatedReleases = releases.filter((r) => r.id !== releaseId);
    setReleases(updatedReleases);

    if (updatedReleases.length > 0) {
      setSelectedReleaseId(updatedReleases[0].id);
    } else {
      setSelectedReleaseId(null);
    }

    setView('list');
  };

  return (
    <div className="app-layout">
      {}
      <div className="workspace-container">
        {error && (
          <div className="global-error-banner">
            <div className="error-message">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
            <button className="btn-refresh" onClick={() => fetchReleases(false)}>
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {isLoading && releases.length === 0 ? (
          <div className="loading-container">
            <div className="spinner" />
            <p>Syncing pipeline releases...</p>
          </div>
        ) : (
          <div className="workspace-panels-full">
            {view === 'list' ? (
              <ReleaseList
                releases={releases}
                onViewRelease={handleViewRelease}
                onDeleteRelease={handleDeleteRelease}
                onCreateClick={() => setIsFormOpen(true)}
              />
            ) : (
              <ReleaseDetails
                release={selectedRelease}
                onStepToggle={handleStepToggle}
                onUpdateRelease={handleUpdateRelease}
                onDeleteRelease={handleDeleteRelease}
                onBack={() => setView('list')}
              />
            )}
          </div>
        )}
      </div>

      {}
      <ReleaseForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateRelease}
      />
    </div>
  );
};

export default App;
