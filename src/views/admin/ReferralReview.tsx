import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useReferral } from '../../context/ReferralContext';
import { Badge } from '../../components/common/Badge';
import { CbnMedicalFormTop } from '../../components/common/CbnMedicalFormTop';
import {
  FileText,
  CheckCircle,
  XCircle,
  HelpCircle,
  FileCheck,
  Building,
  User,
  Download,
  X,
  Clock,
  CheckCircle2,
  Phone,
  ClipboardList,
  Stethoscope,
  Paperclip,
  Activity,
  History,
  AlertTriangle,
  Receipt,
  PenTool,
  Upload,
  Trash2,
  Save,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  Search,
  SlidersHorizontal
} from 'lucide-react';
import { getReferralIdInfo, type ReferralRequest } from '../../types';

const SignaturePadModal: React.FC<{
  title: string;
  onSave: (dataUrl: string) => void;
  onClose: () => void;
}> = ({ title, onSave, onClose }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [hasDrawn, setHasDrawn] = React.useState(false);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 9999 }}>
      <div
        className="modal-content fade-in"
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '500px', width: '90%', borderRadius: '16px', padding: '1.5rem', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {title}
          </h3>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Draw official signature inside the box below using your mouse or finger.
        </p>

        <div style={{ border: '2px dashed var(--border-color)', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0b0f19', marginBottom: '1.25rem', touchAction: 'none' }}>
          <canvas
            ref={canvasRef}
            width={450}
            height={180}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            style={{ width: '100%', height: '180px', display: 'block', cursor: 'crosshair' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={handleClear}
            className="btn"
            style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.55rem 1rem', fontSize: '0.85rem', fontWeight: 600 }}
          >
            Clear Canvas
          </button>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn"
              style={{ backgroundColor: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.55rem 1rem', fontSize: '0.85rem', fontWeight: 600 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!hasDrawn}
              className="btn"
              style={{
                backgroundColor: hasDrawn ? 'var(--primary)' : 'var(--border-color)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '0.55rem 1.25rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: hasDrawn ? 'pointer' : 'not-allowed'
              }}
            >
              Adopt &amp; Save Signature
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

const handleImageUpload = (file: File, callback: (dataUrl: string) => void) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const rawDataUrl = e.target?.result as string;
    if (!rawDataUrl) return;

    const img = new Image();
    img.onload = () => {
      const maxWidth = 400;
      const maxHeight = 160;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        callback(compressed);
      } else {
        callback(rawDataUrl);
      }
    };
    img.onerror = () => callback(rawDataUrl);
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
};

export const ReferralReview: React.FC = () => {
  const {
    referrals,
    updateReferralStatus,
    approveMedicalBill,
    cancelReferral,
    savedAdminSignatures,
    saveAdminSignatureProfile,
    deleteAdminSignatureProfile
  } = useReferral();
  const [viewMode, setViewMode] = useState<'LIST' | 'DETAIL'>('LIST');
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    return referrals.length > 0 ? referrals[0].id : null;
  });
  const [showDetailedReport, setShowDetailedReport] = useState<ReferralRequest | null>(null);

  // Filters state
  const [referralSearch, setReferralSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [statusFilterOpen, setStatusFilterOpen] = useState(false);

  // Action states
  const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | 'MORE_INFO' | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [moreInfoNotes, setMoreInfoNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [presetNotice, setPresetNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [caseDialog, setCaseDialog] = useState<'BILL' | 'CANCEL' | null>(null);
  const [caseReason, setCaseReason] = useState('');
  const [caseDialogError, setCaseDialogError] = useState<string | null>(null);

  // Section B Official Bank Management Authorization (Admin Endorsements)
  const [branchControllerSignName, setBranchControllerSignName] = useState('Alh. Ibrahim Garba');
  const [branchControllerSignatureDataUrl, setBranchControllerSignatureDataUrl] = useState('');
  const [branchControllerSignDate, setBranchControllerSignDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [branchControllerSignMethod, setBranchControllerSignMethod] = useState<'DRAW' | 'UPLOAD'>('DRAW');
  const [controllerMode, setControllerMode] = useState<'SAVED' | 'CUSTOM'>('SAVED');
  const [saveControllerAsDefault, setSaveControllerAsDefault] = useState(true);

  const [branchSupportSignName, setBranchSupportSignName] = useState('Mrs. Ngozi Adeleke');
  const [branchSupportSignatureDataUrl, setBranchSupportSignatureDataUrl] = useState('');
  const [branchSupportSignDate, setBranchSupportSignDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [branchSupportSignMethod, setBranchSupportSignMethod] = useState<'DRAW' | 'UPLOAD'>('DRAW');
  const [supportMode, setSupportMode] = useState<'SAVED' | 'CUSTOM'>('SAVED');
  const [saveSupportAsDefault, setSaveSupportAsDefault] = useState(true);

  const [activeSignModal, setActiveSignModal] = useState<'BRANCH_CONTROLLER' | 'BRANCH_SUPPORT' | null>(null);

  const selectedRef = referrals.find(r => r.id === selectedId);

  const handleOpenApprove = () => {
    setActionType('APPROVE');
    setAdminNotes('');
    setPresetNotice(null);

    if (savedAdminSignatures?.branchController?.signatureImage) {
      setBranchControllerSignName(savedAdminSignatures.branchController.name);
      setBranchControllerSignatureDataUrl(savedAdminSignatures.branchController.signatureImage);
      setControllerMode('SAVED');
    } else {
      setBranchControllerSignName(savedAdminSignatures?.branchController?.name || 'Alh. Ibrahim Garba');
      setBranchControllerSignatureDataUrl('');
      setControllerMode('CUSTOM');
    }

    if (savedAdminSignatures?.branchSupport?.signatureImage) {
      setBranchSupportSignName(savedAdminSignatures.branchSupport.name);
      setBranchSupportSignatureDataUrl(savedAdminSignatures.branchSupport.signatureImage);
      setSupportMode('SAVED');
    } else {
      setBranchSupportSignName(savedAdminSignatures?.branchSupport?.name || 'Mrs. Ngozi Adeleke');
      setBranchSupportSignatureDataUrl('');
      setSupportMode('CUSTOM');
    }
  };

  const handleDeleteControllerPreset = async () => {
      const res = await deleteAdminSignatureProfile('BRANCH_CONTROLLER');
      if (res.success) {
        setBranchControllerSignatureDataUrl('');
        setControllerMode('CUSTOM');
        setPresetNotice({ type: 'success', message: 'Branch Controller saved signature preset deleted.' });
        setTimeout(() => setPresetNotice(null), 4000);
      }
  };

  const handleDeleteSupportPreset = async () => {
      const res = await deleteAdminSignatureProfile('BRANCH_SUPPORT');
      if (res.success) {
        setBranchSupportSignatureDataUrl('');
        setSupportMode('CUSTOM');
        setPresetNotice({ type: 'success', message: 'Branch Support Officer saved signature preset deleted.' });
        setTimeout(() => setPresetNotice(null), 4000);
      }
  };

  const handleSaveControllerPresetNow = async () => {
    if (!branchControllerSignatureDataUrl) {
      setPresetNotice({ type: 'error', message: 'Please draw or upload a signature first.' });
      return;
    }
    const res = await saveAdminSignatureProfile('BRANCH_CONTROLLER', {
      name: branchControllerSignName || 'Branch Controller',
      signatureImage: branchControllerSignatureDataUrl
    });
    if (res.success) {
      setControllerMode('SAVED');
      setPresetNotice({ type: 'success', message: 'Branch Controller signature saved permanently as default preset!' });
      setTimeout(() => setPresetNotice(null), 4000);
    }
  };

  const handleSaveSupportPresetNow = async () => {
    if (!branchSupportSignatureDataUrl) {
      setPresetNotice({ type: 'error', message: 'Please draw or upload a signature first.' });
      return;
    }
    const res = await saveAdminSignatureProfile('BRANCH_SUPPORT', {
      name: branchSupportSignName || 'Branch Support Officer',
      signatureImage: branchSupportSignatureDataUrl
    });
    if (res.success) {
      setSupportMode('SAVED');
      setPresetNotice({ type: 'success', message: 'Branch Support signature saved permanently as default preset!' });
      setTimeout(() => setPresetNotice(null), 4000);
    }
  };

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRef) return;

    setActionLoading(true);
    let success = false;

    if (actionType === 'APPROVE') {
      // Auto-save official signatures as permanent presets if toggle is active or if new signature is provided
      if (saveControllerAsDefault && branchControllerSignatureDataUrl && branchControllerSignName) {
        saveAdminSignatureProfile('BRANCH_CONTROLLER', {
          name: branchControllerSignName,
          signatureImage: branchControllerSignatureDataUrl
        }).catch(console.error);
      }
      if (saveSupportAsDefault && branchSupportSignatureDataUrl && branchSupportSignName) {
        saveAdminSignatureProfile('BRANCH_SUPPORT', {
          name: branchSupportSignName,
          signatureImage: branchSupportSignatureDataUrl
        }).catch(console.error);
      }

      const res = await updateReferralStatus(selectedRef.id, 'APPROVED_FORWARDED', {
        adminNotes: adminNotes || 'Approved by system administrator.',
        branchControllerSignName: branchControllerSignName || undefined,
        branchControllerSignatureImage: branchControllerSignatureDataUrl || undefined,
        branchControllerSignDate: branchControllerSignDate || undefined,
        branchSupportSignName: branchSupportSignName || undefined,
        branchSupportSignatureImage: branchSupportSignatureDataUrl || undefined,
        branchSupportSignDate: branchSupportSignDate || undefined
      });
      success = res.success;
    } else if (actionType === 'REJECT') {
      const res = await updateReferralStatus(selectedRef.id, 'REJECTED', {
        adminNotes: adminNotes || 'Rejected. Does not meet retirement benefit guidelines.'
      });
      success = res.success;
    } else if (actionType === 'MORE_INFO') {
      const res = await updateReferralStatus(selectedRef.id, 'INFO_REQUESTED', {
        moreInfoNotes: moreInfoNotes
      });
      success = res.success;
    }

    setActionLoading(false);
    if (success) {
      // Clear forms and return to list
      setActionType(null);
      setAdminNotes('');
      setMoreInfoNotes('');
      setPresetNotice(null);
      setViewMode('LIST');
    }
  };

  const filteredReferrals = referrals.filter(ref => {
    const info = getReferralIdInfo(ref);
    const matchesSearch =
      ref.staffName.toLowerCase().includes(referralSearch.toLowerCase()) ||
      (ref.patientName && ref.patientName.toLowerCase().includes(referralSearch.toLowerCase())) ||
      info.idValue.toLowerCase().includes(referralSearch.toLowerCase()) ||
      (ref.pensionId && ref.pensionId.toLowerCase().includes(referralSearch.toLowerCase())) ||
      (ref.staffIdNumber && ref.staffIdNumber.toLowerCase().includes(referralSearch.toLowerCase())) ||
      ref.hospitalName.toLowerCase().includes(referralSearch.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || ref.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCount = referrals.length;
  const pendingCount = referrals.filter(r => r.status === 'PENDING_ADMIN').length;
  const activeCount = referrals.filter(
    r => r.status === 'ACCEPTED' || r.status === 'APPROVED_FORWARDED' || r.status === 'BILL_SUBMITTED' || r.status === 'BILL_REJECTED'
  ).length;
  const completedCount = referrals.filter(r => r.status === 'TREATMENT_COMPLETED').length;

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      {viewMode === 'LIST' ? (
        <>
          {/* Title Header */}
          <div className="mb-2">
            <h2 className="text-2xl font-bold text-text-primary m-0">Referral Review Queue</h2>
            <p className="text-text-muted text-sm mt-1 mb-0">Audit, route, and authorize medical referral claims submitted by retirees.</p>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-2">
            {/* Pending review */}
            <div className="bg-bg-secondary border border-border-color rounded-xl p-5 flex flex-col gap-2 shadow-sm transition-all duration-200 hover:shadow-md">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-text-secondary">Pending Review</span>
                <div className="w-8 h-8 rounded-lg bg-warning-bg text-warning flex items-center justify-center">
                  <Clock size={16} />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-text-primary leading-none mt-1">
                {pendingCount}
              </div>
              <span className="text-xs text-text-muted font-medium">Requires admin response</span>
            </div>

            {/* Active referrals */}
            <div className="bg-bg-secondary border border-border-color rounded-xl p-5 flex flex-col gap-2 shadow-sm transition-all duration-200 hover:shadow-md">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-text-secondary">Active Referrals</span>
                <div className="w-8 h-8 rounded-lg bg-[#e0f2fe] text-[#0369a1] flex items-center justify-center">
                  <ClipboardList size={16} />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-text-primary leading-none mt-1">
                {activeCount}
              </div>
              <span className="text-xs text-text-muted font-medium">Currently under clinic care</span>
            </div>

            {/* Completed */}
            <div className="bg-bg-secondary border border-border-color rounded-xl p-5 flex flex-col gap-2 shadow-sm transition-all duration-200 hover:shadow-md">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-text-secondary">Completed Treatments</span>
                <div className="w-8 h-8 rounded-lg bg-success-bg text-success flex items-center justify-center">
                  <CheckCircle2 size={16} />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-text-primary leading-none mt-1">
                {completedCount}
              </div>
              <span className="text-xs text-text-muted font-medium">Discharged & certified cases</span>
            </div>

            {/* Total */}
            <div className="bg-bg-secondary border border-border-color rounded-xl p-5 flex flex-col gap-2 shadow-sm transition-all duration-200 hover:shadow-md">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-text-secondary">Total Submissions</span>
                <div className="w-8 h-8 rounded-lg bg-bg-primary text-text-secondary flex items-center justify-center">
                  <FileText size={16} />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-text-primary leading-none mt-1">
                {totalCount}
              </div>
              <span className="text-xs text-text-muted font-medium">Total lifetime claims</span>
            </div>
          </div>

          {/* Table Filters Bar */}
          <div className="flex flex-col w-full min-w-0 overflow-hidden">
            <div className="bg-bg-secondary border border-border-color border-b-0 rounded-t-xl p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_210px] xl:grid-cols-[minmax(0,1fr)_220px_auto] gap-3 items-end">
              <div className="contents">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-text-muted">Find a referral</span>
                  <span className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" /><input type="text" placeholder="Search by patient, ID or hospital..." value={referralSearch} onChange={e => setReferralSearch(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-xs rounded-lg border border-border-color bg-bg-primary text-text-primary outline-none focus:border-primary transition-colors" /></span>
                </label>
                <div className="relative flex flex-col gap-1.5">
                  <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-text-muted flex items-center gap-1"><SlidersHorizontal size={12} />Case status</span>
                  <button type="button" onClick={() => setStatusFilterOpen(value => !value)} className="w-full px-3 py-2.5 text-xs rounded-lg border border-border-color bg-bg-primary text-text-primary cursor-pointer font-bold flex items-center justify-between gap-3">
                    <span>{({ ALL: 'All referrals', PENDING_ADMIN: 'Pending review', ACCEPTED: 'Accepted / active', BILL_SUBMITTED: 'Bills awaiting approval', BILL_REJECTED: 'Bills disputed', TREATMENT_COMPLETED: 'Treatment completed', CANCELLED: 'Cancelled / no show', REJECTED: 'Rejected', INFO_REQUESTED: 'Information requested', APPROVED_FORWARDED: 'Approved & forwarded' } as Record<string, string>)[statusFilter]}</span><ChevronDown size={15} className={statusFilterOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
                  </button>
                  {statusFilterOpen && <div className="absolute z-50 top-full left-0 mt-2 min-w-[235px] p-1.5 rounded-xl border border-border-color bg-bg-secondary shadow-xl">
                    {[['ALL','All referrals'],['PENDING_ADMIN','Pending review'],['ACCEPTED','Accepted / active'],['BILL_SUBMITTED','Bills awaiting approval'],['BILL_REJECTED','Bills disputed'],['TREATMENT_COMPLETED','Treatment completed'],['CANCELLED','Cancelled / no show'],['REJECTED','Rejected'],['INFO_REQUESTED','Information requested']].map(([value, label]) => <button key={value} type="button" onClick={() => { setStatusFilter(value); setStatusFilterOpen(false); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${statusFilter === value ? 'bg-primary text-white' : 'text-text-secondary hover:bg-bg-primary'}`}>{label}</button>)}
                  </div>}
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2 px-3 py-2.5 rounded-lg bg-bg-primary border border-border-color text-xs text-text-secondary sm:col-span-2 xl:col-span-1 xl:self-end"><span className="w-2 h-2 rounded-full bg-primary" /><span><strong className="text-text-primary">{filteredReferrals.length}</strong> referral{filteredReferrals.length === 1 ? '' : 's'} shown</span></div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden-mobile block w-full overflow-x-auto -webkit-overflow-scrolling-touch border border-border-color bg-bg-secondary rounded-b-xl">
              <table className="w-full border-collapse m-0 min-w-[950px]">
                <thead>
                  <tr className="border-b border-border-color bg-bg-primary">
                    <th className="text-left py-3 px-4 text-xs uppercase text-text-muted font-bold">Patient / Identifier</th>
                    <th className="text-left py-3 px-4 text-xs uppercase text-text-muted font-bold">Assigned Hospital</th>
                    <th className="text-left py-3 px-4 text-xs uppercase text-text-muted font-bold">Urgency Level</th>
                    <th className="text-left py-3 px-4 text-xs uppercase text-text-muted font-bold">Submission Date</th>
                    <th className="text-left py-3 px-4 text-xs uppercase text-text-muted font-bold">Status</th>
                    <th className="text-center py-3 px-4 text-xs uppercase text-text-muted font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReferrals.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-text-muted text-[0.95rem]">
                        No referrals found matching current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredReferrals.map(ref => {
                      const info = getReferralIdInfo(ref);
                      return (
                        <tr key={ref.id} className="border-b border-border-color hover:bg-bg-primary/45 transition-colors last:border-none">
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-[0.875rem] text-text-primary leading-tight">{ref.patientName || ref.staffName}</span>
                              <span className="text-[0.75rem] text-text-secondary mt-0.5 font-mono">{info.idLabel}: {info.idValue}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[0.875rem] text-text-primary">
                            {ref.hospitalName}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-bg-primary text-text-secondary border border-border-color">
                              {ref.urgencyLevel}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[0.85rem] text-text-secondary">
                            {new Date(ref.createdAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1 items-start">
                              <Badge status={ref.status} />
                              {ref.isResubmitted && ref.status === 'PENDING_ADMIN' && (
                                <span className="inline-flex items-center gap-1 text-[0.65rem] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                                  Resubmitted with Updates
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => {
                                setSelectedId(ref.id);
                                setViewMode('DETAIL');
                              }}
                              className="px-3 py-1.5 rounded bg-primary hover:bg-primary-hover text-white font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
                            >
                              Review Case
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="visible-mobile flex flex-col gap-3 p-4 bg-bg-secondary border border-border-color border-t-none rounded-b-xl">
              {filteredReferrals.length === 0 ? (
                <div className="text-center p-6 text-text-muted text-sm border border-border-color rounded-lg bg-bg-secondary">
                  No referrals found matching current filters.
                </div>
              ) : (
                filteredReferrals.map(ref => {
                  const info = getReferralIdInfo(ref);
                  return (
                    <div key={ref.id} className="bg-bg-primary border border-border-color rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-text-primary">{ref.patientName || ref.staffName}</span>
                          <span className="text-[0.7rem] text-text-muted mt-0.5 font-mono">{info.idLabel}: {info.idValue}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge status={ref.status} />
                          {ref.isResubmitted && ref.status === 'PENDING_ADMIN' && (
                            <span className="inline-flex items-center gap-1 text-[0.65rem] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                              Resubmitted with Updates
                            </span>
                          )}
                        </div>
                      </div>

                    <div className="flex flex-col gap-1.5 border-t border-border-color pt-2.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Clinic Partner:</span>
                        <span className="text-text-secondary font-semibold text-right max-w-[200px] truncate">{ref.hospitalName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Urgency:</span>
                        <span className="text-text-secondary font-bold uppercase">{ref.urgencyLevel}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Submitted:</span>
                        <span className="text-text-secondary font-semibold">
                          {new Date(ref.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedId(ref.id);
                        setViewMode('DETAIL');
                      }}
                      className="px-3 py-2 rounded bg-primary hover:bg-primary-hover text-white font-bold text-xs transition-all cursor-pointer text-center w-full mt-1.5"
                    >
                      Review Case File
                    </button>
                  </div>
                );
              })
            )}
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-4 w-full animate-fade-in">
          {/* Back Header navigation */}
          <div>
            <button
              onClick={() => {
                setViewMode('LIST');
                setActionType(null);
              }}
              className="px-4 py-2 font-bold text-sm flex items-center gap-2 border border-border-color rounded-lg bg-bg-secondary text-text-primary hover:bg-bg-primary transition-all cursor-pointer"
            >
              ← Back to Queue
            </button>
          </div>

          {/* Details Card */}
          {selectedRef && (
            <div className="w-full max-w-4xl mx-auto bg-bg-secondary p-6 sm:p-8 rounded-xl border border-border-color shadow-md flex flex-col gap-6">
              {/* Header Block */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-4">
                <div>
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">Referral Case File</span>
                  <h2 className="text-2xl font-extrabold text-text-primary m-0 mt-1">{selectedRef.patientName || selectedRef.staffName}</h2>
                  <p className="text-xs text-text-muted m-0 mt-1">Submitted: {new Date(selectedRef.createdAt).toLocaleString()} | Case ID: {selectedRef.id}</p>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status={selectedRef.status} />
                    {selectedRef.isResubmitted && selectedRef.status === 'PENDING_ADMIN' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                        Resubmitted with Updates
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-bg-primary text-text-secondary border border-border-color">
                    Urgency: {selectedRef.urgencyLevel}
                  </span>
                </div>
              </div>

              {/* Resubmitted Callout Banner */}
              {selectedRef.isResubmitted && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex flex-col gap-2 text-emerald-900 dark:text-emerald-200">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-xs uppercase tracking-wider flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                      Beneficiary Resubmitted with Requested Clarifications
                    </span>
                    {selectedRef.resubmittedAt && (
                      <span className="text-[0.7rem] text-emerald-600 dark:text-emerald-400 font-medium">
                        Resubmitted: {new Date(selectedRef.resubmittedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    )}
                  </div>
                  {selectedRef.staffResponseNotes && (
                    <div className="text-xs text-text-secondary m-0 bg-bg-primary/80 p-3 rounded-lg border border-emerald-500/20">
                      <strong className="text-text-primary block mb-1">Beneficiary Clarification Note:</strong>
                      <p className="m-0 leading-relaxed whitespace-pre-wrap">{selectedRef.staffResponseNotes}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Waiting on Beneficiary Banner */}
              {selectedRef.status === 'INFO_REQUESTED' && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex flex-col gap-2 text-amber-900 dark:text-amber-200">
                  <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    <HelpCircle size={16} />
                    <span>Awaiting Clarification / Resubmission from Beneficiary</span>
                  </div>
                  {selectedRef.moreInfoRequestedNotes && (
                    <div className="text-xs text-text-secondary m-0 bg-bg-primary/80 p-3 rounded-lg border border-amber-500/20">
                      <strong className="text-text-primary block mb-1">Admin's Requested Information:</strong>
                      <p className="m-0 leading-relaxed whitespace-pre-wrap">{selectedRef.moreInfoRequestedNotes}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Section 1: Patient & Provider Info Split Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Patient Info Column */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary border-b border-border-color pb-2 m-0 flex items-center gap-2">
                    <User size={16} className="text-primary" />
                    <span>Patient Demographics</span>
                  </h3>
                  {(() => {
                    const info = getReferralIdInfo(selectedRef);
                    return (
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-text-muted font-bold block mb-0.5">Patient Name</span>
                          <strong className="text-text-primary font-bold text-sm">{selectedRef.patientName || selectedRef.staffName}</strong>
                        </div>
                        <div>
                          <span className="text-text-muted font-bold block mb-0.5">{info.idLabel} No.</span>
                          <strong className="text-text-primary font-mono font-bold text-sm">{info.idValue}</strong>
                        </div>
                        <div>
                          <span className="text-text-muted font-bold block mb-0.5">Relationship</span>
                          <strong className="text-text-primary font-bold text-sm">{selectedRef.patientRelationship || 'Self'}</strong>
                        </div>
                        <div>
                          <span className="text-text-muted font-bold block mb-0.5">Age / Gender</span>
                          <strong className="text-text-primary font-bold text-sm">{selectedRef.patientAge ? `${selectedRef.patientAge} Yrs / ${selectedRef.patientSex}` : 'N/A'}</strong>
                        </div>
                        <div>
                          <span className="text-text-muted font-bold block mb-0.5">{info.deptLabel}</span>
                          <strong className="text-text-primary font-bold text-sm">{selectedRef.departmentAtExit || 'N/A'}</strong>
                        </div>
                        <div>
                          <span className="text-text-muted font-bold block mb-0.5">{info.branchLabel}</span>
                          <strong className="text-text-primary font-bold text-sm">{selectedRef.branchCenter || 'N/A'}</strong>
                        </div>
                        {selectedRef.statusAtExit && (
                          <div className="col-span-2">
                            <span className="text-text-muted font-bold block mb-0.5">{info.statusLabel}</span>
                            <strong className="text-text-primary font-bold text-sm">{selectedRef.statusAtExit}</strong>
                          </div>
                        )}
                        <div className="col-span-2">
                          <span className="text-text-muted font-bold block mb-0.5">Contact Telephone</span>
                          <strong className="text-text-primary font-bold text-sm flex items-center gap-1.5">
                            <Phone size={12} className="text-text-muted" />
                            {selectedRef.telephoneNumber || 'N/A'}
                          </strong>
                        </div>
                        {selectedRef.residentialAddress && (
                          <div className="col-span-2">
                            <span className="text-text-muted font-bold block mb-0.5">Residential Address</span>
                            <span className="text-text-secondary leading-relaxed font-semibold">{selectedRef.residentialAddress}</span>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* Provider Info Column */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary border-b border-border-color pb-2 m-0 flex items-center gap-2">
                    <Building size={16} className="text-primary" />
                    <span>Assigned Healthcare Provider</span>
                  </h3>
                  <div className="flex flex-col gap-3 text-xs">
                    <div>
                      <span className="text-text-muted font-bold block mb-0.5">Hospital / Clinic Partner</span>
                      <strong className="text-text-primary text-sm sm:text-base font-bold">{selectedRef.hospitalName}</strong>
                    </div>
                    <div>
                      <span className="text-text-muted font-bold block mb-0.5">Facility System ID</span>
                      <strong className="text-text-primary font-mono font-bold text-sm">{selectedRef.hospitalId}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Clinical Details */}
              <div className="flex flex-col gap-3 border-t border-border-color pt-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary m-0 flex items-center gap-2">
                  <Stethoscope size={16} className="text-primary" />
                  <span>Treatment Request Rationale</span>
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed bg-bg-primary border border-border-color rounded-lg p-4 m-0 whitespace-pre-line">
                  {selectedRef.diagnosisDescription}
                </p>
              </div>

              {/* Section 3: Attachments */}
              <div className="flex flex-col gap-3 border-t border-border-color pt-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary m-0 flex items-center gap-2">
                  <Paperclip size={16} className="text-primary" />
                  <span>Scanned Medical Attachments</span>
                </h3>
                {selectedRef.attachments.length === 0 ? (
                  <p className="text-text-muted text-xs m-0">No files uploaded.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedRef.attachments.map((file, idx) => (
                      <div key={idx} className="p-3 bg-bg-primary border border-border-color rounded-lg flex justify-between items-center shadow-sm">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText size={16} className="text-primary shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-xs text-text-primary truncate">{file.name}</span>
                            <span className="text-[0.7rem] text-text-muted mt-0.5">({file.size})</span>
                          </div>
                        </div>
                        <button className="p-2 rounded-lg border border-border-color bg-bg-secondary text-text-secondary hover:bg-bg-primary hover:text-primary transition-all flex items-center justify-center cursor-pointer font-bold shrink-0 ml-2" title="Download File">
                          <Download size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section B: Official Bank Management Authorizations (Admin Endorsements) */}
              {(selectedRef.branchControllerSignName || selectedRef.branchControllerSignatureImage || selectedRef.branchSupportSignName || selectedRef.branchSupportSignatureImage || selectedRef.treatmentReport?.branchControllerSignatureImage || selectedRef.treatmentReport?.branchSupportSignatureImage) && (
                <div className="bg-bg-primary border border-border-color rounded-xl p-5 flex flex-col gap-4 shadow-sm">
                  <div className="flex justify-between items-center border-b border-border-color pb-2">
                    <h4 className="font-bold text-sm text-text-primary m-0 flex items-center gap-2">
                      <PenTool size={16} className="text-primary" />
                      <span>Section B: Bank Management Authorizations (Official Endorsements)</span>
                    </h4>
                    <span className="text-[0.65rem] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      Approved &amp; Endorsed
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Branch Controller */}
                    <div className="bg-bg-secondary border border-border-color rounded-lg p-3 flex flex-col gap-2">
                      <span className="text-[0.65rem] font-bold uppercase tracking-wider text-text-muted">Branch Controller</span>
                      <span className="font-bold text-sm text-text-primary">
                        {selectedRef.branchControllerSignName || selectedRef.treatmentReport?.branchControllerSignName || 'Branch Controller'}
                      </span>
                      <div className="h-14 bg-bg-primary border border-border-color rounded flex items-center justify-center p-1">
                        {(selectedRef.branchControllerSignatureImage || selectedRef.treatmentReport?.branchControllerSignatureImage) ? (
                          <img
                            src={selectedRef.branchControllerSignatureImage || selectedRef.treatmentReport?.branchControllerSignatureImage}
                            alt="Branch Controller Signature"
                            className="max-h-12 max-w-full object-contain"
                          />
                        ) : (
                          <span className="italic text-text-muted text-xs">Official Signature on File</span>
                        )}
                      </div>
                      {(selectedRef.branchControllerSignDate || selectedRef.treatmentReport?.branchControllerSignDate) && (
                        <span className="text-[0.65rem] text-text-muted">
                          Endorsed: {new Date(selectedRef.branchControllerSignDate || selectedRef.treatmentReport!.branchControllerSignDate!).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      )}
                    </div>

                    {/* Branch Support */}
                    <div className="bg-bg-secondary border border-border-color rounded-lg p-3 flex flex-col gap-2">
                      <span className="text-[0.65rem] font-bold uppercase tracking-wider text-text-muted">Branch Support Officer</span>
                      <span className="font-bold text-sm text-text-primary">
                        {selectedRef.branchSupportSignName || selectedRef.treatmentReport?.branchSupportSignName || 'Branch Support Officer'}
                      </span>
                      <div className="h-14 bg-bg-primary border border-border-color rounded flex items-center justify-center p-1">
                        {(selectedRef.branchSupportSignatureImage || selectedRef.treatmentReport?.branchSupportSignatureImage) ? (
                          <img
                            src={selectedRef.branchSupportSignatureImage || selectedRef.treatmentReport?.branchSupportSignatureImage}
                            alt="Branch Support Signature"
                            className="max-h-12 max-w-full object-contain"
                          />
                        ) : (
                          <span className="italic text-text-muted text-xs">Official Signature on File</span>
                        )}
                      </div>
                      {(selectedRef.branchSupportSignDate || selectedRef.treatmentReport?.branchSupportSignDate) && (
                        <span className="text-[0.65rem] text-text-muted">
                          Endorsed: {new Date(selectedRef.branchSupportSignDate || selectedRef.treatmentReport!.branchSupportSignDate!).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Hospital Treatment Report Display */}
              {(selectedRef.status === 'TREATMENT_COMPLETED' || selectedRef.status === 'BILL_SUBMITTED' || selectedRef.status === 'BILL_REJECTED') && selectedRef.treatmentReport && (
                <div className={`border rounded-xl p-5 flex flex-col gap-4 shadow-sm mt-2 ${
                  selectedRef.status === 'TREATMENT_COMPLETED'
                    ? 'bg-success-bg border-success/20'
                    : selectedRef.status === 'BILL_REJECTED'
                      ? 'bg-rose-500/10 border-rose-500/30'
                      : 'bg-blue-500/10 border-blue-500/30'
                }`}>
                  <div className={`flex justify-between items-center border-b pb-2 ${
                    selectedRef.status === 'TREATMENT_COMPLETED'
                      ? 'border-success/15'
                      : selectedRef.status === 'BILL_REJECTED'
                        ? 'border-rose-500/20'
                        : 'border-blue-500/20'
                  }`}>
                    <h4 className={`font-bold text-sm flex items-center gap-2 m-0 ${
                      selectedRef.status === 'TREATMENT_COMPLETED'
                        ? 'text-success'
                        : selectedRef.status === 'BILL_REJECTED'
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-blue-700 dark:text-blue-400'
                    }`}>
                      {selectedRef.status === 'TREATMENT_COMPLETED' ? (
                        <FileCheck size={18} />
                      ) : selectedRef.status === 'BILL_REJECTED' ? (
                        <AlertTriangle size={18} />
                      ) : (
                        <Receipt size={18} />
                      )}
                      <span>
                        {selectedRef.status === 'TREATMENT_COMPLETED'
                          ? 'Completed Medical Report'
                          : selectedRef.status === 'BILL_REJECTED'
                            ? 'Medical Bill Disputed by Beneficiary'
                            : 'Medical Bill Submitted (Awaiting Beneficiary Approval)'}
                      </span>
                    </h4>
                    <span className={`font-bold text-xs ${
                      selectedRef.status === 'TREATMENT_COMPLETED'
                        ? 'text-success'
                        : selectedRef.status === 'BILL_REJECTED'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-blue-600 dark:text-blue-400'
                    }`}>
                      {selectedRef.status === 'TREATMENT_COMPLETED'
                        ? `Completed: ${new Date(selectedRef.treatmentReport.completedAt).toLocaleDateString()}`
                        : selectedRef.status === 'BILL_REJECTED'
                          ? 'Disputed / In Review'
                          : 'Awaiting Beneficiary Approval'}
                    </span>
                  </div>

                  {selectedRef.status === 'BILL_REJECTED' && selectedRef.treatmentReport.billRejectionReason && (
                    <div className="p-3.5 rounded-lg bg-rose-500/15 border border-rose-500/30 flex flex-col gap-1">
                      <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                        Beneficiary Dispute / Rejection Reason:
                      </span>
                      <p className="text-xs text-rose-900 dark:text-rose-200 m-0 font-medium whitespace-pre-wrap">
                        {selectedRef.treatmentReport.billRejectionReason}
                      </p>
                      {selectedRef.treatmentReport.billRejectedAt && (
                        <span className="text-[0.65rem] text-rose-700/80 dark:text-rose-400/80 mt-0.5">
                          Disputed on: {new Date(selectedRef.treatmentReport.billRejectedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-start text-xs">
                      <span className="font-semibold text-text-secondary">Confirmed Diagnosis:</span>
                      <span className="text-text-primary font-bold text-right max-w-[240px]">{selectedRef.treatmentReport.diagnosisConfirmed}</span>
                    </div>
                    <div className="flex justify-between items-start text-xs">
                      <span className="font-semibold text-text-secondary">Treatments Provided:</span>
                      <span className="text-text-primary font-bold text-right max-w-[240px]">{selectedRef.treatmentReport.treatmentProvided.split(' | ')[0]}</span>
                    </div>
                    <div className="flex justify-between items-start text-xs">
                      <span className="font-semibold text-text-secondary">Attending Physician:</span>
                      <span className="text-text-primary font-bold">{selectedRef.treatmentReport.physicianName}</span>
                    </div>
                    {selectedRef.treatmentReport.billingTotal !== undefined && (
                      <div className="flex justify-between items-center text-xs pt-1 border-t border-border-color/40">
                        <span className="font-semibold text-text-secondary">Total Certified Bill:</span>
                        <span className="font-mono font-extrabold text-sm text-primary">
                          ₦{selectedRef.treatmentReport.billingTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    )}
                    {selectedRef.treatmentReport.invoiceNo && (
                      <button
                        onClick={() => setShowDetailedReport(selectedRef)}
                        className="w-full sm:w-auto mt-2 px-4 py-2 font-bold text-xs flex items-center justify-center gap-2 rounded-lg border border-border-color bg-bg-primary text-text-primary hover:bg-bg-secondary transition-all cursor-pointer shadow-sm animate-pulse"
                      >
                        <FileText size={14} />
                        <span>View Official Medical Form & Bill</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Case Review History */}
              {(selectedRef.adminNotes || selectedRef.moreInfoRequestedNotes || selectedRef.staffResponseNotes) && (
                <div className="flex flex-col gap-3 border-t border-border-color pt-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary m-0 flex items-center gap-2">
                    <History size={16} className="text-primary" />
                    <span>Case Review & Clarification History</span>
                  </h3>
                  <div className="flex flex-col gap-3">
                    {selectedRef.moreInfoRequestedNotes && (
                      <div className="p-4 rounded-lg border-l-4 bg-amber-500/10 border-amber-500 flex flex-col gap-1.5 shadow-sm">
                        <span className="text-[0.65rem] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 font-extrabold">
                          Admin Information Clarification Request
                        </span>
                        <p className="text-xs text-text-secondary leading-relaxed m-0 whitespace-pre-wrap">{selectedRef.moreInfoRequestedNotes}</p>
                      </div>
                    )}

                    {selectedRef.staffResponseNotes && (
                      <div className="p-4 rounded-lg border-l-4 bg-emerald-500/10 border-emerald-500 flex flex-col gap-1.5 shadow-sm">
                        <div className="flex justify-between items-center flex-wrap gap-2">
                          <span className="text-[0.65rem] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-extrabold">
                            Beneficiary Clarification & Resubmission Note
                          </span>
                          {selectedRef.resubmittedAt && (
                            <span className="text-[0.7rem] text-emerald-600 dark:text-emerald-400">
                              {new Date(selectedRef.resubmittedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-text-secondary leading-relaxed m-0 whitespace-pre-wrap">{selectedRef.staffResponseNotes}</p>
                      </div>
                    )}

                    {selectedRef.adminNotes && (
                      <div className="p-4 rounded-lg border-l-4 bg-primary-lightest border-primary flex flex-col gap-1.5 shadow-sm">
                        <span className="text-[0.65rem] font-bold uppercase tracking-wider text-primary">Admin Review Decision Notes</span>
                        <p className="text-xs text-text-secondary leading-relaxed m-0 whitespace-pre-wrap">{selectedRef.adminNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Decision Interactive Actions Area */}
              {(selectedRef.status === 'PENDING_ADMIN' || selectedRef.status === 'INFO_REQUESTED') && (
                <div className="border-t border-border-color pt-6 mt-2 flex flex-col gap-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary m-0 flex items-center gap-2">
                    <Activity size={16} className="text-primary" />
                    <span>Review Decision & Authorization</span>
                  </h3>

                  {!actionType ? (
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                      <button
                        onClick={handleOpenApprove}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white py-3 px-4 rounded-lg font-bold text-sm transition-all shadow-sm cursor-pointer"
                      >
                        <CheckCircle size={18} />
                        <span>Approve &amp; Forward</span>
                      </button>
                      <button
                        onClick={() => setActionType('MORE_INFO')}
                        className="flex-1 flex items-center justify-center gap-2 bg-bg-primary border border-border-color hover:bg-bg-secondary text-primary py-3 px-4 rounded-lg font-bold text-sm transition-all cursor-pointer"
                      >
                        <HelpCircle size={18} />
                        <span>Request Information</span>
                      </button>
                      <button
                        onClick={() => setActionType('REJECT')}
                        className="flex-1 flex items-center justify-center gap-2 bg-bg-primary border border-border-color hover:bg-bg-secondary text-danger py-3 px-4 rounded-lg font-bold text-sm transition-all cursor-pointer"
                      >
                        <XCircle size={18} />
                        <span>Reject Request</span>
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleActionSubmit} className="bg-bg-primary border border-border-color rounded-xl p-5 flex flex-col gap-4 animate-fade-in">
                      <div className="flex justify-between items-center border-b border-border-color pb-2">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary m-0">
                          {actionType === 'APPROVE'
                            ? 'Confirm Approval and Forwarding'
                            : actionType === 'REJECT'
                              ? 'Reject Referral request'
                              : 'Request Further Clarification'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setActionType(null)}
                          className="px-2.5 py-1 text-xs rounded border border-border-color bg-bg-secondary text-text-secondary hover:bg-bg-primary transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      {presetNotice && (
                        <div className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${presetNotice.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'}`}>
                          <Sparkles size={15} />
                          <span className="font-semibold">{presetNotice.message}</span>
                        </div>
                      )}

                      {actionType === 'APPROVE' && (
                        <div className="flex flex-col gap-4">
                          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-primary m-0 flex items-center gap-1.5 mb-1">
                              <PenTool size={14} />
                              <span>Section B: Bank Management Authorizations (Official Endorsements)</span>
                            </h5>
                            <p className="text-[0.7rem] text-text-muted m-0">
                              As Admin, affix official Branch Controller and Branch Support endorsements. Saved signatures are automatically loaded from your presets.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Card 1: Branch Controller Endorsement */}
                            <div className="bg-bg-secondary border border-border-color rounded-xl p-4 flex flex-col gap-3">
                              <div className="flex justify-between items-center border-b border-border-color pb-2 flex-wrap gap-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold uppercase text-primary tracking-wide">1. Branch Controller</span>
                                  {savedAdminSignatures?.branchController?.signatureImage && controllerMode === 'SAVED' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.62rem] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                      <ShieldCheck size={11} />
                                      Saved Preset
                                    </span>
                                  )}
                                </div>

                                {savedAdminSignatures?.branchController?.signatureImage && controllerMode === 'SAVED' ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setControllerMode('CUSTOM')}
                                      className="px-2 py-0.5 text-[0.65rem] font-bold rounded bg-bg-primary hover:bg-bg-primary/80 border border-border-color text-text-secondary hover:text-text-primary transition-all cursor-pointer"
                                      title="Draw or upload a new signature"
                                    >
                                      ✏️ Change
                                    </button>
                                    <button
                                      type="button"
                                      onClick={handleDeleteControllerPreset}
                                      className="px-2 py-0.5 text-[0.65rem] font-bold rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 transition-all cursor-pointer flex items-center gap-1"
                                      title="Delete saved preset"
                                    >
                                      <Trash2 size={11} />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    {savedAdminSignatures?.branchController?.signatureImage && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setBranchControllerSignName(savedAdminSignatures.branchController!.name);
                                          setBranchControllerSignatureDataUrl(savedAdminSignatures.branchController!.signatureImage);
                                          setControllerMode('SAVED');
                                        }}
                                        className="px-2 py-0.5 text-[0.65rem] font-bold rounded bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 transition-all cursor-pointer flex items-center gap-1"
                                      >
                                        <RotateCcw size={10} />
                                        <span>Use Preset</span>
                                      </button>
                                    )}
                                    <div className="flex bg-bg-primary border border-border-color rounded p-0.5 text-[0.65rem] font-bold">
                                      <button
                                        type="button"
                                        onClick={() => setBranchControllerSignMethod('DRAW')}
                                        className={`px-2 py-0.5 rounded cursor-pointer transition-all ${branchControllerSignMethod === 'DRAW' ? 'bg-primary text-white' : 'text-text-muted'}`}
                                      >
                                        Draw
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setBranchControllerSignMethod('UPLOAD')}
                                        className={`px-2 py-0.5 rounded cursor-pointer transition-all ${branchControllerSignMethod === 'UPLOAD' ? 'bg-primary text-white' : 'text-text-muted'}`}
                                      >
                                        Upload
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-[0.7rem] font-bold text-text-secondary uppercase">Controller Name</label>
                                <input
                                  type="text"
                                  className="px-2.5 py-1.5 text-xs rounded border border-border-color bg-bg-primary text-text-primary outline-none focus:border-primary font-semibold"
                                  placeholder="e.g. Alh. Ibrahim Garba"
                                  value={branchControllerSignName}
                                  onChange={e => setBranchControllerSignName(e.target.value)}
                                  required
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <div className="flex justify-between items-center">
                                  <label className="text-[0.7rem] font-bold text-text-secondary uppercase">Official Signature</label>
                                  {controllerMode === 'SAVED' && (
                                    <span className="text-[0.65rem] text-emerald-400 font-semibold">✓ Auto-applied from preset</span>
                                  )}
                                </div>

                                {branchControllerSignatureDataUrl ? (
                                  <div className="relative bg-bg-primary border border-border-color rounded-lg p-2 text-center h-18 flex items-center justify-center">
                                    <img src={branchControllerSignatureDataUrl} alt="Branch Controller Signature" className="max-h-14 max-w-full object-contain" />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setBranchControllerSignatureDataUrl('');
                                        setControllerMode('CUSTOM');
                                      }}
                                      className="absolute top-1.5 right-1.5 bg-rose-500/20 text-rose-500 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-rose-500 hover:text-white cursor-pointer"
                                      title="Clear signature"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : branchControllerSignMethod === 'DRAW' ? (
                                  <button
                                    type="button"
                                    onClick={() => setActiveSignModal('BRANCH_CONTROLLER')}
                                    className="p-3 border-2 border-dashed border-border-color hover:border-primary rounded-lg bg-bg-primary text-xs font-bold text-primary flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                                  >
                                    <span>✍️</span>
                                    <span>Click to Draw Signature</span>
                                  </button>
                                ) : (
                                  <label className="p-3 border-2 border-dashed border-border-color hover:border-primary rounded-lg bg-bg-primary text-xs font-bold text-primary flex flex-col items-center justify-center gap-1 cursor-pointer transition-all">
                                    <Upload size={16} />
                                    <span>Upload Signature Image</span>
                                    <span className="text-[0.65rem] text-text-muted font-normal">PNG or JPG</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={e => {
                                        if (e.target.files?.[0]) {
                                          handleImageUpload(e.target.files[0], setBranchControllerSignatureDataUrl);
                                        }
                                      }}
                                    />
                                  </label>
                                )}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <label className="text-[0.7rem] font-bold text-text-secondary uppercase">Date Endorsed</label>
                                  <input
                                    type="date"
                                    className="px-2.5 py-1.5 text-xs rounded border border-border-color bg-bg-primary text-text-primary outline-none focus:border-primary font-semibold"
                                    value={branchControllerSignDate}
                                    onChange={e => setBranchControllerSignDate(e.target.value)}
                                    required
                                  />
                                </div>

                                {controllerMode === 'CUSTOM' && branchControllerSignatureDataUrl && (
                                  <div className="flex flex-col justify-end">
                                    <button
                                      type="button"
                                      onClick={handleSaveControllerPresetNow}
                                      className="px-2.5 py-1.5 text-xs font-bold rounded bg-primary hover:bg-primary-hover text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                                    >
                                      <Save size={12} />
                                      <span>Save as Preset</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              {controllerMode === 'CUSTOM' && (
                                <label className="flex items-center gap-2 text-[0.7rem] text-text-muted cursor-pointer mt-1 select-none">
                                  <input
                                    type="checkbox"
                                    checked={saveControllerAsDefault}
                                    onChange={e => setSaveControllerAsDefault(e.target.checked)}
                                    className="rounded border-border-color text-primary focus:ring-0"
                                  />
                                  <span>Save as permanent signature preset for future approvals</span>
                                </label>
                              )}
                            </div>

                            {/* Card 2: Branch Support Endorsement */}
                            <div className="bg-bg-secondary border border-border-color rounded-xl p-4 flex flex-col gap-3">
                              <div className="flex justify-between items-center border-b border-border-color pb-2 flex-wrap gap-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold uppercase text-primary tracking-wide">2. Branch Support Officer</span>
                                  {savedAdminSignatures?.branchSupport?.signatureImage && supportMode === 'SAVED' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.62rem] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                      <ShieldCheck size={11} />
                                      Saved Preset
                                    </span>
                                  )}
                                </div>

                                {savedAdminSignatures?.branchSupport?.signatureImage && supportMode === 'SAVED' ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setSupportMode('CUSTOM')}
                                      className="px-2 py-0.5 text-[0.65rem] font-bold rounded bg-bg-primary hover:bg-bg-primary/80 border border-border-color text-text-secondary hover:text-text-primary transition-all cursor-pointer"
                                      title="Draw or upload a new signature"
                                    >
                                      ✏️ Change
                                    </button>
                                    <button
                                      type="button"
                                      onClick={handleDeleteSupportPreset}
                                      className="px-2 py-0.5 text-[0.65rem] font-bold rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 transition-all cursor-pointer flex items-center gap-1"
                                      title="Delete saved preset"
                                    >
                                      <Trash2 size={11} />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    {savedAdminSignatures?.branchSupport?.signatureImage && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setBranchSupportSignName(savedAdminSignatures.branchSupport!.name);
                                          setBranchSupportSignatureDataUrl(savedAdminSignatures.branchSupport!.signatureImage);
                                          setSupportMode('SAVED');
                                        }}
                                        className="px-2 py-0.5 text-[0.65rem] font-bold rounded bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 transition-all cursor-pointer flex items-center gap-1"
                                      >
                                        <RotateCcw size={10} />
                                        <span>Use Preset</span>
                                      </button>
                                    )}
                                    <div className="flex bg-bg-primary border border-border-color rounded p-0.5 text-[0.65rem] font-bold">
                                      <button
                                        type="button"
                                        onClick={() => setBranchSupportSignMethod('DRAW')}
                                        className={`px-2 py-0.5 rounded cursor-pointer transition-all ${branchSupportSignMethod === 'DRAW' ? 'bg-primary text-white' : 'text-text-muted'}`}
                                      >
                                        Draw
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setBranchSupportSignMethod('UPLOAD')}
                                        className={`px-2 py-0.5 rounded cursor-pointer transition-all ${branchSupportSignMethod === 'UPLOAD' ? 'bg-primary text-white' : 'text-text-muted'}`}
                                      >
                                        Upload
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-[0.7rem] font-bold text-text-secondary uppercase">Officer Name</label>
                                <input
                                  type="text"
                                  className="px-2.5 py-1.5 text-xs rounded border border-border-color bg-bg-primary text-text-primary outline-none focus:border-primary font-semibold"
                                  placeholder="e.g. Mrs. Ngozi Adeleke"
                                  value={branchSupportSignName}
                                  onChange={e => setBranchSupportSignName(e.target.value)}
                                  required
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <div className="flex justify-between items-center">
                                  <label className="text-[0.7rem] font-bold text-text-secondary uppercase">Official Signature</label>
                                  {supportMode === 'SAVED' && (
                                    <span className="text-[0.65rem] text-emerald-400 font-semibold">✓ Auto-applied from preset</span>
                                  )}
                                </div>

                                {branchSupportSignatureDataUrl ? (
                                  <div className="relative bg-bg-primary border border-border-color rounded-lg p-2 text-center h-18 flex items-center justify-center">
                                    <img src={branchSupportSignatureDataUrl} alt="Branch Support Signature" className="max-h-14 max-w-full object-contain" />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setBranchSupportSignatureDataUrl('');
                                        setSupportMode('CUSTOM');
                                      }}
                                      className="absolute top-1.5 right-1.5 bg-rose-500/20 text-rose-500 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-rose-500 hover:text-white cursor-pointer"
                                      title="Clear signature"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : branchSupportSignMethod === 'DRAW' ? (
                                  <button
                                    type="button"
                                    onClick={() => setActiveSignModal('BRANCH_SUPPORT')}
                                    className="p-3 border-2 border-dashed border-border-color hover:border-primary rounded-lg bg-bg-primary text-xs font-bold text-primary flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                                  >
                                    <span>✍️</span>
                                    <span>Click to Draw Signature</span>
                                  </button>
                                ) : (
                                  <label className="p-3 border-2 border-dashed border-border-color hover:border-primary rounded-lg bg-bg-primary text-xs font-bold text-primary flex flex-col items-center justify-center gap-1 cursor-pointer transition-all">
                                    <Upload size={16} />
                                    <span>Upload Signature Image</span>
                                    <span className="text-[0.65rem] text-text-muted font-normal">PNG or JPG</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={e => {
                                        if (e.target.files?.[0]) {
                                          handleImageUpload(e.target.files[0], setBranchSupportSignatureDataUrl);
                                        }
                                      }}
                                    />
                                  </label>
                                )}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <label className="text-[0.7rem] font-bold text-text-secondary uppercase">Date Endorsed</label>
                                  <input
                                    type="date"
                                    className="px-2.5 py-1.5 text-xs rounded border border-border-color bg-bg-primary text-text-primary outline-none focus:border-primary font-semibold"
                                    value={branchSupportSignDate}
                                    onChange={e => setBranchSupportSignDate(e.target.value)}
                                    required
                                  />
                                </div>

                                {supportMode === 'CUSTOM' && branchSupportSignatureDataUrl && (
                                  <div className="flex flex-col justify-end">
                                    <button
                                      type="button"
                                      onClick={handleSaveSupportPresetNow}
                                      className="px-2.5 py-1.5 text-xs font-bold rounded bg-primary hover:bg-primary-hover text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                                    >
                                      <Save size={12} />
                                      <span>Save as Preset</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              {supportMode === 'CUSTOM' && (
                                <label className="flex items-center gap-2 text-[0.7rem] text-text-muted cursor-pointer mt-1 select-none">
                                  <input
                                    type="checkbox"
                                    checked={saveSupportAsDefault}
                                    onChange={e => setSaveSupportAsDefault(e.target.checked)}
                                    className="rounded border-border-color text-primary focus:ring-0"
                                  />
                                  <span>Save as permanent signature preset for future approvals</span>
                                </label>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary" htmlFor="admin-notes-approve">Administrative Approval Instructions (Optional)</label>
                            <textarea
                              id="admin-notes-approve"
                              className="px-3 py-2 text-xs rounded-lg border border-border-color bg-bg-secondary text-text-primary outline-none focus:border-primary transition-all"
                              rows={2}
                              placeholder="Add specific treatment instructions or referral limit notes..."
                              value={adminNotes}
                              onChange={e => setAdminNotes(e.target.value)}
                            />
                            <p className="text-[0.7rem] text-text-muted m-0">
                              Confirming will attach these official bank endorsements and route the approved case directly to <strong>{selectedRef.hospitalName}</strong>.
                            </p>
                          </div>
                        </div>
                      )}

                      {actionType === 'REJECT' && (
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-text-secondary" htmlFor="admin-notes-reject">Rejection Rationale (Required)</label>
                          <textarea
                            id="admin-notes-reject"
                            className="px-3 py-2 text-xs rounded-lg border border-border-color bg-bg-secondary text-text-primary outline-none focus:border-primary transition-all"
                            rows={3}
                            placeholder="Explain why this medical request was rejected (e.g. treatments not covered, files illegible)..."
                            value={adminNotes}
                            onChange={e => setAdminNotes(e.target.value)}
                            required
                          />
                        </div>
                      )}

                      {actionType === 'MORE_INFO' && (
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-text-secondary" htmlFor="info-notes-input">Details Needed from Staff Member (Required)</label>
                          <textarea
                            id="info-notes-input"
                            className="px-3 py-2 text-xs rounded-lg border border-border-color bg-bg-secondary text-text-primary outline-none focus:border-primary transition-all"
                            rows={3}
                            placeholder="List the specific questions or missing documents you need the staff member to address..."
                            value={moreInfoNotes}
                            onChange={e => setMoreInfoNotes(e.target.value)}
                            required
                          />
                        </div>
                      )}

                      <button 
                        type="submit" 
                        className="w-full py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-bold text-xs transition-all shadow-sm cursor-pointer mt-1"
                        disabled={actionLoading}
                      >
                        {actionLoading ? 'Saving action...' : 'Confirm Action'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {selectedRef.status === 'BILL_SUBMITTED' && (
                <div className="border-t border-border-color pt-6 mt-6 flex flex-col gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary m-0 flex items-center gap-2"><Receipt size={16} className="text-primary" />Beneficiary Bill Exception</h3>
                  <p className="text-xs text-text-secondary m-0">Use this only when the beneficiary cannot sign. The original beneficiary remains on the bill and the admin action is retained in the audit record.</p>
                  <button
                    type="button"
                    onClick={() => { setCaseReason(''); setCaseDialogError(null); setCaseDialog('BILL'); }}
                    className="w-full sm:w-auto px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all cursor-pointer"
                  >Approve Bill on Beneficiary's Behalf</button>
                </div>
              )}

              {['PENDING_ADMIN', 'INFO_REQUESTED', 'APPROVED_FORWARDED', 'ACCEPTED'].includes(selectedRef.status) && (
                <div className="border-t border-border-color pt-6 mt-6 flex flex-col gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-danger m-0 flex items-center gap-2"><XCircle size={16} />Cancel Referral / No Show</h3>
                  <p className="text-xs text-text-secondary m-0">Cancellation is not a discharge: it creates no treatment completion or medical-bill certification.</p>
                  <button
                    type="button"
                    onClick={() => { setCaseReason(''); setCaseDialogError(null); setCaseDialog('CANCEL'); }}
                    className="w-full sm:w-auto px-4 py-3 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 font-bold text-sm transition-all cursor-pointer"
                  >Cancel Referral</button>
                </div>
              )}

              {selectedRef.status === 'CANCELLED' && (
                <div className="border-t border-border-color pt-6 mt-6 text-xs text-text-secondary">
                  <strong className="text-danger">Cancelled referral — not discharged.</strong><br />
                  {selectedRef.cancelledByName || 'System'} cancelled this case {selectedRef.cancelledAt ? `on ${new Date(selectedRef.cancelledAt).toLocaleString()}` : ''}.<br />
                  Reason: {selectedRef.cancellationReason || 'No reason recorded.'}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {caseDialog && selectedRef && createPortal(
        <div className="fixed inset-0 z-[1200] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={async e => { e.preventDefault(); if (!caseReason.trim()) { setCaseDialogError('Please provide a reason to continue.'); return; } const result = caseDialog === 'BILL' ? await approveMedicalBill(selectedRef.id, { onBehalfReason: caseReason, confirmedName: selectedRef.patientName || selectedRef.staffName }) : await cancelReferral(selectedRef.id, caseReason); if (result.success) { setCaseDialog(null); setPresetNotice({ type: 'success', message: result.message }); } else setCaseDialogError(result.message); }} className="w-full max-w-lg rounded-2xl border border-border-color bg-bg-secondary shadow-2xl p-6 flex flex-col gap-4">
            <div><h3 className="m-0 text-lg font-extrabold text-text-primary">{caseDialog === 'BILL' ? 'Approve bill on beneficiary\'s behalf' : 'Cancel referral'}</h3><p className="mt-1 mb-0 text-sm text-text-secondary">{caseDialog === 'BILL' ? 'This will retain the beneficiary name and record your approval in the audit trail.' : 'This is a cancellation, not a clinical discharge or bill approval.'}</p></div>
            <textarea autoFocus required rows={4} value={caseReason} onChange={e => setCaseReason(e.target.value)} placeholder={caseDialog === 'BILL' ? 'Why is the beneficiary unable to sign?' : 'Why is this referral being cancelled?'} className="p-3 rounded-lg border border-border-color bg-bg-primary text-text-primary text-sm outline-none" />
            {caseDialogError && <p className="m-0 text-sm text-danger font-semibold">{caseDialogError}</p>}
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setCaseDialog(null)} className="px-4 py-2 rounded-lg border border-border-color bg-bg-primary text-text-secondary font-bold cursor-pointer">Back</button><button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white font-bold cursor-pointer">Confirm</button></div>
          </form>
        </div>, document.body
      )}

      {/* VIEW COMPLETED DISCHARGE CASE SUMMARY MODAL (Section C & D Paper Style) */}
      {showDetailedReport && createPortal(
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] z-[1100] flex justify-center items-start overflow-y-auto p-4 sm:p-8 animate-fade-in" onClick={() => setShowDetailedReport(null)}>
          <div className="bg-bg-secondary border border-border-color rounded-xl shadow-2xl w-full max-w-[1020px] mx-auto flex flex-col relative animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-5 border-b border-border-color">
              <div className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase">Discharged & Certified Case File</div>
              <button className="bg-transparent border-none text-text-secondary cursor-pointer p-1.5 rounded-full hover:bg-bg-primary transition-all flex items-center justify-center" onClick={() => setShowDetailedReport(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[calc(100vh-110px)] p-6 sm:p-10 bg-white text-slate-800 rounded-b-xl responsive-paper-body">
              {/* Official CBN Header + Sections A & B */}
              <CbnMedicalFormTop referral={showDetailedReport} />

              {showDetailedReport.treatmentReport && (
                <div className="flex flex-col gap-6 text-xs text-slate-700">
                  {/* SECTION C SUMMARY */}
                  <div className="border border-slate-300 rounded p-5 bg-white">
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase -mx-5 -mt-5 mb-5 px-5 py-2.5 bg-slate-100 border-b border-slate-300 rounded-t">(C) COMPLETED BY THE HOSPITAL/CLINIC</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2 border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">HOSPITAL/CLINIC NAME</span>
                        <p className="font-extrabold text-sm text-slate-900 m-0 mt-0.5">{showDetailedReport.treatmentReport.hospitalClinicName || showDetailedReport.hospitalName}</p>
                      </div>

                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">CARE SETTING TYPE</span>
                        <p className="font-semibold text-slate-900 m-0 mt-0.5">{showDetailedReport.treatmentReport.careType === 'OPD' ? 'OPD (OUT-PATIENT)' : 'IN-PATIENT'}</p>
                      </div>

                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">HOSPITAL BILL INVOICE NO.</span>
                        <p className="font-mono font-extrabold text-emerald-600 m-0 mt-0.5 text-sm">{showDetailedReport.treatmentReport.invoiceNo || 'N/A'}</p>
                      </div>

                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">TIME REPORTED AT HOSPITAL</span>
                        <p className="text-slate-900 m-0 mt-0.5 font-medium">{showDetailedReport.treatmentReport.timeReported || 'N/A'}</p>
                      </div>

                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">DATE OF ADMISSION</span>
                        <p className="text-slate-900 m-0 mt-0.5 font-medium">
                          {showDetailedReport.treatmentReport.dateOfAdmission
                            ? new Date(showDetailedReport.treatmentReport.dateOfAdmission).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })
                            : 'N/A'}
                        </p>
                      </div>

                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">ATTENDING DOCTOR</span>
                        <p className="font-semibold text-slate-900 m-0 mt-0.5">{showDetailedReport.treatmentReport.attendingDoctor || showDetailedReport.treatmentReport.physicianName}</p>
                      </div>

                      <div className="border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">TEL (OFFICE)</span>
                        <p className="text-slate-900 m-0 mt-0.5 font-medium">{showDetailedReport.treatmentReport.telOffice || 'N/A'}</p>
                      </div>

                      <div className="md:col-span-2 border-b border-dashed border-slate-200 pb-2">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">TEL (RESIDENT/MOBILE)</span>
                        <p className="text-slate-900 m-0 mt-0.5 font-medium">{showDetailedReport.treatmentReport.telOffice || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  {/* CLINICAL REPORTS SUMMARY */}
                  <div className="border border-slate-300 rounded p-5 bg-white">
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase -mx-5 -mt-5 mb-5 px-5 py-2.5 bg-slate-100 border-b border-slate-300 rounded-t">CLINICAL REPORTS</h4>

                    <div className="grid grid-cols-1 md:grid-cols-12 border border-slate-400 rounded overflow-hidden">
                      <div className="md:col-span-7 p-4 border-b md:border-b-0 md:border-r border-slate-400 bg-white flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                          <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">DIAGNOSIS (CONFIRMED CLINICAL FINDINGS)</span>
                          <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs leading-relaxed text-slate-700 min-h-[100px] whitespace-pre-wrap font-medium">
                            {showDetailedReport.treatmentReport.diagnosisConfirmed}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">MEDICATIONS PRESCRIBED & THERAPIES</span>
                          <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs leading-relaxed text-slate-700 min-h-[100px] whitespace-pre-wrap font-medium">
                            {showDetailedReport.treatmentReport.clinicalMedications || 'No medications recorded.'}
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-5 p-4 bg-slate-50 flex flex-col gap-1">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">INVESTIGATION (PATHOLOGY, RADIOLOGY, ETC.)</span>
                        <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs leading-relaxed text-slate-700 md:min-h-[235px] whitespace-pre-wrap font-medium">
                          {showDetailedReport.treatmentReport.clinicalInvestigation || 'No investigations recorded.'}
                        </div>
                      </div>
                    </div>

                    {showDetailedReport.treatmentReport.treatmentProvided && !showDetailedReport.treatmentReport.treatmentProvided.startsWith('Investigations:') && (
                      <div className="flex flex-col gap-1 mt-4">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">CLINICAL OVERVIEW & SUMMARY</span>
                        <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
                          {showDetailedReport.treatmentReport.treatmentProvided.split(' | ')[0]}
                        </div>
                      </div>
                    )}

                    {/* Doctor verification details */}
                    <div className="flex flex-col sm:flex-row gap-4 items-end bg-slate-50 border border-slate-200 rounded p-4 mt-4">
                      <div className="flex-1 min-w-0 w-full">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">ATTENDING PHYSICIAN</span>
                        <p className="font-extrabold text-sm text-slate-900 m-0 mt-1">{showDetailedReport.treatmentReport.attendingDoctor || showDetailedReport.treatmentReport.physicianName}</p>
                      </div>

                      <div className="flex-1 w-full">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">DOCTOR'S DIGITAL SIGNATURE</span>
                        <div className="h-12 border border-slate-300 bg-slate-50 flex items-center justify-center rounded overflow-hidden">
                          {showDetailedReport.treatmentReport.doctorSignatureImage ? (
                            <img
                              src={showDetailedReport.treatmentReport.doctorSignatureImage}
                              alt="Doctor Signature"
                              className="max-h-11 max-w-full object-contain"
                            />
                          ) : (
                            <span className="font-serif italic text-blue-800 text-2xl tracking-wide">{showDetailedReport.treatmentReport.attendingDoctor || showDetailedReport.treatmentReport.physicianName}</span>
                          )}
                        </div>
                      </div>

                      <div className="w-full sm:w-[120px]">
                        <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">DATE SIGNED</span>
                        <p className="text-slate-900 font-medium m-0 mt-1.5">
                          {showDetailedReport.treatmentReport.doctorSignDate
                            ? new Date(showDetailedReport.treatmentReport.doctorSignDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                            : 'N/A'}
                        </p>
                      </div>
                    </div>

                    {/* Branch Controller & Branch Support Endorsements */}
                    {(showDetailedReport.branchControllerSignatureImage || showDetailedReport.branchControllerSignName || showDetailedReport.treatmentReport.branchControllerSignatureImage || showDetailedReport.treatmentReport.branchControllerSignName || showDetailedReport.branchSupportSignatureImage || showDetailedReport.branchSupportSignName || showDetailedReport.treatmentReport.branchSupportSignatureImage || showDetailedReport.treatmentReport.branchSupportSignName) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        {/* Branch Controller */}
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                          <span className="block text-[0.65rem] font-extrabold text-primary uppercase mb-1">
                            BRANCH CONTROLLER ENDORSEMENT
                          </span>
                          <div className="flex flex-col gap-1">
                            <div className="text-xs">
                              <span className="text-slate-500 font-semibold uppercase text-[0.65rem]">Name: </span>
                              <strong className="text-slate-900">{showDetailedReport.treatmentReport.branchControllerSignName || showDetailedReport.branchControllerSignName || 'Branch Controller'}</strong>
                            </div>
                            <div className="h-12 border border-slate-300 bg-white flex items-center justify-center rounded overflow-hidden">
                              {(showDetailedReport.treatmentReport.branchControllerSignatureImage || showDetailedReport.branchControllerSignatureImage) ? (
                                <img
                                  src={showDetailedReport.treatmentReport.branchControllerSignatureImage || showDetailedReport.branchControllerSignatureImage}
                                  alt="Branch Controller Signature"
                                  className="max-h-10 max-w-full object-contain"
                                />
                              ) : (
                                <span className="font-serif italic text-blue-900 text-xl">{showDetailedReport.treatmentReport.branchControllerSignName || showDetailedReport.branchControllerSignName || 'Endorsed'}</span>
                              )}
                            </div>
                            {(showDetailedReport.treatmentReport.branchControllerSignDate || showDetailedReport.branchControllerSignDate) && (
                              <span className="text-[0.65rem] text-slate-500">
                                Endorsed: {new Date(showDetailedReport.treatmentReport.branchControllerSignDate || showDetailedReport.branchControllerSignDate!).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Branch Support */}
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                          <span className="block text-[0.65rem] font-extrabold text-primary uppercase mb-1">
                            BRANCH SUPPORT ENDORSEMENT
                          </span>
                          <div className="flex flex-col gap-1">
                            <div className="text-xs">
                              <span className="text-slate-500 font-semibold uppercase text-[0.65rem]">Name: </span>
                              <strong className="text-slate-900">{showDetailedReport.treatmentReport.branchSupportSignName || showDetailedReport.branchSupportSignName || 'Branch Support Officer'}</strong>
                            </div>
                            <div className="h-12 border border-slate-300 bg-white flex items-center justify-center rounded overflow-hidden">
                              {(showDetailedReport.treatmentReport.branchSupportSignatureImage || showDetailedReport.branchSupportSignatureImage) ? (
                                <img
                                  src={showDetailedReport.treatmentReport.branchSupportSignatureImage || showDetailedReport.branchSupportSignatureImage}
                                  alt="Branch Support Signature"
                                  className="max-h-10 max-w-full object-contain"
                                />
                              ) : (
                                <span className="font-serif italic text-blue-900 text-xl">{showDetailedReport.treatmentReport.branchSupportSignName || showDetailedReport.branchSupportSignName || 'Endorsed'}</span>
                              )}
                            </div>
                            {(showDetailedReport.treatmentReport.branchSupportSignDate || showDetailedReport.branchSupportSignDate) && (
                              <span className="text-[0.65rem] text-slate-500">
                                Endorsed: {new Date(showDetailedReport.treatmentReport.branchSupportSignDate || showDetailedReport.branchSupportSignDate!).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION D BILLING SUMMARY */}
                  <div className="border border-slate-300 rounded p-5 bg-white">
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase -mx-5 -mt-5 mb-5 px-5 py-2.5 bg-slate-100 border-b border-slate-300 rounded-t">(D) MEDICAL BILL / INVOICE SUMMARY</h4>

                    <div className="billing-table-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: '4px' }}>
                      <table className="w-full border-collapse min-w-[500px]">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="w-16 text-center text-[0.65rem] font-bold text-slate-600 py-2 px-3 border-b-2 border-slate-300 uppercase">S/NO</th>
                            <th className="text-left text-[0.65rem] font-bold text-slate-600 py-2 px-3 border-b-2 border-slate-300 uppercase">BILL ITEM / SERVICE DESCRIPTION</th>
                            <th className="w-40 text-center text-[0.65rem] font-bold text-slate-600 py-2 px-3 border-b-2 border-slate-300 uppercase">UNITS / MULTIPLIER</th>
                            <th className="w-44 text-right text-[0.65rem] font-bold text-slate-600 py-2 px-3 border-b-2 border-slate-300 uppercase">COST (₦)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {showDetailedReport.treatmentReport.billingRegistration ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">1</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Registration / Administration Fee</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingRegistration.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingConsultation ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">2</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Professional Consultation Fee</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingConsultation.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingBeddingAmount ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">3</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Bedding / Ward Accommodation</td>
                              <td className="py-2 px-3 text-center text-slate-500">{showDetailedReport.treatmentReport.billingBeddingDays || 0} Days</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingBeddingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingFeedingAmount ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">4</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Catering / Patient Feeding Services</td>
                              <td className="py-2 px-3 text-center text-slate-500">{showDetailedReport.treatmentReport.billingFeedingDays || 0} Days</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingFeedingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingDrugs ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">5</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Prescribed Drugs, Injections & Medications</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingDrugs.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingSurgical ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">6</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Surgical Operation / Delivery Procedures</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingSurgical.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingAnesthesia ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">7</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Anesthetic Administration / Medications</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingAnesthesia.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingTheater ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">8</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Operating Theater Facility Fees</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingTheater.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingLabs ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">9</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Clinical Laboratory Diagnostics / Pathology</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingLabs.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingScans ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">10</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Imaging (E.C.G. / X-Rays / Ultrasound Scan)</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingScans.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingBloodAmount ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">11</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Blood Transfusion Services</td>
                              <td className="py-2 px-3 text-center text-slate-500">{showDetailedReport.treatmentReport.billingBloodPints || 0} Pints</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingBloodAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingInfusionAmount ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">12</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Intravenous Infusion / Drips administration</td>
                              <td className="py-2 px-3 text-center text-slate-500">{showDetailedReport.treatmentReport.billingInfusionPints || 0} Pints</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingInfusionAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingPhysiotherapy ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">13</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Physiotherapy & Rehabilitation Sessions</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingPhysiotherapy.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingNeonatal ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">14</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Specialized Neonatal Care / Incubator</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingNeonatal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {showDetailedReport.treatmentReport.billingMiscellaneous ? (
                            <tr className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">15</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">Miscellaneous Charges / Other Disposables</td>
                              <td className="py-2 px-3 text-center text-slate-500">-</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{showDetailedReport.treatmentReport.billingMiscellaneous.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ) : null}

                          {(showDetailedReport.treatmentReport.customBillingItems || []).map((item, idx) => (
                            <tr key={`custom-${idx}`} className="border-b border-slate-200">
                              <td className="py-2 px-3 text-center font-bold text-slate-500">{16 + idx}</td>
                              <td className="py-2 px-3 text-slate-700 font-medium">{item.description}</td>
                              <td className="py-2 px-3 text-center text-slate-500">Other Service</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">₦{(item.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ))}

                          {/* Total Row */}
                          <tr className="border-t-2 border-slate-500 bg-slate-50">
                            <td colSpan={3} className="py-2 px-3 text-right font-extrabold text-slate-700 text-xs">CERTIFIED TOTAL:</td>
                            <td className="py-2 px-3 text-right font-mono font-extrabold text-sm text-emerald-600">
                              ₦{(showDetailedReport.treatmentReport.billingTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* PATIENT SIGNATURE CONFIRMATION SUMMARY */}
                  <div className="border border-slate-300 rounded p-5 bg-white">
                    {(() => {
                      const repInfo = getReferralIdInfo(showDetailedReport);
                      return (
                        <>
                          <h4 className="text-xs font-extrabold text-slate-900 uppercase -mx-5 -mt-5 mb-5 px-5 py-2.5 bg-slate-100 border-b border-slate-300 rounded-t">
                            CONFIRMED BY ({repInfo.isStaff ? 'STAFF MEMBER / DEPENDANT' : 'RETIREE / PENSIONER / DEPENDANT'})
                          </h4>

                          <div className="flex flex-col sm:flex-row gap-4 items-end bg-slate-50 border border-slate-200 rounded p-4">
                            <div className="flex-1 min-w-0 w-full">
                              <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">
                                {repInfo.isStaff ? 'STAFF MEMBER NAME' : 'RETIREE / PENSIONER NAME'}
                              </span>
                              <p className="font-extrabold text-sm text-slate-900 m-0 mt-1">{showDetailedReport.treatmentReport.confirmedByPatientName || showDetailedReport.patientName || showDetailedReport.staffName}</p>
                            </div>

                            <div className="flex-1 w-full">
                              <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">PATIENT'S DIGITAL SIGNATURE</span>
                              <div className="h-12 border border-slate-300 bg-slate-50 flex items-center justify-center rounded overflow-hidden">
                                {showDetailedReport.treatmentReport.patientSignatureImage ? (
                                  <img
                                    src={showDetailedReport.treatmentReport.patientSignatureImage}
                                    alt="Patient Digital Signature"
                                    className="max-h-11 max-w-full object-contain"
                                  />
                                ) : (
                                  <span className="font-serif italic text-slate-900 text-2xl tracking-wide">{showDetailedReport.treatmentReport.confirmedByPatientName || showDetailedReport.patientName || showDetailedReport.staffName}</span>
                                )}
                              </div>
                            </div>

                            <div className="w-full sm:w-auto shrink-0">
                              <span className="block text-[0.65rem] font-bold text-slate-500 uppercase">CONFIRMATION DATE</span>
                              <p className="font-mono text-xs font-bold text-slate-900 m-0 mt-1">
                                {showDetailedReport.treatmentReport.patientSignDate
                                  ? new Date(showDetailedReport.treatmentReport.patientSignDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {showDetailedReport.treatmentReport.reportFile && (
                    <div className="mt-3">
                      <span className="block text-[0.65rem] font-bold text-slate-500 uppercase mb-1">ATTACHED CLINICAL DISCHARGE RECORD SUMMARY</span>
                      <div className="p-3 bg-primary-lightest border border-border-color rounded-lg flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <FileText size={18} className="text-success shrink-0" />
                          <span className="font-bold text-xs text-text-primary">{showDetailedReport.treatmentReport.reportFile.name}</span>
                          <span className="text-[0.7rem] text-text-muted">({showDetailedReport.treatmentReport.reportFile.size})</span>
                        </div>
                        <span className="text-[0.7rem] font-bold px-2 py-0.5 rounded text-success bg-success-bg border border-success/10 whitespace-nowrap">Verified Scanned PDF</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end p-4 border-t border-border-color bg-bg-primary rounded-b-xl">
              <button
                type="button"
                onClick={() => setShowDetailedReport(null)}
                className="w-full sm:w-auto px-4 py-2 font-bold text-sm bg-primary hover:bg-primary-hover text-white rounded-lg cursor-pointer transition-all shadow-sm text-center"
              >
                Close Certificate
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Signature Modal for Branch Controller and Branch Support endorsements */}
      {activeSignModal === 'BRANCH_CONTROLLER' && (
        <SignaturePadModal
          title="Draw Branch Controller Official Signature"
          onSave={(dataUrl) => {
            setBranchControllerSignatureDataUrl(dataUrl);
            setActiveSignModal(null);
          }}
          onClose={() => setActiveSignModal(null)}
        />
      )}

      {activeSignModal === 'BRANCH_SUPPORT' && (
        <SignaturePadModal
          title="Draw Branch Support Officer Official Signature"
          onSave={(dataUrl) => {
            setBranchSupportSignatureDataUrl(dataUrl);
            setActiveSignModal(null);
          }}
          onClose={() => setActiveSignModal(null)}
        />
      )}
    </div>
  );
};
