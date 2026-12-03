import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import { useReferral } from '../../context/ReferralContext';
import type { Hospital } from '../../types';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Phone,
  Mail,
  X,
  CheckCircle2,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Activity,
  Power,
  PowerOff,
  Trash2
} from 'lucide-react';

export const ManageHospitals: React.FC = () => {
  const { hospitalsList, users, registerHospital, toggleHospitalStatus, deleteHospital } = useAuth();
  const { referrals, logActivity } = useReferral();

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [hospitalToDelete, setHospitalToDelete] = useState<Hospital | null>(null);
  const [busyHospitalId, setBusyHospitalId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add Hospital Form State
  const [hospName, setHospName] = useState('');
  const [hospEmail, setHospEmail] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<{
    name: string;
    email: string;
    password: string;
  } | null>(null);

  const filteredHospitals = hospitalsList.filter((h) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      (h.location || '').toLowerCase().includes(q) ||
      (h.email || '').toLowerCase().includes(q) ||
      (h.contactNumber || '').toLowerCase().includes(q)
    );
  });

  const hospitalAccountCount = users.filter((u) => u.role === 'HOSPITAL').length;
  const activeHospitalsCount = hospitalsList.filter((h) => h.isActive !== false).length;
  const deactivatedHospitalsCount = hospitalsList.length - activeHospitalsCount;
  const activeReferralsCount = referrals.filter(
    (r) => r.status === 'APPROVED_FORWARDED' || r.status === 'ACCEPTED' || r.status === 'BILL_SUBMITTED'
  ).length;

  const handleToggleStatus = async (hospital: Hospital) => {
    const nextActive = hospital.isActive === false;
    setBusyHospitalId(hospital.id);
    setActionFeedback(null);
    const res = await toggleHospitalStatus(hospital.id, nextActive);
    setBusyHospitalId(null);

    if (res.success) {
      logActivity(
        'REGISTER_USER',
        `${nextActive ? 'Activated' : 'Deactivated'} partner hospital: ${hospital.name} (${hospital.id}).`
      );
      setSelectedHospital((prev) =>
        prev && prev.id === hospital.id ? { ...prev, isActive: nextActive } : prev
      );
      setActionFeedback({
        type: 'success',
        text: `${hospital.name} has been ${nextActive ? 'activated' : 'deactivated'}.`
      });
    } else {
      setActionFeedback({ type: 'error', text: res.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!hospitalToDelete) return;
    const target = hospitalToDelete;
    setBusyHospitalId(target.id);
    setActionFeedback(null);
    const res = await deleteHospital(target.id);
    setBusyHospitalId(null);
    setHospitalToDelete(null);

    if (res.success) {
      logActivity(
        'REGISTER_USER',
        `Deleted partner hospital: ${target.name} (${target.email || target.id}).`
      );
      setSelectedHospital((prev) => (prev && prev.id === target.id ? null : prev));
      setActionFeedback({
        type: 'success',
        text: `${target.name} and its portal login have been deleted.`
      });
    } else {
      setActionFeedback({ type: 'error', text: res.message });
    }
  };

  const getHospitalInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'HS';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  };

  const getReferralCountForHospital = (hospitalId: string) =>
    referrals.filter((r) => r.hospitalId === hospitalId).length;

  const handleOpenAdd = () => {
    setHospName('');
    setHospEmail('');
    setLocation('');
    setContact('');
    setPassword('');
    setError(null);
    setSuccessMsg(null);
    setShowPassword(false);
    setShowAddModal(true);
  };

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let generated = 'CBN-';
    for (let i = 0; i < 6; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generated);
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospName.trim() || !hospEmail.trim() || !location.trim() || !contact.trim() || !password) {
      setError('Please fill in all required hospital details.');
      return;
    }
    if (password.length < 6) {
      setError('Portal password must be at least 6 characters.');
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    const res = await registerHospital(
      hospName.trim(),
      hospEmail.trim(),
      location.trim(),
      contact.trim(),
      password
    );

    setLoading(false);

    if (res.success) {
      logActivity(
        'REGISTER_USER',
        `Registered new partner hospital: ${hospName.trim()} (${hospEmail.trim().toLowerCase()}).`
      );
      setSuccessMsg({
        name: hospName.trim(),
        email: hospEmail.trim().toLowerCase(),
        password
      });
      setHospName('');
      setHospEmail('');
      setLocation('');
      setContact('');
      setPassword('');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="mh-page animate-fade-in">
      {/* Top Header Row */}
      <header className="mh-header">
        <div className="mh-header-text">
          <h2 className="mh-title">Partner Hospitals</h2>
          <p className="mh-subtitle">
            Manage accredited medical facilities and clinical portal accounts for CBN referrals.
          </p>
        </div>

        <div className="mh-header-actions">
          <div className="mh-search-box">
            <Search size={15} className="mh-search-icon" />
            <input
              type="text"
              placeholder="Search hospital, location, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mh-search-input"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="mh-search-clear"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button type="button" onClick={handleOpenAdd} className="mh-add-btn">
            <Plus size={16} />
            <span>Add Hospital</span>
          </button>
        </div>
      </header>

      {/* 3-Column Metrics Row */}
      <section className="mh-metrics-grid" aria-label="Hospital network summary">
        <div className="mh-metric-card">
          <div className="mh-metric-icon mh-icon-primary">
            <Building2 size={21} />
          </div>
          <div className="mh-metric-body">
            <span className="mh-metric-label">Accredited Hospitals</span>
            <strong className="mh-metric-value">{hospitalsList.length}</strong>
            <span className="mh-metric-hint">
              {deactivatedHospitalsCount > 0
                ? `${activeHospitalsCount} active • ${deactivatedHospitalsCount} deactivated`
                : 'Available on referral forms'}
            </span>
          </div>
        </div>

        <div className="mh-metric-card">
          <div className="mh-metric-icon mh-icon-success">
            <ShieldCheck size={21} />
          </div>
          <div className="mh-metric-body">
            <span className="mh-metric-label">Portal Accounts</span>
            <strong className="mh-metric-value">{hospitalAccountCount}</strong>
            <span className="mh-metric-hint">Active clinical logins</span>
          </div>
        </div>

        <div className="mh-metric-card">
          <div className="mh-metric-icon mh-icon-info">
            <Activity size={21} />
          </div>
          <div className="mh-metric-body">
            <span className="mh-metric-label">Active Hospital Cases</span>
            <strong className="mh-metric-value">{activeReferralsCount}</strong>
            <span className="mh-metric-hint">Currently in care or billing</span>
          </div>
        </div>
      </section>

      {/* Directory Panel */}
      {actionFeedback && (
        <div
          className={`mh-alert ${
            actionFeedback.type === 'success' ? 'mh-alert-success' : 'mh-alert-danger'
          }`}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
            {actionFeedback.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            {actionFeedback.text}
          </span>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="mh-modal-close"
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="mh-directory-card">
        <div className="mh-directory-toolbar">
          <div className="mh-directory-heading">
            <h3 className="mh-directory-title">Hospital Directory</h3>
            <span className="mh-count-pill">
              {filteredHospitals.length} {filteredHospitals.length === 1 ? 'facility' : 'facilities'}
            </span>
          </div>
          {search && (
            <button type="button" onClick={() => setSearch('')} className="mh-clear-link">
              Clear filter
            </button>
          )}
        </div>

        {filteredHospitals.length === 0 ? (
          <div className="mh-empty-state">
            <div className="mh-empty-icon">
              <Building2 size={26} />
            </div>
            <h4 className="mh-empty-title">
              {search ? 'No matching hospitals found' : 'No partner hospitals registered yet'}
            </h4>
            <p className="mh-empty-desc">
              {search
                ? 'No facilities matched your search query. Try a different hospital name, location, or email.'
                : 'Add accredited hospitals so staff and retirees can select them when submitting medical referral requests.'}
            </p>
            {!search && (
              <button type="button" onClick={handleOpenAdd} className="mh-add-btn mh-empty-cta">
                <Plus size={15} />
                <span>Add First Hospital</span>
              </button>
            )}
          </div>
        ) : (
          <div className="mh-table-scroll">
            <table className="mh-table">
              <thead>
                <tr>
                  <th style={{ width: '34%' }}>Hospital</th>
                  <th style={{ width: '28%' }}>Contact</th>
                  <th style={{ width: '10%', textAlign: 'center' }}>Referrals</th>
                  <th style={{ width: '12%' }}>Status</th>
                  <th style={{ width: '16%', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHospitals.map((hospital) => {
                  const refCount = getReferralCountForHospital(hospital.id);
                  const isActive = hospital.isActive !== false;
                  const isBusy = busyHospitalId === hospital.id;
                  return (
                    <tr
                      key={hospital.id}
                      onClick={() => setSelectedHospital(hospital)}
                      className="mh-clickable-row"
                      style={{ opacity: isActive ? 1 : 0.72 }}
                    >
                      <td>
                        <div className="mh-hosp-cell">
                          <div className="mh-hosp-avatar">{getHospitalInitials(hospital.name)}</div>
                          <div className="mh-hosp-info">
                            <div className="mh-hosp-name" title={hospital.name}>
                              {hospital.name}
                            </div>
                            <div
                              className="mh-hosp-location"
                              title={hospital.location || 'Location not specified'}
                            >
                              <MapPin size={12} className="mh-meta-icon" />
                              <span>{hospital.location || 'Location not specified'}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="mh-contact-stack">
                          <span className="mh-contact-email" title={hospital.email || 'Not specified'}>
                            <Mail size={12} className="mh-meta-icon" />
                            <span>{hospital.email || 'Not specified'}</span>
                          </span>
                          <span className="mh-contact-phone">
                            <Phone size={12} className="mh-meta-icon" />
                            <span>{hospital.contactNumber || 'Not specified'}</span>
                          </span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="mh-ref-count">{refCount}</span>
                      </td>
                      <td>
                        {isActive ? (
                          <span className="mh-status-badge">
                            <CheckCircle2 size={12} />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="mh-status-badge mh-status-inactive">
                            <PowerOff size={12} />
                            <span>Deactivated</span>
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div className="mh-row-actions">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(hospital)}
                            className={`mh-action-btn ${isActive ? 'mh-action-deactivate' : 'mh-action-activate'}`}
                            title={isActive ? 'Deactivate hospital' : 'Activate hospital'}
                          >
                            {isActive ? <PowerOff size={13} /> : <Power size={13} />}
                            <span>{isBusy ? 'Saving...' : isActive ? 'Deactivate' : 'Activate'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setHospitalToDelete(hospital)}
                            className="mh-action-btn mh-action-delete mh-action-icon-only"
                            title={`Delete ${hospital.name}`}
                            aria-label={`Delete ${hospital.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add Hospital Modal */}
      {showAddModal &&
        createPortal(
          <div className="mh-modal-backdrop" onClick={() => setShowAddModal(false)}>
            <div className="mh-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="mh-modal-header">
                <div className="mh-modal-title-group">
                  <div className="mh-modal-icon">
                    <Building2 size={18} />
                  </div>
                  <div>
                    <h3 className="mh-modal-title">Add Partner Hospital</h3>
                    <p className="mh-modal-subtitle">
                      Creates the hospital profile and its clinical portal login credentials.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="mh-modal-close"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mh-form" autoComplete="off">
                {error && (
                  <div className="mh-alert mh-alert-danger">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="mh-alert mh-alert-success">
                    <div className="mh-alert-success-head">
                      <CheckCircle2 size={15} />
                      <span>{successMsg.name} registered successfully</span>
                    </div>
                    <div className="mh-cred-box">
                      <div>
                        <span>Portal Email:</span> <strong>{successMsg.email}</strong>
                      </div>
                      <div>
                        <span>Temporary Password:</span> <strong>{successMsg.password}</strong>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mh-field">
                  <label className="mh-label" htmlFor="mh-hosp-name">
                    Hospital / Clinic Name <span className="mh-req">*</span>
                  </label>
                  <input
                    id="mh-hosp-name"
                    type="text"
                    required
                    placeholder="e.g. Dalhatu Araf Specialist Hospital, Lafia"
                    value={hospName}
                    onChange={(e) => setHospName(e.target.value)}
                    className="mh-input"
                  />
                </div>

                <div className="mh-form-row">
                  <div className="mh-field">
                    <label className="mh-label" htmlFor="mh-hosp-location">
                      Location / Address <span className="mh-req">*</span>
                    </label>
                    <input
                      id="mh-hosp-location"
                      type="text"
                      required
                      placeholder="e.g. Shendam Road, Lafia"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mh-input"
                    />
                  </div>

                  <div className="mh-field">
                    <label className="mh-label" htmlFor="mh-hosp-phone">
                      Contact Phone <span className="mh-req">*</span>
                    </label>
                    <input
                      id="mh-hosp-phone"
                      type="text"
                      required
                      placeholder="e.g. 0803-000-0000"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="mh-input"
                    />
                  </div>
                </div>

                <div className="mh-form-row">
                  <div className="mh-field">
                    <label className="mh-label" htmlFor="mh-hosp-email">
                      Portal Login Email <span className="mh-req">*</span>
                    </label>
                    <input
                      id="mh-hosp-email"
                      name="new_hospital_portal_email"
                      type="email"
                      required
                      autoComplete="off"
                      placeholder="e.g. records@hospital.ng"
                      value={hospEmail}
                      onChange={(e) => setHospEmail(e.target.value)}
                      className="mh-input"
                    />
                  </div>

                  <div className="mh-field">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <label className="mh-label" htmlFor="mh-hosp-pass">
                        <Lock size={12} /> Portal Password <span className="mh-req">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleGeneratePassword}
                        className="mh-gen-btn"
                      >
                        Auto-generate
                      </button>
                    </div>
                    <div className="mh-pass-wrap">
                      <input
                        id="mh-hosp-pass"
                        name="new_hospital_portal_password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="Min. 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mh-input mh-input-pass"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="mh-pass-toggle"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mh-modal-footer">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="mh-btn-cancel"
                  >
                    Close
                  </button>
                  <button type="submit" disabled={loading} className="mh-add-btn">
                    <Plus size={15} />
                    <span>{loading ? 'Registering...' : 'Add Hospital'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Hospital Full Details Modal */}
      {selectedHospital &&
        (() => {
          const liveHospital =
            hospitalsList.find((h) => h.id === selectedHospital.id) || selectedHospital;
          const isActive = liveHospital.isActive !== false;
          const isBusy = busyHospitalId === liveHospital.id;
          const hospReferrals = referrals
            .filter((r) => r.hospitalId === liveHospital.id)
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
          const hospActiveRefs = hospReferrals.filter(
            (r) =>
              r.status === 'APPROVED_FORWARDED' ||
              r.status === 'ACCEPTED' ||
              r.status === 'BILL_SUBMITTED' ||
              r.status === 'BILL_REJECTED'
          ).length;
          const hospCompletedRefs = hospReferrals.filter(
            (r) => r.status === 'TREATMENT_COMPLETED'
          ).length;
          const hospTotalBilled = hospReferrals.reduce(
            (sum, r) => sum + (r.treatmentReport?.billingTotal || 0),
            0
          );
          const linkedAccounts = users.filter((u) => u.hospitalId === liveHospital.id);

          return createPortal(
            <div className="mh-modal-backdrop" onClick={() => setSelectedHospital(null)}>
              <div
                className="mh-modal-card mh-detail-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mh-modal-header">
                  <div className="mh-modal-title-group">
                    <div className="mh-hosp-avatar" style={{ width: '44px', height: '44px', fontSize: '0.95rem' }}>
                      {getHospitalInitials(liveHospital.name)}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        <h3 className="mh-modal-title">{liveHospital.name}</h3>
                        {isActive ? (
                          <span className="mh-status-badge">
                            <CheckCircle2 size={12} />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="mh-status-badge mh-status-inactive">
                            <PowerOff size={12} />
                            <span>Deactivated</span>
                          </span>
                        )}
                      </div>
                      <p className="mh-modal-subtitle" style={{ fontFamily: 'monospace' }}>
                        Facility ID: {liveHospital.id}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHospital(null)}
                    className="mh-modal-close"
                    aria-label="Close hospital details"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mh-detail-body">
                  {/* Facility Info Grid */}
                  <div className="mh-detail-grid">
                    <div className="mh-detail-item mh-detail-full">
                      <span className="mh-detail-label">Full Location / Address</span>
                      <span className="mh-detail-value">
                        <MapPin size={14} className="mh-meta-icon" />
                        <span>{liveHospital.location || 'Not specified'}</span>
                      </span>
                    </div>

                    <div className="mh-detail-item">
                      <span className="mh-detail-label">Portal Login Email</span>
                      <span className="mh-detail-value">
                        <Mail size={14} className="mh-meta-icon" />
                        <span>{liveHospital.email || 'Not specified'}</span>
                      </span>
                    </div>

                    <div className="mh-detail-item">
                      <span className="mh-detail-label">Contact Phone</span>
                      <span className="mh-detail-value">
                        <Phone size={14} className="mh-meta-icon" />
                        <span>{liveHospital.contactNumber || 'Not specified'}</span>
                      </span>
                    </div>

                    <div className="mh-detail-item mh-detail-full">
                      <span className="mh-detail-label">Linked Portal Account(s)</span>
                      <span className="mh-detail-value">
                        <ShieldCheck size={14} className="mh-meta-icon" />
                        <span>
                          {linkedAccounts.length > 0
                            ? linkedAccounts.map((acc) => `${acc.name} (${acc.email})`).join(', ')
                            : 'No linked portal user found'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Facility Performance Summary */}
                  <div className="mh-detail-stats">
                    <div className="mh-detail-stat-box">
                      <span>Total Referrals</span>
                      <strong>{hospReferrals.length}</strong>
                    </div>
                    <div className="mh-detail-stat-box">
                      <span>Active Cases</span>
                      <strong>{hospActiveRefs}</strong>
                    </div>
                    <div className="mh-detail-stat-box">
                      <span>Completed</span>
                      <strong>{hospCompletedRefs}</strong>
                    </div>
                    <div className="mh-detail-stat-box">
                      <span>Total Billed</span>
                      <strong>₦{hospTotalBilled.toLocaleString()}</strong>
                    </div>
                  </div>

                  {/* Recent Referrals for this Hospital */}
                  <div className="mh-detail-section">
                    <div className="mh-detail-section-head">
                      <span>Recent Assigned Referrals</span>
                      <span className="mh-count-pill">{hospReferrals.length}</span>
                    </div>
                    {hospReferrals.length === 0 ? (
                      <div className="mh-detail-empty">
                        No referrals have been routed to this hospital yet.
                      </div>
                    ) : (
                      <div className="mh-detail-ref-list">
                        {hospReferrals.slice(0, 5).map((ref) => (
                          <div key={ref.id} className="mh-detail-ref-row">
                            <div>
                              <div className="mh-detail-ref-patient">
                                {ref.patientName || ref.staffName}
                              </div>
                              <div className="mh-detail-ref-meta">
                                {ref.id} &bull;{' '}
                                {new Date(ref.createdAt).toLocaleDateString([], {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </div>
                            </div>
                            <span className="mh-count-pill">
                              {ref.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mh-detail-footer">
                  <div className="mh-row-actions">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(liveHospital)}
                      className={`mh-action-btn ${isActive ? 'mh-action-deactivate' : 'mh-action-activate'}`}
                    >
                      {isActive ? <PowerOff size={13} /> : <Power size={13} />}
                      <span>{isBusy ? 'Saving...' : isActive ? 'Deactivate' : 'Activate'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setHospitalToDelete(liveHospital)}
                      className="mh-action-btn mh-action-delete"
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHospital(null)}
                    className="mh-btn-cancel"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>,
            document.body
          );
        })()}

      {/* Confirm Delete Hospital Modal */}
      {hospitalToDelete &&
        createPortal(
          <div className="mh-modal-backdrop" onClick={() => setHospitalToDelete(null)}>
            <div className="mh-modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
              <div className="mh-modal-header">
                <div className="mh-modal-title-group">
                  <div className="mh-modal-icon" style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)' }}>
                    <Trash2 size={18} />
                  </div>
                  <div>
                    <h3 className="mh-modal-title">Delete Hospital</h3>
                    <p className="mh-modal-subtitle">This action cannot be undone.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHospitalToDelete(null)}
                  className="mh-modal-close"
                  aria-label="Close delete modal"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="mh-form">
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  Are you sure you want to permanently delete{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>{hospitalToDelete.name}</strong>?
                  This will remove the hospital from the directory and delete its clinical portal login credentials.
                </p>
                <div className="mh-modal-footer">
                  <button
                    type="button"
                    onClick={() => setHospitalToDelete(null)}
                    className="mh-btn-cancel"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={busyHospitalId === hospitalToDelete.id}
                    onClick={handleConfirmDelete}
                    className="mh-btn-danger"
                  >
                    <Trash2 size={14} />
                    <span>{busyHospitalId === hospitalToDelete.id ? 'Deleting...' : 'Delete Permanently'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <style>{`
        .mh-page {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          width: 100%;
          text-align: left;
        }

        .mh-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }

        .mh-header-text {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          text-align: left;
        }

        .mh-title {
          font-size: 1.45rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.02em;
          margin: 0;
          line-height: 1.25;
        }

        .mh-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin: 0;
        }

        .mh-header-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.75rem;
        }

        .mh-search-box {
          position: relative;
          display: flex;
          align-items: center;
          width: 260px;
          max-width: 100%;
        }

        .mh-search-icon {
          position: absolute;
          left: 0.8rem;
          color: var(--text-muted);
          pointer-events: none;
        }

        .mh-search-input {
          width: 100%;
          padding: 0.58rem 2rem 0.58rem 2.25rem;
          font-size: 0.83rem;
          border-radius: 9px;
          border: 1px solid var(--border-color);
          background-color: var(--bg-secondary);
          color: var(--text-primary);
          outline: none;
          transition: var(--transition);
        }

        .mh-search-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-light);
        }

        .mh-search-clear {
          position: absolute;
          right: 0.6rem;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 0.15rem;
        }

        .mh-search-clear:hover {
          color: var(--text-primary);
        }

        .mh-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          padding: 0.6rem 1.15rem;
          border-radius: 9px;
          border: none;
          background: linear-gradient(135deg, #0ea5e9, #0284c7);
          color: #ffffff;
          font-size: 0.84rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.25);
          transition: var(--transition);
        }

        .mh-add-btn:hover:not(:disabled) {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }

        .mh-add-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .mh-metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.15rem;
        }

        @media (max-width: 900px) {
          .mh-metrics-grid {
            grid-template-columns: 1fr;
          }
        }

        .mh-metric-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 1.15rem 1.25rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: var(--shadow-sm);
        }

        .mh-metric-icon {
          width: 46px;
          height: 46px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .mh-icon-primary {
          background-color: var(--primary-light);
          color: var(--primary);
        }

        .mh-icon-success {
          background-color: var(--success-bg);
          color: var(--success);
        }

        .mh-icon-info {
          background-color: var(--info-bg);
          color: var(--info);
        }

        .mh-metric-body {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          min-width: 0;
        }

        .mh-metric-label {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-secondary);
        }

        .mh-metric-value {
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.15;
        }

        .mh-metric-hint {
          font-size: 0.73rem;
          color: var(--text-muted);
        }

        .mh-directory-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .mh-directory-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.95rem 1.35rem;
          border-bottom: 1px solid var(--border-color);
          background-color: rgba(148, 163, 184, 0.04);
        }

        .mh-directory-heading {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }

        .mh-directory-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .mh-count-pill {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-secondary);
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          padding: 0.18rem 0.6rem;
          border-radius: 9999px;
        }

        .mh-clear-link {
          background: transparent;
          border: none;
          color: var(--primary);
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
        }

        .mh-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 3.5rem 1.5rem;
          gap: 0.55rem;
        }

        .mh-empty-icon {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          background-color: var(--primary-light);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.35rem;
        }

        .mh-empty-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .mh-empty-desc {
          font-size: 0.83rem;
          color: var(--text-muted);
          max-width: 420px;
          margin: 0;
          line-height: 1.5;
        }

        .mh-empty-cta {
          margin-top: 0.85rem;
        }

        .mh-table-scroll {
          width: 100%;
          overflow-x: auto;
        }

        .mh-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          min-width: 680px;
        }

        .mh-table th {
          text-align: left;
          padding: 0.78rem 1.15rem;
          font-size: 0.69rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border-color);
          background-color: rgba(148, 163, 184, 0.04);
          white-space: nowrap;
        }

        .mh-table td {
          padding: 0.9rem 1.15rem;
          font-size: 0.82rem;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border-color);
          vertical-align: middle;
        }

        .mh-table tbody tr:last-child td {
          border-bottom: none;
        }

        .mh-table tbody tr:hover {
          background-color: rgba(14, 165, 233, 0.045);
        }

        .mh-clickable-row {
          cursor: pointer;
          transition: background-color 0.15s ease;
        }

        .mh-detail-modal {
          max-width: 620px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
        }

        .mh-detail-body {
          padding: 1.25rem 1.5rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }

        .mh-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.85rem;
        }

        @media (max-width: 560px) {
          .mh-detail-grid {
            grid-template-columns: 1fr;
          }
        }

        .mh-detail-item {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 0.75rem 0.9rem;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .mh-detail-full {
          grid-column: 1 / -1;
        }

        .mh-detail-label {
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
        }

        .mh-detail-value {
          display: flex;
          align-items: flex-start;
          gap: 0.45rem;
          font-size: 0.84rem;
          font-weight: 600;
          color: var(--text-primary);
          line-height: 1.4;
          word-break: break-word;
        }

        .mh-detail-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.65rem;
        }

        @media (max-width: 560px) {
          .mh-detail-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        .mh-detail-stat-box {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 9px;
          padding: 0.7rem 0.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .mh-detail-stat-box span {
          font-size: 0.68rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .mh-detail-stat-box strong {
          font-size: 1.05rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .mh-detail-section {
          border: 1px solid var(--border-color);
          border-radius: 10px;
          overflow: hidden;
        }

        .mh-detail-section-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.65rem 0.9rem;
          background-color: rgba(148, 163, 184, 0.04);
          border-bottom: 1px solid var(--border-color);
          font-size: 0.76rem;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .mh-detail-empty {
          padding: 1.25rem;
          text-align: center;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .mh-detail-ref-list {
          display: flex;
          flex-direction: column;
        }

        .mh-detail-ref-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.7rem 0.9rem;
          border-bottom: 1px solid var(--border-color);
        }

        .mh-detail-ref-row:last-child {
          border-bottom: none;
        }

        .mh-detail-ref-patient {
          font-size: 0.83rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .mh-detail-ref-meta {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-family: monospace;
          margin-top: 0.1rem;
        }

        .mh-detail-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.95rem 1.5rem;
          border-top: 1px solid var(--border-color);
          background-color: rgba(148, 163, 184, 0.03);
        }

        .mh-hosp-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-width: 0;
        }

        .mh-hosp-info {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.18rem;
        }

        .mh-hosp-avatar {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          background: linear-gradient(135deg, #0ea5e9, #0284c7);
          color: #ffffff;
          font-size: 0.78rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .mh-hosp-name {
          font-size: 0.86rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.25;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mh-hosp-location {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.74rem;
          color: var(--text-muted);
          min-width: 0;
        }

        .mh-hosp-location span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mh-contact-stack {
          display: flex;
          flex-direction: column;
          gap: 0.22rem;
          min-width: 0;
        }

        .mh-contact-email,
        .mh-contact-phone {
          display: flex;
          align-items: center;
          gap: 0.38rem;
          min-width: 0;
        }

        .mh-contact-email {
          color: var(--text-primary);
          font-size: 0.8rem;
          font-weight: 500;
        }

        .mh-contact-email span,
        .mh-contact-phone span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mh-contact-phone {
          color: var(--text-muted);
          font-size: 0.74rem;
        }

        .mh-meta-icon {
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .mh-action-icon-only {
          padding: 0.38rem 0.5rem;
        }

        .mh-ref-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 28px;
          height: 24px;
          padding: 0 0.5rem;
          border-radius: 6px;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          font-size: 0.76rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .mh-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.25rem 0.65rem;
          border-radius: 9999px;
          font-size: 0.72rem;
          font-weight: 700;
          background-color: var(--success-bg);
          color: var(--success);
          border: 1px solid rgba(52, 211, 153, 0.25);
        }

        .mh-status-inactive {
          background-color: var(--warning-bg);
          color: var(--warning);
          border-color: rgba(251, 191, 36, 0.3);
        }

        .mh-row-actions {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.45rem;
        }

        .mh-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.35rem 0.65rem;
          border-radius: 7px;
          font-size: 0.74rem;
          font-weight: 700;
          cursor: pointer;
          border: 1px solid var(--border-color);
          background-color: var(--bg-primary);
          transition: var(--transition);
          white-space: nowrap;
        }

        .mh-action-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .mh-action-deactivate {
          color: var(--warning);
          border-color: rgba(251, 191, 36, 0.3);
        }

        .mh-action-deactivate:hover:not(:disabled) {
          background-color: var(--warning-bg);
        }

        .mh-action-activate {
          color: var(--success);
          border-color: rgba(52, 211, 153, 0.3);
        }

        .mh-action-activate:hover:not(:disabled) {
          background-color: var(--success-bg);
        }

        .mh-action-delete {
          color: var(--danger);
          border-color: rgba(248, 113, 113, 0.3);
        }

        .mh-action-delete:hover:not(:disabled) {
          background-color: var(--danger-bg);
        }

        .mh-btn-danger {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          padding: 0.58rem 1.05rem;
          border-radius: 8px;
          border: none;
          background-color: #dc2626;
          color: #ffffff;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: var(--transition);
        }

        .mh-btn-danger:hover:not(:disabled) {
          background-color: #b91c1c;
        }

        .mh-btn-danger:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Modal */
        .mh-modal-backdrop {
          position: fixed;
          inset: 0;
          background-color: rgba(2, 6, 23, 0.68);
          backdrop-filter: blur(3px);
          z-index: 1200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .mh-modal-card {
          width: 100%;
          max-width: 540px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45);
          overflow: hidden;
          text-align: left;
        }

        .mh-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .mh-modal-title-group {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }

        .mh-modal-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background-color: var(--primary-light);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .mh-modal-title {
          font-size: 1.05rem;
          font-weight: 800;
          color: var(--text-primary);
          margin: 0;
        }

        .mh-modal-subtitle {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin: 0.15rem 0 0 0;
        }

        .mh-modal-close {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0.3rem;
          border-radius: 6px;
          display: flex;
          align-items: center;
        }

        .mh-modal-close:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        .mh-form {
          padding: 1.35rem 1.5rem 1.5rem 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .mh-form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.9rem;
        }

        @media (max-width: 560px) {
          .mh-form-row {
            grid-template-columns: 1fr;
          }
          .mh-search-box {
            width: 100%;
          }
        }

        .mh-field {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .mh-label {
          font-size: 0.76rem;
          font-weight: 700;
          color: var(--text-secondary);
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }

        .mh-req {
          color: #ef4444;
        }

        .mh-input {
          width: 100%;
          padding: 0.62rem 0.85rem;
          font-size: 0.86rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background-color: var(--bg-primary);
          color: var(--text-primary);
          outline: none;
          transition: var(--transition);
        }

        .mh-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-light);
        }

        .mh-input:-webkit-autofill,
        .mh-input:-webkit-autofill:hover,
        .mh-input:-webkit-autofill:focus,
        .mh-input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px var(--bg-primary) inset !important;
          -webkit-text-fill-color: var(--text-primary) !important;
          caret-color: var(--text-primary);
          transition: background-color 9999s ease-in-out 0s;
        }

        .mh-gen-btn {
          background: transparent;
          border: none;
          color: var(--primary);
          font-size: 0.72rem;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
        }

        .mh-gen-btn:hover {
          text-decoration: underline;
        }

        .mh-pass-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .mh-input-pass {
          padding-right: 2.35rem;
        }

        .mh-pass-toggle {
          position: absolute;
          right: 0.6rem;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 0.2rem;
        }

        .mh-pass-toggle:hover {
          color: var(--text-primary);
        }

        .mh-alert {
          padding: 0.8rem 1rem;
          border-radius: 9px;
          font-size: 0.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }

        .mh-alert-danger {
          flex-direction: row;
          align-items: center;
          background-color: var(--danger-bg);
          color: var(--danger);
          border: 1px solid rgba(248, 113, 113, 0.28);
          font-weight: 600;
        }

        .mh-alert-success {
          background-color: var(--success-bg);
          color: var(--success);
          border: 1px solid rgba(52, 211, 153, 0.28);
        }

        .mh-alert-success-head {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-weight: 700;
        }

        .mh-cred-box {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 7px;
          padding: 0.55rem 0.75rem;
          color: var(--text-secondary);
          font-size: 0.76rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .mh-cred-box strong {
          color: var(--text-primary);
          font-family: monospace;
        }

        .mh-modal-footer {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 0.65rem;
          padding-top: 0.85rem;
          border-top: 1px solid var(--border-color);
          margin-top: 0.25rem;
        }

        .mh-btn-cancel {
          padding: 0.58rem 1rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background-color: transparent;
          color: var(--text-secondary);
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: var(--transition);
        }

        .mh-btn-cancel:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
};
