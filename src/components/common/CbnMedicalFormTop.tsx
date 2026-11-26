import React, { useState } from 'react';
import { getReferralIdInfo, type ReferralRequest } from '../../types';

interface CbnMedicalFormTopProps {
  referral: ReferralRequest;
}

const CbnCrestFallback: React.FC = () => (
  <svg
    width="68"
    height="68"
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Central Bank of Nigeria Emblem"
    style={{ display: 'block', margin: '0 auto' }}
  >
    <circle cx="40" cy="40" r="37" fill="#006837" stroke="#C9A227" strokeWidth="3.5" />
    <circle cx="40" cy="40" r="31" fill="#FFFFFF" stroke="#006837" strokeWidth="1.5" />
    <circle cx="40" cy="40" r="26" fill="#F0F9F4" stroke="#C9A227" strokeWidth="1.2" strokeDasharray="2 2" />
    <path d="M40 17L43.5 24H36.5L40 17Z" fill="#C9A227" />
    <text
      x="40"
      y="43"
      textAnchor="middle"
      fill="#006837"
      fontSize="16"
      fontWeight="900"
      fontFamily="Georgia, serif"
      letterSpacing="1"
    >
      CBN
    </text>
    <text
      x="40"
      y="54"
      textAnchor="middle"
      fill="#8A6D14"
      fontSize="5.5"
      fontWeight="700"
      fontFamily="sans-serif"
      letterSpacing="0.8"
    >
      LAFIA BRANCH
    </text>
  </svg>
);

export const CbnMedicalFormTop: React.FC<CbnMedicalFormTopProps> = ({ referral }) => {
  const [logoError, setLogoError] = useState(false);

  const idInfo = getReferralIdInfo(referral);
  const report = referral.treatmentReport;

  const controllerName = referral.branchControllerSignName || report?.branchControllerSignName;
  const controllerImage = referral.branchControllerSignatureImage || report?.branchControllerSignatureImage;
  const controllerDate = referral.branchControllerSignDate || report?.branchControllerSignDate;

  const supportName = referral.branchSupportSignName || report?.branchSupportSignName;
  const supportImage = referral.branchSupportSignatureImage || report?.branchSupportSignatureImage;
  const supportDate = referral.branchSupportSignDate || report?.branchSupportSignDate;

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.65rem',
    fontWeight: 700,
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '0.2rem',
  };

  const valueStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#0f172a',
    lineHeight: 1.4,
  };

  const fieldCellStyle: React.CSSProperties = {
    borderBottom: '1px dashed #cbd5e1',
    paddingBottom: '0.45rem',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Official CBN Header with Logo & Green / White / Gold Styling */}
      <div
        style={{
          textAlign: 'center',
          background: 'linear-gradient(180deg, #f0f9f4 0%, #ffffff 100%)',
          border: '1px solid #b7e1cd',
          borderTop: '4px solid #006837',
          borderBottom: '3px double #C9A227',
          borderRadius: '6px',
          padding: '1.25rem 1rem 1.15rem 1rem',
        }}
      >
        <div style={{ marginBottom: '0.6rem', display: 'flex', justifyContent: 'center' }}>
          {!logoError ? (
            <img
              src="/cbn-logo.png"
              alt="Central Bank of Nigeria Logo"
              onError={() => setLogoError(true)}
              style={{ height: '74px', width: 'auto', objectFit: 'contain', mixBlendMode: 'multiply' }}
            />
          ) : (
            <CbnCrestFallback />
          )}
        </div>

        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 900,
            margin: 0,
            color: '#006837',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          CENTRAL BANK OF NIGERIA
        </h2>

        <p
          style={{
            fontSize: '0.82rem',
            fontWeight: 800,
            margin: '0.25rem 0 0 0',
            color: '#8A6D14',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          LAFIA BRANCH &bull; MEDICAL SERVICES DEPARTMENT
        </p>

        <div
          style={{
            display: 'inline-block',
            marginTop: '0.65rem',
            padding: '0.35rem 1rem',
            backgroundColor: '#006837',
            color: '#ffffff',
            borderRadius: '4px',
            borderBottom: '2px solid #C9A227',
            fontSize: '0.78rem',
            fontWeight: 800,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          CENTRAL BANK OF NIGERIA, LAFIA BRANCH MEDICAL FORM
        </div>

        <p
          style={{
            fontSize: '0.66rem',
            fontWeight: 600,
            margin: '0.55rem 0 0 0',
            color: '#475569',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
          }}
        >
          Official Medical Record &bull; Sections A, B, C &amp; D
        </p>
      </div>

      {/* SECTION A: PATIENT & BENEFICIARY DETAILS */}
      <div
        style={{
          border: '1px solid #b7e1cd',
          borderRadius: '4px',
          padding: '1.25rem',
          backgroundColor: '#ffffff',
        }}
      >
        <h4
          style={{
            fontSize: '0.78rem',
            fontWeight: 800,
            color: '#ffffff',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            margin: '-1.25rem -1.25rem 1.15rem -1.25rem',
            padding: '0.6rem 1.25rem',
            backgroundColor: '#006837',
            borderBottom: '2px solid #C9A227',
            borderTopLeftRadius: '3px',
            borderTopRightRadius: '3px',
          }}
        >
          (A) PATIENT &amp; BENEFICIARY DETAILS
        </h4>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '0.85rem 1.25rem',
          }}
        >
          <div style={fieldCellStyle}>
            <span style={labelStyle}>Patient Full Name</span>
            <p style={{ ...valueStyle, fontSize: '0.9rem', fontWeight: 800, color: '#006837' }}>
              {referral.patientName || referral.staffName || 'N/A'}
            </p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Relationship to Staff / Retiree</span>
            <p style={valueStyle}>{referral.patientRelationship || 'Self'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Patient Age &amp; Sex</span>
            <p style={valueStyle}>
              {referral.patientAge ? `${referral.patientAge} Years` : 'N/A'} &bull; {referral.patientSex || 'N/A'}
            </p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Staff / Retiree Name</span>
            <p style={valueStyle}>{referral.staffName || 'N/A'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>{idInfo.idLabel}</span>
            <p style={{ ...valueStyle, fontFamily: 'monospace', fontWeight: 700 }}>{idInfo.idValue}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Beneficiary Category</span>
            <p style={valueStyle}>{idInfo.roleLabel}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>{idInfo.deptLabel}</span>
            <p style={valueStyle}>{referral.departmentAtExit || 'N/A'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Status / Rank at Exit</span>
            <p style={valueStyle}>{referral.statusAtExit || 'N/A'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Branch / Currency Center</span>
            <p style={valueStyle}>{referral.branchCenter || 'Lafia'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Telephone Number</span>
            <p style={valueStyle}>{referral.telephoneNumber || 'N/A'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Referred Hospital / Clinic</span>
            <p style={valueStyle}>{referral.hospitalName || 'N/A'}</p>
          </div>

          <div style={fieldCellStyle}>
            <span style={labelStyle}>Referral Date &amp; Ref No.</span>
            <p style={valueStyle}>
              {referral.createdAt
                ? new Date(referral.createdAt).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'N/A'}{' '}
              <span style={{ color: '#64748b', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                ({referral.id})
              </span>
            </p>
          </div>

          <div style={{ ...fieldCellStyle, gridColumn: '1 / -1' }}>
            <span style={labelStyle}>Residential Address</span>
            <p style={valueStyle}>{referral.residentialAddress || 'N/A'}</p>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <span style={labelStyle}>Presenting Complaint / Referral Details</span>
            <p style={{ ...valueStyle, fontWeight: 500, color: '#334155' }}>
              {referral.diagnosisDescription || 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* SECTION B: OFFICIAL BANK MANAGEMENT AUTHORIZATION */}
      <div
        style={{
          border: '1px solid #b7e1cd',
          borderRadius: '4px',
          padding: '1.25rem',
          backgroundColor: '#ffffff',
        }}
      >
        <h4
          style={{
            fontSize: '0.78rem',
            fontWeight: 800,
            color: '#ffffff',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            margin: '-1.25rem -1.25rem 1.15rem -1.25rem',
            padding: '0.6rem 1.25rem',
            backgroundColor: '#006837',
            borderBottom: '2px solid #C9A227',
            borderTopLeftRadius: '3px',
            borderTopRightRadius: '3px',
          }}
        >
          (B) OFFICIAL BANK MANAGEMENT AUTHORIZATION
        </h4>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
          }}
        >
          {[
            {
              title: '1. Branch Controller',
              name: controllerName,
              image: controllerImage,
              date: controllerDate,
            },
            {
              title: '2. Branch Support Officer',
              name: supportName,
              image: supportImage,
              date: supportDate,
            },
          ].map((auth) => (
            <div
              key={auth.title}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '0.85rem',
                backgroundColor: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
              }}
            >
              <span style={{ ...labelStyle, color: '#006837', marginBottom: 0 }}>{auth.title}</span>
              <p style={{ ...valueStyle, fontWeight: 700 }}>{auth.name || 'Authorized Officer'}</p>

              <div
                style={{
                  minHeight: '54px',
                  border: '1px dashed #cbd5e1',
                  borderRadius: '4px',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.35rem',
                }}
              >
                {auth.image ? (
                  <img
                    src={auth.image}
                    alt={`${auth.title} signature`}
                    style={{ maxHeight: '46px', maxWidth: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontStyle: 'italic' }}>
                    {auth.name ? 'Endorsed electronically on file' : 'Pending / Not recorded'}
                  </span>
                )}
              </div>

              <span style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600 }}>
                Date: {auth.date || 'Recorded on approval'}
              </span>
            </div>
          ))}
        </div>

        {referral.adminNotes && (
          <div
            style={{
              marginTop: '0.85rem',
              paddingTop: '0.65rem',
              borderTop: '1px dashed #cbd5e1',
            }}
          >
            <span style={labelStyle}>Management Remarks</span>
            <p style={{ ...valueStyle, fontWeight: 500, color: '#334155' }}>{referral.adminNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
};
