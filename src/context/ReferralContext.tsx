import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { ReferralRequest, AppNotification, ReferralStatus, TreatmentReport, MockFile, SystemActivityLog, SavedAdminSignatures } from '../types';
import { useAuth } from './AuthContext';
import { collection, onSnapshot, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { sendEmailNotification } from '../services/emailService';

interface ReferralContextType {
  referrals: ReferralRequest[];
  notifications: AppNotification[];
  savedAdminSignatures: SavedAdminSignatures;
  saveAdminSignatureProfile: (
    type: 'BRANCH_CONTROLLER' | 'BRANCH_SUPPORT',
    profile: { name: string; signatureImage: string }
  ) => Promise<{ success: boolean; message: string }>;
  deleteAdminSignatureProfile: (
    type: 'BRANCH_CONTROLLER' | 'BRANCH_SUPPORT'
  ) => Promise<{ success: boolean; message: string }>;
  createReferral: (
    hospitalId: string,
    hospitalName: string,
    diagnosisDescription: string,
    urgencyLevel: 'ROUTINE' | 'URGENT' | 'EMERGENCY',
    attachments: MockFile[],
    cbnFields?: {
      patientName?: string;
      patientRelationship?: string;
      patientAge?: number;
      patientSex?: 'Male' | 'Female';
      statusAtExit?: string;
      telephoneNumber?: string;
      departmentAtExit?: string;
      branchCenter?: string;
      residentialAddress?: string;
      isSigned?: boolean;
      patientId?: string;
      pensionId?: string;
      staffIdNumber?: string;
    }
  ) => Promise<{ success: boolean; message: string }>;
  updateReferralStatus: (
    referralId: string,
    status: ReferralStatus,
    notes?: {
      adminNotes?: string;
      moreInfoNotes?: string;
      branchControllerSignName?: string;
      branchControllerSignatureImage?: string;
      branchControllerSignDate?: string;
      branchSupportSignName?: string;
      branchSupportSignatureImage?: string;
      branchSupportSignDate?: string;
    }
  ) => Promise<{ success: boolean; message: string }>;
  resubmitReferral: (
    referralId: string,
    updatedData: {
      diagnosisDescription?: string;
      telephoneNumber?: string;
      residentialAddress?: string;
      departmentAtExit?: string;
      statusAtExit?: string;
      attachments?: MockFile[];
      staffResponseNotes: string;
    }
  ) => Promise<{ success: boolean; message: string }>;
  acceptReferral: (referralId: string) => Promise<{ success: boolean; message: string }>;
  completeTreatment: (
    referralId: string,
    report: Omit<TreatmentReport, 'id' | 'completedAt'>
  ) => Promise<{ success: boolean; message: string }>;
  approveMedicalBill: (
    referralId: string,
    options?: { patientSignatureImage?: string; confirmedName?: string; onBehalfReason?: string }
  ) => Promise<{ success: boolean; message: string }>;
  cancelReferral: (referralId: string, reason: string) => Promise<{ success: boolean; message: string }>;
  rejectMedicalBill: (
    referralId: string,
    rejectionReason: string
  ) => Promise<{ success: boolean; message: string }>;
  resubmitMedicalBill: (
    referralId: string,
    updatedReport: Partial<TreatmentReport>
  ) => Promise<{ success: boolean; message: string }>;
  declineReferral: (referralId: string, reason: string) => Promise<{ success: boolean; message: string }>;
  addProgressNote: (referralId: string, note: string, loggedBy: string) => Promise<{ success: boolean; message: string }>;
  updateVitals: (
    referralId: string,
    vitals: { bloodPressure?: string; pulseRate?: number; temperature?: number; oxygenSaturation?: number }
  ) => Promise<{ success: boolean; message: string }>;
  markNotificationAsRead: (notifId: string) => void;
  clearNotifications: () => void;
  getReferralsForUser: () => ReferralRequest[];
  getNotificationsForUser: () => AppNotification[];
  activityLogs: SystemActivityLog[];
  logActivity: (action: string, details: string, customUser?: { id: string; name: string; role: any }) => void;
}

// Helper to recursively strip undefined values and non-POJO entities for Firestore compatibility
const cleanFirestoreData = (val: any): any => {
  if (val === undefined || val === null) return null;
  if (Array.isArray(val)) return val.map(cleanFirestoreData);
  if (typeof val === 'object') {
    // If it's a browser File or Blob instance, convert to plain metadata object
    if (typeof File !== 'undefined' && val instanceof File) {
      return { name: val.name, size: `${(val.size / (1024 * 1024)).toFixed(1)} MB`, type: val.type };
    }
    if (typeof Blob !== 'undefined' && val instanceof Blob) {
      return { size: val.size, type: val.type };
    }
    const cleaned: any = {};
    Object.entries(val).forEach(([k, v]) => {
      if (v !== undefined) {
        cleaned[k] = cleanFirestoreData(v);
      }
    });
    return cleaned;
  }
  return val;
};

const ReferralContext = createContext<ReferralContextType | undefined>(undefined);

export const ReferralProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, users, hospitalsList } = useAuth();
  const [referrals, setReferrals] = useState<ReferralRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activityLogs, setActivityLogs] = useState<SystemActivityLog[]>([]);
  const [savedAdminSignatures, setSavedAdminSignatures] = useState<SavedAdminSignatures>(() => {
    try {
      const cached = localStorage.getItem('carelink_admin_saved_signatures');
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });

  // Firestore Bindings for real-time admin saved signatures
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'adminSignatures'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as SavedAdminSignatures;
        setSavedAdminSignatures(data || {});
        try {
          localStorage.setItem('carelink_admin_saved_signatures', JSON.stringify(data || {}));
        } catch {}
      }
    }, (error) => {
      console.warn("Firestore admin signatures sync notice:", error);
    });

    return () => unsubscribe();
  }, []);

  // Firestore Bindings for real-time referrals list syncing
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'referrals'), (snapshot) => {
      const list: ReferralRequest[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as ReferralRequest);
      });
      // Sort newest created first
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setReferrals(list);
    }, (error) => {
      console.error("Firestore database referrals sync error:", error);
    });

    return () => unsubscribe();
  }, []);

  // Firestore Bindings for real-time notifications list syncing
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'notifications'), (snapshot) => {
      const list: AppNotification[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as AppNotification);
      });
      // Sort newest first
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setNotifications(list);
    }, (error) => {
      console.error("Firestore database notifications sync error:", error);
    });

    return () => unsubscribe();
  }, []);

  // Firestore Bindings for real-time system activity logs syncing
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'activityLogs'), (snapshot) => {
      const list: SystemActivityLog[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as SystemActivityLog);
      });
      // Sort newest first
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActivityLogs(list);
    }, (error) => {
      console.error("Firestore database activity logs sync error:", error);
    });

    return () => unsubscribe();
  }, []);

  const logActivity = async (action: string, details: string, customUser?: { id: string; name: string; role: any }) => {
    const activeUser = customUser || currentUser;
    const newLog: SystemActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      userId: activeUser?.id || 'guest',
      userName: activeUser?.name || 'Guest/Anonymous',
      userRole: activeUser?.role || ('RETIRED_STAFF' as any),
      action,
      details,
      ipAddress: '192.168.10.' + Math.floor(Math.random() * 254 + 1)
    };
    try {
      await setDoc(doc(db, 'activityLogs', newLog.id), newLog);
    } catch (e) {
      console.error("Error writing activity log to Firestore:", e);
    }
  };

  const resolveEmailRecipients = (targetUserId: string): { email: string; name: string }[] => {
    const found: { email: string; name: string }[] = [];

    if (targetUserId === 'usr-admin') {
      users
        .filter(u => u.role === 'SUPER_ADMIN' && u.email)
        .forEach(admin => found.push({ email: admin.email, name: admin.name || 'Super Admin' }));
    } else {
      const matchedUser = users.find(u => u.id === targetUserId);
      if (matchedUser?.email) {
        found.push({ email: matchedUser.email, name: matchedUser.name });
      }

      const matchedHospital = hospitalsList.find(h => h.id === targetUserId);
      if (matchedHospital?.email) {
        found.push({ email: matchedHospital.email, name: matchedHospital.name });
      }

      if (found.length === 0) {
        users
          .filter(u => u.hospitalId === targetUserId && u.email)
          .forEach(hospUser => found.push({ email: hospUser.email, name: hospUser.name }));
      }
    }

    // Deduplicate by lowercase email
    const seen = new Set<string>();
    return found.filter(recipient => {
      const key = recipient.email.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const addNotification = async (userId: string, title: string, message: string, referralId?: string) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
      referralId
    };
    try {
      await setDoc(doc(db, 'notifications', newNotif.id), newNotif);
    } catch (e) {
      console.error("Error writing notification to Firestore:", e);
    }

    // Fire-and-forget EmailJS notification (never blocks workflow)
    const recipients = resolveEmailRecipients(userId);
    if (recipients.length > 0) {
      void Promise.allSettled(
        recipients.map(recipient =>
          sendEmailNotification({
            toEmail: recipient.email,
            toName: recipient.name,
            subject: title,
            message,
            referralId
          })
        )
      );
    }
  };

  const saveAdminSignatureProfile = async (
    type: 'BRANCH_CONTROLLER' | 'BRANCH_SUPPORT',
    profile: { name: string; signatureImage: string }
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const now = new Date().toISOString();
      const updatedProfile = {
        name: profile.name.trim(),
        signatureImage: profile.signatureImage,
        updatedAt: now
      };

      const updated = {
        ...savedAdminSignatures,
        [type === 'BRANCH_CONTROLLER' ? 'branchController' : 'branchSupport']: updatedProfile
      };

      setSavedAdminSignatures(updated);
      try {
        localStorage.setItem('carelink_admin_saved_signatures', JSON.stringify(updated));
      } catch {}

      await setDoc(doc(db, 'settings', 'adminSignatures'), updated, { merge: true });
      logActivity(
        'UPDATE_ADMIN_SIGNATURE',
        `Saved official signature preset for ${type === 'BRANCH_CONTROLLER' ? 'Branch Controller' : 'Branch Support Officer'} (${profile.name.trim()}).`
      );
      return { success: true, message: 'Signature profile saved successfully.' };
    } catch (e: any) {
      console.error("Error saving admin signature profile:", e);
      return { success: false, message: e.message || 'Failed to save signature profile.' };
    }
  };

  const deleteAdminSignatureProfile = async (
    type: 'BRANCH_CONTROLLER' | 'BRANCH_SUPPORT'
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const updated = { ...savedAdminSignatures };
      if (type === 'BRANCH_CONTROLLER') {
        delete updated.branchController;
      } else {
        delete updated.branchSupport;
      }

      setSavedAdminSignatures(updated);
      try {
        localStorage.setItem('carelink_admin_saved_signatures', JSON.stringify(updated));
      } catch {}

      await setDoc(doc(db, 'settings', 'adminSignatures'), updated);
      logActivity(
        'DELETE_ADMIN_SIGNATURE',
        `Removed saved signature preset for ${type === 'BRANCH_CONTROLLER' ? 'Branch Controller' : 'Branch Support Officer'}.`
      );
      return { success: true, message: 'Saved signature preset removed.' };
    } catch (e: any) {
      console.error("Error deleting admin signature profile:", e);
      return { success: false, message: e.message || 'Failed to delete signature preset.' };
    }
  };

  const createReferral = async (
    hospitalId: string,
    hospitalName: string,
    diagnosisDescription: string,
    urgencyLevel: 'ROUTINE' | 'URGENT' | 'EMERGENCY',
    attachments: MockFile[],
    cbnFields?: {
      patientName?: string;
      patientRelationship?: string;
      patientAge?: number;
      patientSex?: 'Male' | 'Female';
      statusAtExit?: string;
      telephoneNumber?: string;
      departmentAtExit?: string;
      branchCenter?: string;
      residentialAddress?: string;
      isSigned?: boolean;
      patientId?: string;
      pensionId?: string;
      staffIdNumber?: string;
    }
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || !['RETIRED_STAFF', 'STAFF'].includes(currentUser.role)) {
      return { success: false, message: 'Only staff accounts can request referrals.' };
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    const isStaff = currentUser.role === 'STAFF';
    const finalPatientId = cbnFields?.patientId?.trim() || '';

    // For Retired Staff: prioritize inputted pensionId or patientId, fallback to currentUser.pensionId
    const finalPensionId = !isStaff
      ? (cbnFields?.pensionId?.trim() || finalPatientId || currentUser.pensionId || '')
      : undefined;

    // For Active Staff: prioritize inputted staffIdNumber or patientId, fallback to currentUser.staffIdNumber or currentUser.pensionId
    const finalStaffIdNumber = isStaff
      ? (cbnFields?.staffIdNumber?.trim() || finalPatientId || currentUser.staffIdNumber || currentUser.pensionId || '')
      : undefined;

    const newReferral: ReferralRequest = {
      id: `ref-${100 + referrals.length + 1}`,
      staffId: currentUser.id,
      staffName: currentUser.name,
      hospitalId,
      hospitalName,
      diagnosisDescription,
      urgencyLevel,
      attachments,
      status: 'PENDING_ADMIN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...cbnFields,
      pensionId: finalPensionId,
      staffIdNumber: finalStaffIdNumber,
      patientId: finalPatientId || (isStaff ? finalStaffIdNumber : finalPensionId),
      requesterRole: currentUser.role
    };

    try {
      await setDoc(doc(db, 'referrals', newReferral.id), cleanFirestoreData(newReferral));

      // Notify Super Admin
      await addNotification(
        'usr-admin',
        'New Treatment Request',
        `${currentUser.name} has submitted a new referral request for ${hospitalName}.`,
        newReferral.id
      );

      logActivity(
        'SUBMIT_REFERRAL',
        `Submitted referral request ${newReferral.id} for patient ${newReferral.patientName || newReferral.staffName} to ${hospitalName}.`
      );

      return { success: true, message: 'Your medical request has been submitted successfully.' };
    } catch (e) {
      console.error("Error creating referral in Firestore:", e);
      return { success: false, message: 'Failed to write to database.' };
    }
  };

  const updateReferralStatus = async (
    referralId: string,
    status: ReferralStatus,
    notes?: {
      adminNotes?: string;
      moreInfoNotes?: string;
      branchControllerSignName?: string;
      branchControllerSignatureImage?: string;
      branchControllerSignDate?: string;
      branchSupportSignName?: string;
      branchSupportSignatureImage?: string;
      branchSupportSignDate?: string;
    }
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
      return { success: false, message: 'Permission denied. Admins only.' };
    }

    await new Promise(resolve => setTimeout(resolve, 600));

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }

    const updatedRef: ReferralRequest = {
      ...refObj,
      status: status === 'APPROVED_FORWARDED' ? 'ACCEPTED' : status,
      updatedAt: new Date().toISOString()
    };

    if (notes?.adminNotes !== undefined) {
      updatedRef.adminNotes = notes.adminNotes;
    }
    if (notes?.moreInfoNotes !== undefined) {
      updatedRef.moreInfoRequestedNotes = notes.moreInfoNotes;
      updatedRef.isResubmitted = false;
    }
    if (notes?.branchControllerSignName !== undefined) {
      updatedRef.branchControllerSignName = notes.branchControllerSignName;
    }
    if (notes?.branchControllerSignatureImage !== undefined) {
      updatedRef.branchControllerSignatureImage = notes.branchControllerSignatureImage;
    }
    if (notes?.branchControllerSignDate !== undefined) {
      updatedRef.branchControllerSignDate = notes.branchControllerSignDate;
    }
    if (notes?.branchSupportSignName !== undefined) {
      updatedRef.branchSupportSignName = notes.branchSupportSignName;
    }
    if (notes?.branchSupportSignatureImage !== undefined) {
      updatedRef.branchSupportSignatureImage = notes.branchSupportSignatureImage;
    }
    if (notes?.branchSupportSignDate !== undefined) {
      updatedRef.branchSupportSignDate = notes.branchSupportSignDate;
    }

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Trigger notifications depending on new status
      if (status === 'APPROVED_FORWARDED') {
        // Notify staff
        await addNotification(
          refObj.staffId,
          'Referral Approved!',
          `Your request for ${refObj.hospitalName} was approved.`,
          refObj.id
        );
        // Notify hospital staff using exact hospitalId
        await addNotification(
          refObj.hospitalId,
          'New Referral Received',
          `New patient referral received: ${refObj.staffName}.`,
          refObj.id
        );
      } else if (status === 'REJECTED') {
        await addNotification(
          refObj.staffId,
          'Referral Request Rejected',
          `Your request has been declined. Admin notes: ${notes?.adminNotes || 'No reason provided.'}`,
          refObj.id
        );
      } else if (status === 'INFO_REQUESTED') {
        await addNotification(
          refObj.staffId,
          'Clarification Needed',
          `Admin has requested more details regarding your request. Notes: ${notes?.moreInfoNotes}`,
          refObj.id
        );
      }

      const refDetailsName = refObj.patientName || refObj.staffName;
      const hospName = refObj.hospitalName;
      if (status === 'APPROVED_FORWARDED') {
        logActivity('APPROVE_REFERRAL', `Approved referral request ${referralId} for patient ${refDetailsName} and forwarded to ${hospName}.`);
      } else if (status === 'REJECTED') {
        logActivity('REJECT_REFERRAL', `Rejected referral request ${referralId} for patient ${refDetailsName}. Notes: ${notes?.adminNotes || 'None'}`);
      } else if (status === 'INFO_REQUESTED') {
        logActivity('REQUEST_MORE_INFO', `Requested more info on referral ${referralId} for patient ${refDetailsName}. Notes: ${notes?.moreInfoNotes}`);
      }

      return { success: true, message: 'Referral successfully updated.' };
    } catch (e) {
      console.error("Error updating status in Firestore:", e);
      return { success: false, message: 'Failed to update referral in database.' };
    }
  };

  const resubmitReferral = async (
    referralId: string,
    updatedData: {
      diagnosisDescription?: string;
      telephoneNumber?: string;
      residentialAddress?: string;
      departmentAtExit?: string;
      statusAtExit?: string;
      attachments?: MockFile[];
      staffResponseNotes: string;
    }
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Authentication required to resubmit referral.' };
    }

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }

    const now = new Date().toISOString();
    const updatedRef: ReferralRequest = {
      ...refObj,
      status: 'PENDING_ADMIN',
      isResubmitted: true,
      resubmittedAt: now,
      updatedAt: now,
      staffResponseNotes: updatedData.staffResponseNotes,
      diagnosisDescription: updatedData.diagnosisDescription ?? refObj.diagnosisDescription,
      telephoneNumber: updatedData.telephoneNumber ?? refObj.telephoneNumber,
      residentialAddress: updatedData.residentialAddress ?? refObj.residentialAddress,
      departmentAtExit: updatedData.departmentAtExit ?? refObj.departmentAtExit,
      statusAtExit: updatedData.statusAtExit ?? refObj.statusAtExit,
      attachments: updatedData.attachments ?? refObj.attachments
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Super Admin
      await addNotification(
        'usr-admin',
        'Referral Request Resubmitted',
        `${currentUser.name} has provided updated information for referral ${refObj.id}.`,
        refObj.id
      );

      const patientName = refObj.patientName || refObj.staffName;
      logActivity(
        'RESUBMIT_REFERRAL',
        `Resubmitted referral ${referralId} for patient ${patientName} with updated information. Response: "${updatedData.staffResponseNotes}"`
      );

      return { success: true, message: 'Referral successfully resubmitted to Administrator.' };
    } catch (e) {
      console.error("Error resubmitting referral in Firestore:", e);
      return { success: false, message: 'Failed to resubmit referral in database.' };
    }
  };

  const acceptReferral = async (referralId: string): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      return { success: false, message: 'Only hospital users can accept referrals.' };
    }

    await new Promise(resolve => setTimeout(resolve, 600));

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }
    if (!currentUser.hospitalId || refObj.hospitalId !== currentUser.hospitalId) {
      return { success: false, message: 'Unauthorized: This referral is not assigned to your hospital.' };
    }

    const updatedRef = {
      ...refObj,
      status: 'ACCEPTED' as ReferralStatus,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Staff
      await addNotification(
        refObj.staffId,
        'Hospital Accepted Referral',
        `${refObj.hospitalName} has accepted your referral. They are preparing for your arrival.`,
        refObj.id
      );
      // Notify Admin
      await addNotification(
        'usr-admin',
        'Referral Accepted by Hospital',
        `${refObj.hospitalName} accepted the referral for ${refObj.staffName}.`,
        refObj.id
      );

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('ACCEPT_REFERRAL', `Accepted referral request ${referralId} for patient ${refDetailsName} at ${currentUser.name}.`);

      return { success: true, message: 'Referral accepted. Status updated to in-progress.' };
    } catch (e) {
      console.error("Error accepting referral in Firestore:", e);
      return { success: false, message: 'Failed to accept referral.' };
    }
  };

  const completeTreatment = async (
    referralId: string,
    report: Omit<TreatmentReport, 'id' | 'completedAt'>
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      return { success: false, message: 'Only hospital users can complete treatments.' };
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }
    if (!currentUser.hospitalId || refObj.hospitalId !== currentUser.hospitalId) {
      return { success: false, message: 'Unauthorized: This referral is not assigned to your hospital.' };
    }

    const finalReport: TreatmentReport = {
      ...report,
      id: `rep-${Date.now()}`,
      completedAt: new Date().toISOString(),
      billStatus: 'PENDING_BENEFICIARY',
      branchControllerSignName: refObj.branchControllerSignName || report.branchControllerSignName,
      branchControllerSignatureImage: refObj.branchControllerSignatureImage || report.branchControllerSignatureImage,
      branchControllerSignDate: refObj.branchControllerSignDate || report.branchControllerSignDate,
      branchSupportSignName: refObj.branchSupportSignName || report.branchSupportSignName,
      branchSupportSignatureImage: refObj.branchSupportSignatureImage || report.branchSupportSignatureImage,
      branchSupportSignDate: refObj.branchSupportSignDate || report.branchSupportSignDate,
    };

    const updatedRef = {
      ...refObj,
      status: 'BILL_SUBMITTED' as ReferralStatus,
      treatmentReport: finalReport,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Staff
      await addNotification(
        refObj.staffId,
        'Medical Bill Ready for Review',
        `${refObj.hospitalName} has completed your clinical treatment and submitted a medical bill of ₦${(finalReport.billingTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}. Please review and approve or reject.`,
        refObj.id
      );
      // Notify Admin
      await addNotification(
        'usr-admin',
        'Treatment Completed & Bill Submitted',
        `${refObj.hospitalName} completed treatment and submitted a medical bill (₦${(finalReport.billingTotal || 0).toLocaleString()}) for ${refObj.staffName}. Awaiting beneficiary review.`,
        refObj.id
      );

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('COMPLETE_TREATMENT', `Submitted discharge report and medical bill (₦${(finalReport.billingTotal || 0).toLocaleString()}) for referral ${referralId} (Patient: ${refDetailsName}). Sent to beneficiary for review.`);

      return { success: true, message: 'Treatment report and medical bill submitted successfully. Sent to patient for review.' };
    } catch (e) {
      console.error("Error completing treatment in Firestore:", e);
      return { success: false, message: 'Failed to submit treatment report.' };
    }
  };

  const approveMedicalBill = async (
    referralId: string,
    options?: { patientSignatureImage?: string; confirmedName?: string; onBehalfReason?: string }
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Authentication required to approve medical bill.' };
    }

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj || !refObj.treatmentReport) {
      return { success: false, message: 'Referral or medical bill not found.' };
    }

    const isAdminApproval = currentUser.role === 'SUPER_ADMIN';
    const isBeneficiary = currentUser.id === refObj.staffId;
    if (!isAdminApproval && !isBeneficiary) return { success: false, message: 'Only the beneficiary or a Super Admin can approve this medical bill.' };
    if (!isAdminApproval && !options?.patientSignatureImage) return { success: false, message: 'Your digital signature is required before approving this medical bill.' };
    if (isAdminApproval && !options?.onBehalfReason?.trim()) return { success: false, message: 'An on-behalf approval reason is required.' };

    const now = new Date().toISOString();
    const updatedReport: TreatmentReport = {
      ...refObj.treatmentReport,
      billStatus: 'APPROVED',
      billApprovedAt: now,
      confirmedByPatientName: options?.confirmedName || refObj.treatmentReport.confirmedByPatientName || currentUser.name,
      patientSignature: 'Digitally Signed & Confirmed',
      patientSignatureImage: options?.patientSignatureImage || refObj.treatmentReport.patientSignatureImage,
      patientSignDate: now.split('T')[0],
      approvedOnBehalfBy: isAdminApproval ? currentUser.name : undefined,
      approvedOnBehalfAt: isAdminApproval ? now : undefined,
      approvalOnBehalfReason: isAdminApproval ? options?.onBehalfReason?.trim() : undefined
    };

    const updatedRef: ReferralRequest = {
      ...refObj,
      status: 'TREATMENT_COMPLETED' as ReferralStatus,
      treatmentReport: updatedReport,
      updatedAt: now
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Hospital
      if (refObj.hospitalId) {
        await addNotification(
          refObj.hospitalId,
          'Medical Bill Approved by Beneficiary',
          `${currentUser.name} has reviewed and approved the medical bill for referral ${refObj.id}. Case marked completed.`,
          refObj.id
        );
      }

      // Notify Admin
      await addNotification(
        'usr-admin',
        'Medical Bill Approved by Beneficiary',
        `${currentUser.name} approved the medical bill from ${refObj.hospitalName} for referral ${refObj.id}.`,
        refObj.id
      );

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('APPROVE_BILL', `Beneficiary ${currentUser.name} approved the medical bill (₦${(updatedReport.billingTotal || 0).toLocaleString()}) for referral ${referralId} (Patient: ${refDetailsName}).`);

      return { success: true, message: 'Medical bill approved successfully. Treatment is completed.' };
    } catch (e) {
      console.error("Error approving medical bill in Firestore:", e);
      return { success: false, message: 'Failed to approve medical bill.' };
    }
  };

  const cancelReferral = async (referralId: string, reason: string): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || !['SUPER_ADMIN', 'HOSPITAL'].includes(currentUser.role)) return { success: false, message: 'Only an administrator or assigned hospital can cancel a referral.' };
    if (!reason.trim()) return { success: false, message: 'A cancellation reason is required.' };
    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) return { success: false, message: 'Referral request not found.' };
    if (currentUser.role === 'HOSPITAL' && currentUser.hospitalId !== refObj.hospitalId) return { success: false, message: 'You can only cancel referrals assigned to your hospital.' };
    if (['TREATMENT_COMPLETED', 'CANCELLED'].includes(refObj.status)) return { success: false, message: 'Completed or already-cancelled referrals cannot be cancelled.' };
    const now = new Date().toISOString();
    const updatedRef: ReferralRequest = { ...refObj, status: 'CANCELLED', cancellationReason: reason.trim(), cancelledAt: now, cancelledByName: currentUser.name, cancelledByRole: currentUser.role, updatedAt: now };
    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));
      await addNotification(refObj.staffId, 'Referral Cancelled', `${currentUser.name} cancelled your referral to ${refObj.hospitalName}. Reason: ${reason.trim()}`, referralId);
      if (currentUser.role === 'HOSPITAL') await addNotification('usr-admin', 'Hospital Cancelled Referral', `${currentUser.name} cancelled referral ${referralId}. Reason: ${reason.trim()}`, referralId);
      logActivity('CANCEL_REFERRAL', `${currentUser.name} cancelled referral ${referralId}. Reason: ${reason.trim()}`);
      return { success: true, message: 'Referral cancelled separately from a treatment discharge.' };
    } catch (e) {
      console.error('Error cancelling referral:', e);
      return { success: false, message: 'Failed to cancel referral.' };
    }
  };

  const rejectMedicalBill = async (
    referralId: string,
    rejectionReason: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'Authentication required to reject medical bill.' };
    }

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj || !refObj.treatmentReport) {
      return { success: false, message: 'Referral or medical bill not found.' };
    }

    const now = new Date().toISOString();
    const updatedReport: TreatmentReport = {
      ...refObj.treatmentReport,
      billStatus: 'REJECTED',
      billRejectionReason: rejectionReason,
      billRejectedAt: now
    };

    const updatedRef: ReferralRequest = {
      ...refObj,
      status: 'BILL_REJECTED' as ReferralStatus,
      treatmentReport: updatedReport,
      updatedAt: now
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Hospital with reason
      if (refObj.hospitalId) {
        await addNotification(
          refObj.hospitalId,
          'Medical Bill Disputed / Rejected',
          `${currentUser.name} has disputed/rejected the medical bill for referral ${refObj.id}. Reason: "${rejectionReason}". Please edit and resend the bill.`,
          refObj.id
        );
      }

      // Notify Admin
      await addNotification(
        'usr-admin',
        'Medical Bill Disputed by Beneficiary',
        `${currentUser.name} has disputed the bill from ${refObj.hospitalName} for referral ${refObj.id}. Reason: "${rejectionReason}".`,
        refObj.id
      );

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('REJECT_BILL', `Beneficiary ${currentUser.name} disputed medical bill for referral ${referralId} (Patient: ${refDetailsName}). Reason: "${rejectionReason}"`);

      return { success: true, message: 'Medical bill dispute submitted to hospital for revision.' };
    } catch (e) {
      console.error("Error rejecting medical bill in Firestore:", e);
      return { success: false, message: 'Failed to reject medical bill.' };
    }
  };

  const resubmitMedicalBill = async (
    referralId: string,
    updatedReport: Partial<TreatmentReport>
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      return { success: false, message: 'Only hospital users can revise and resubmit medical bills.' };
    }

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj || !refObj.treatmentReport) {
      return { success: false, message: 'Referral or previous report not found.' };
    }
    if (!currentUser.hospitalId || refObj.hospitalId !== currentUser.hospitalId) {
      return { success: false, message: 'Unauthorized: This referral is not assigned to your hospital.' };
    }

    const now = new Date().toISOString();
    const finalReport: TreatmentReport = {
      ...refObj.treatmentReport,
      ...updatedReport,
      billStatus: 'PENDING_BENEFICIARY',
      billResubmittedAt: now
    };

    const updatedRef: ReferralRequest = {
      ...refObj,
      status: 'BILL_SUBMITTED' as ReferralStatus,
      treatmentReport: finalReport,
      updatedAt: now
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Staff
      await addNotification(
        refObj.staffId,
        'Revised Medical Bill Submitted',
        `${refObj.hospitalName} has revised and resubmitted your medical bill (₦${(finalReport.billingTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}). Please review and approve.`,
        refObj.id
      );

      // Notify Admin
      await addNotification(
        'usr-admin',
        'Hospital Resubmitted Revised Medical Bill',
        `${refObj.hospitalName} has revised the disputed bill for ${refObj.staffName}.`,
        refObj.id
      );

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('RESUBMIT_BILL', `Hospital ${currentUser.name} revised and resubmitted medical bill for referral ${referralId} (Patient: ${refDetailsName}). Total: ₦${(finalReport.billingTotal || 0).toLocaleString()}`);

      return { success: true, message: 'Revised medical bill successfully resubmitted to beneficiary.' };
    } catch (e) {
      console.error("Error resubmitting medical bill in Firestore:", e);
      return { success: false, message: 'Failed to resubmit revised medical bill.' };
    }
  };

  const declineReferral = async (referralId: string, reason: string): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      return { success: false, message: 'Only hospital users can decline referrals.' };
    }

    await new Promise(resolve => setTimeout(resolve, 600));

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }
    if (!currentUser.hospitalId || refObj.hospitalId !== currentUser.hospitalId) {
      return { success: false, message: 'Unauthorized: This referral is not assigned to your hospital.' };
    }

    const updatedRef = {
      ...refObj,
      status: 'PENDING_ADMIN' as ReferralStatus,
      declineReason: reason,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      // Notify Admin
      await addNotification(
        'usr-admin',
        'Referral Declined by Hospital',
        `${refObj.hospitalName} has declined the referral for ${refObj.patientName || refObj.staffName}. Reason: ${reason}`,
        refObj.id
      );
      // Notify Staff/User
      await addNotification(
        refObj.staffId,
        'Referral Status Reset',
        `${refObj.hospitalName} is unable to accept your referral. It has been routed back to CareLink Admins.`,
        refObj.id
      );

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('DECLINE_REFERRAL', `Declined referral request ${referralId} for patient ${refDetailsName} at ${currentUser.name}. Reason: ${reason}`);

      return { success: true, message: 'Referral declined and sent back to admin queue.' };
    } catch (e) {
      console.error("Error declining referral in Firestore:", e);
      return { success: false, message: 'Failed to decline referral.' };
    }
  };

  const addProgressNote = async (referralId: string, note: string, loggedBy: string): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      return { success: false, message: 'Only hospital users can add clinical progress notes.' };
    }

    await new Promise(resolve => setTimeout(resolve, 400));

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }
    if (!currentUser.hospitalId || refObj.hospitalId !== currentUser.hospitalId) {
      return { success: false, message: 'Unauthorized: This referral is not assigned to your hospital.' };
    }

    const notes = refObj.progressNotes || [];
    const newNote = {
      id: `pnote-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      note,
      loggedBy,
      createdAt: new Date().toISOString()
    };

    const updatedRef = {
      ...refObj,
      progressNotes: [...notes, newNote],
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      const refDetailsName = refObj.patientName || refObj.staffName;
      logActivity('ADD_PROGRESS_NOTE', `Added clinical progress note by ${loggedBy} to referral ${referralId} (Patient: ${refDetailsName}): "${note.substring(0, 60)}${note.length > 60 ? '...' : ''}"`);

      return { success: true, message: 'Progress note added successfully.' };
    } catch (e) {
      console.error("Error adding progress note to Firestore:", e);
      return { success: false, message: 'Failed to add progress note.' };
    }
  };

  const updateVitals = async (
    referralId: string,
    vitals: { bloodPressure?: string; pulseRate?: number; temperature?: number; oxygenSaturation?: number }
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser || currentUser.role !== 'HOSPITAL') {
      return { success: false, message: 'Only hospital users can update patient vitals.' };
    }

    await new Promise(resolve => setTimeout(resolve, 300));

    const refObj = referrals.find(r => r.id === referralId);
    if (!refObj) {
      return { success: false, message: 'Referral request not found.' };
    }
    if (!currentUser.hospitalId || refObj.hospitalId !== currentUser.hospitalId) {
      return { success: false, message: 'Unauthorized: This referral is not assigned to your hospital.' };
    }

    const updatedRef = {
      ...refObj,
      vitals: {
        ...(refObj.vitals || {}),
        ...vitals
      },
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'referrals', referralId), cleanFirestoreData(updatedRef));

      const refDetailsName = refObj.patientName || refObj.staffName;
      const bp = vitals.bloodPressure ? `BP: ${vitals.bloodPressure}` : '';
      const pr = vitals.pulseRate ? `HR: ${vitals.pulseRate} bpm` : '';
      const temp = vitals.temperature ? `Temp: ${vitals.temperature}°C` : '';
      const ox = vitals.oxygenSaturation ? `SpO2: ${vitals.oxygenSaturation}%` : '';
      const vitalsStr = [bp, pr, temp, ox].filter(Boolean).join(', ');
      const vitalsStrOutput = vitalsStr ? `: ${vitalsStr}` : '';
      logActivity('UPDATE_VITALS', `Updated vitals for referral ${referralId} (Patient: ${refDetailsName})${vitalsStrOutput}`);

      return { success: true, message: 'Vitals updated successfully.' };
    } catch (e) {
      console.error("Error updating vitals in Firestore:", e);
      return { success: false, message: 'Failed to update vitals.' };
    }
  };

  const markNotificationAsRead = async (notifId: string) => {
    const notif = notifications.find(n => n.id === notifId);
    if (!notif) return;
    try {
      await setDoc(doc(db, 'notifications', notifId), { ...notif, isRead: true });
    } catch (e) {
      console.error("Error marking notification as read in Firestore:", e);
    }
  };

  const clearNotifications = async () => {
    if (!currentUser) return;
    try {
      const batch = writeBatch(db);
      let count = 0;
      notifications.forEach(n => {
        const isOwnedByCurrentUser =
          n.userId === currentUser.id ||
          (currentUser.role === 'SUPER_ADMIN' && n.userId === 'usr-admin') ||
          (currentUser.role === 'HOSPITAL' && Boolean(currentUser.hospitalId) && n.userId === currentUser.hospitalId);
        if (!n.isRead && isOwnedByCurrentUser) {
          const docRef = doc(db, 'notifications', n.id);
          batch.set(docRef, { ...n, isRead: true });
          count++;
        }
      });
      if (count > 0) {
        await batch.commit();
      }
    } catch (e) {
      console.error("Error clearing notifications in Firestore:", e);
    }
  };

  const userReferrals = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return referrals;
    if (currentUser.role === 'RETIRED_STAFF' || currentUser.role === 'STAFF') {
      return referrals.filter(r => r.staffId === currentUser.id);
    }
    if (currentUser.role === 'HOSPITAL') {
      if (!currentUser.hospitalId) return [];
      return referrals.filter(
        r =>
          r.hospitalId === currentUser.hospitalId &&
          (r.status === 'APPROVED_FORWARDED' ||
            r.status === 'ACCEPTED' ||
            r.status === 'BILL_SUBMITTED' ||
            r.status === 'BILL_REJECTED' ||
            r.status === 'TREATMENT_COMPLETED')
      );
    }
    return [];
  }, [referrals, currentUser]);

  const getReferralsForUser = useCallback((): ReferralRequest[] => {
    return userReferrals;
  }, [userReferrals]);

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') {
      return notifications.filter(n => n.userId === 'usr-admin' || n.userId === currentUser.id);
    }
    if (currentUser.role === 'HOSPITAL') {
      return notifications.filter(
        n => n.userId === currentUser.id || (Boolean(currentUser.hospitalId) && n.userId === currentUser.hospitalId)
      );
    }
    return notifications.filter(n => n.userId === currentUser.id);
  }, [notifications, currentUser]);

  const getNotificationsForUser = useCallback((): AppNotification[] => {
    return userNotifications;
  }, [userNotifications]);

  const scopedActivityLogs = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return activityLogs;
    return activityLogs.filter(log => log.userId === currentUser.id);
  }, [activityLogs, currentUser]);

  return (
    <ReferralContext.Provider
      value={{
        referrals: userReferrals,
        notifications: userNotifications,
        createReferral,
        updateReferralStatus,
        resubmitReferral,
        acceptReferral,
        completeTreatment,
        approveMedicalBill,
        cancelReferral,
        rejectMedicalBill,
        resubmitMedicalBill,
        declineReferral,
        addProgressNote,
        updateVitals,
        markNotificationAsRead,
        clearNotifications,
        getReferralsForUser,
        getNotificationsForUser,
        savedAdminSignatures,
        saveAdminSignatureProfile,
        deleteAdminSignatureProfile,
        activityLogs: scopedActivityLogs,
        logActivity
      }}
    >
      {children}
    </ReferralContext.Provider>
  );
};

export const useReferral = () => {
  const context = useContext(ReferralContext);
  if (!context) throw new Error('useReferral must be used within a ReferralProvider');
  return context;
};
