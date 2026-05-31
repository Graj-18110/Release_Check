import React, { useState } from 'react';
import { Search, Filter, Calendar, CheckCircle, Flame, Clock, Eye, Trash2, Plus } from 'lucide-react';

const ReleaseList = ({ releases, onViewRelease, onDeleteRelease, onCreateClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');


  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };


  const filteredReleases = releases.filter((release) => {
    const matchesSearch =
      release.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (release.additional_info && release.additional_info.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' ||
      release.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'done':
        return <CheckCircle size={14} className="status-icon" />;
      case 'ongoing':
        return <Flame size={14} className="status-icon" />;
      default:
        return <Clock size={14} className="status-icon" />;
    }
  };

  return (
    <div className="releases-list-page">
      {}
      <div className="branding-header">
        <h1>ReleaseCheck</h1>
        <p className="branding-subtitle">Your all-in-one release checklist tool</p>
      </div>

      {}
      <div className="table-card glass-panel">
        <div className="table-card-header">
          <div className="table-filters-group">
            <span className="table-title-text">All releases</span>

            <div className="search-box table-search">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder="Search releases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-box table-filter">
              <Filter size={15} className="filter-icon" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter status"
              >
                <option value="all">All Statuses</option>
                <option value="planned">Planned</option>
                <option value="ongoing">Ongoing</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <button className="btn btn-primary" onClick={onCreateClick}>
            <Plus size={16} />
            <span>New release</span>
          </button>
        </div>

        {}
        <div className="table-responsive-wrapper">
          {filteredReleases.length === 0 ? (
            <div className="empty-table-state">
              <p>No releases found</p>
              <span>Try adjusting your search filters or create a new release above.</span>
            </div>
          ) : (
            <table className="releases-table">
              <thead>
                <tr>
                  <th>Release</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ width: '100px' }}></th>
                  <th style={{ width: '100px' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredReleases.map((release) => {
                  const completedCount = release.completed_steps ? release.completed_steps.length : 0;
                  const isOverdue = new Date() > new Date(release.date) && release.status !== 'done';

                  return (
                    <tr key={release.id}>
                      <td className="cell-release-name">
                        <span className="table-release-name-text">{release.name}</span>
                        {isOverdue && <span className="overdue-tag inline-overdue">Overdue</span>}
                      </td>
                      <td className={`cell-release-date ${isOverdue ? 'overdue-date' : ''}`}>
                        {formatDate(release.date)}
                      </td>
                      <td>
                        <span className={`status-badge badge-${release.status}`}>
                          {getStatusIcon(release.status)}
                          <span>{release.status}</span>
                        </span>
                      </td>
                      <td className="cell-action">
                        <button className="table-action-btn view-btn" onClick={() => onViewRelease(release.id)}>
                          <span>View</span>
                          <Eye size={14} />
                        </button>
                      </td>
                      <td className="cell-action">
                        <button className="table-action-btn delete-btn" onClick={(e) => { e.stopPropagation(); onDeleteRelease(release.id); }}>
                          <span>Delete</span>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReleaseList;
