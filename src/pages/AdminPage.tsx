import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Database,
  ExternalLink,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { ProductItem } from '../data/siteConfig';
import { useCatalog } from '../context/CatalogContext';
import {
  ADMIN_EMAILS,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdmin,
  OperationType,
} from '../lib/firebase';
import {
  ContactInquiryRecord,
  deleteContactInquiry,
  deleteProductFromFirestore,
  deleteProjectInquiry,
  deriveDisplayDomain,
  EMAIL_REGEX,
  InquiryStatus,
  ProjectInquiryRecord,
  saveProductToFirestore,
  seedDefaultProducts,
  updateContactInquiryReview,
  updateProjectInquiryReview,
  URL_REGEX,
  VALID_CATEGORIES,
  VALID_VISUAL_PATTERNS,
} from '../services/firestoreService';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

type AdminTab = 'overview' | 'projects' | 'contacts' | 'websites';

const STATUS_OPTIONS: Array<{ value: InquiryStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'validated', label: 'Validated' },
  { value: 'in_review', label: 'In Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'archived', label: 'Archived' },
];

function formatTimestamp(ts?: { toDate?: () => Date }): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  try {
    return ts.toDate().toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function validateProjectRecord(
  record: ProjectInquiryRecord,
  allRecords: ProjectInquiryRecord[]
): Array<{ label: string; passed: boolean }> {
  const emailDupCount = allRecords.filter(
    (r) => r.email.toLowerCase() === record.email.toLowerCase()
  ).length;
  return [
    { label: 'Valid email syntax', passed: EMAIL_REGEX.test(record.email) },
    { label: 'Title provided', passed: record.projectTitle.trim().length >= 2 },
    { label: 'Brief >= 20 chars', passed: record.description.trim().length >= 20 },
    {
      label: emailDupCount > 1 ? `Repeat submitter (${emailDupCount})` : 'Unique email submission',
      passed: emailDupCount === 1,
    },
  ];
}

function StatusBadge({ status }: { status: InquiryStatus }) {
  const styles: Record<InquiryStatus, string> = {
    new: 'bg-[#090a0e] text-white border-[#090a0e]',
    validated: 'bg-white text-[#090a0e] border-[#090a0e]/35',
    in_review: 'bg-[#f3f5f8] text-[#252932] border-[#090a0e]/20',
    approved: 'bg-[#0f172a] text-white border-[#0f172a]',
    archived: 'bg-[#f7f8fa] text-[#6e7585] border-[#090a0e]/12',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.05em] ${styles[status]}`}
    >
      {status.replace('_', ' ')}
    </span>
  );
}

interface WebsiteFormState {
  id?: string;
  index: string;
  slug: string;
  name: string;
  url: string;
  displayDomain: string;
  categoryLabel: string;
  categories: ProductItem['categories'];
  summary: string;
  overview: string;
  architectureFocusText: string;
  platform: string;
  embeddable: boolean;
  embedNote: string;
  statusNote: string;
  visualPattern: ProductItem['visualPattern'];
}

function makeEmptyWebsiteForm(nextIndex: string): WebsiteFormState {
  return {
    index: nextIndex,
    slug: '',
    name: '',
    url: 'https://',
    displayDomain: '',
    categoryLabel: 'Web Application',
    categories: ['web-apps'],
    summary: '',
    overview: '',
    architectureFocusText: 'Web Platform, AI Integration',
    platform: 'Web Application',
    embeddable: true,
    embedNote: '',
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'gateway',
  };
}

export function AdminPage() {
  const { products, isSyncedWithCloud, refreshCatalog } = useCatalog();
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [projectInquiries, setProjectInquiries] = useState<ProjectInquiryRecord[]>([]);
  const [contactInquiries, setContactInquiries] = useState<ContactInquiryRecord[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Selected inquiry drawer/modal state
  const [selectedProject, setSelectedProject] = useState<ProjectInquiryRecord | null>(null);
  const [selectedContact, setSelectedContact] = useState<ContactInquiryRecord | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  // Confirm delete IDs (inline confirmation without window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Website CRUD Modal state
  const [websiteModalOpen, setWebsiteModalOpen] = useState(false);
  const [editingExisting, setEditingExisting] = useState(false);
  const [websiteForm, setWebsiteForm] = useState<WebsiteFormState>(() =>
    makeEmptyWebsiteForm('09')
  );
  const [savingWebsite, setSavingWebsite] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const notify = (text: string, type: 'ok' | 'error' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAdmin = useMemo(() => isAuthorizedAdmin(user), [user]);

  // Real-time bounded listeners strictly gated on authReady && isAdmin
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setProjectInquiries([]);
      setContactInquiries([]);
      return;
    }

    setInquiriesLoading(true);
    const projectQ = query(
      collection(db, 'project_inquiries'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const contactQ = query(
      collection(db, 'contact_inquiries'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubProjects = onSnapshot(
      projectQ,
      (snap) => {
        setProjectInquiries(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProjectInquiryRecord, 'id'>),
          }))
        );
        setInquiriesLoading(false);
      },
      (err) => {
        setInquiriesLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'project_inquiries');
      }
    );

    const unsubContacts = onSnapshot(
      contactQ,
      (snap) => {
        setContactInquiries(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ContactInquiryRecord, 'id'>),
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'contact_inquiries');
      }
    );

    return () => {
      unsubProjects();
      unsubContacts();
    };
  }, [authReady, isAdmin]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google Sign-In. Please retry.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSelectedProject(null);
    setSelectedContact(null);
    setConfirmDeleteId(null);
  };

  const openProjectReview = (record: ProjectInquiryRecord) => {
    setSelectedContact(null);
    setSelectedProject(record);
    setDraftStatus(record.status);
    setDraftNotes(record.adminNotes || '');
    setConfirmDeleteId(null);
  };

  const openContactReview = (record: ContactInquiryRecord) => {
    setSelectedProject(null);
    setSelectedContact(record);
    setDraftStatus(record.status);
    setDraftNotes(record.adminNotes || '');
    setConfirmDeleteId(null);
  };

  const handleSaveProjectReview = async () => {
    if (!selectedProject) return;
    setSavingReview(true);
    try {
      await updateProjectInquiryReview(selectedProject.id, draftStatus, draftNotes);
      setSelectedProject((prev) =>
        prev ? { ...prev, status: draftStatus, adminNotes: draftNotes } : null
      );
      notify('Project validation status updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update inquiry.', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleSaveContactReview = async () => {
    if (!selectedContact) return;
    setSavingReview(true);
    try {
      await updateContactInquiryReview(selectedContact.id, draftStatus, draftNotes);
      setSelectedContact((prev) =>
        prev ? { ...prev, status: draftStatus, adminNotes: draftNotes } : null
      );
      notify('Contact message status updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update message.', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteProjectInquiry = async (id: string) => {
    try {
      await deleteProjectInquiry(id);
      if (selectedProject?.id === id) setSelectedProject(null);
      setConfirmDeleteId(null);
      notify('Project inquiry deleted.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleDeleteContactInquiry = async (id: string) => {
    try {
      await deleteContactInquiry(id);
      if (selectedContact?.id === id) setSelectedContact(null);
      setConfirmDeleteId(null);
      notify('Contact message deleted.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const openAddWebsite = () => {
    const nextNum = String(products.length + 1).padStart(2, '0');
    setWebsiteForm(makeEmptyWebsiteForm(nextNum));
    setEditingExisting(false);
    setWebsiteModalOpen(true);
  };

  const openEditWebsite = (product: ProductItem) => {
    setWebsiteForm({
      id: product.id,
      index: product.index,
      slug: product.slug,
      name: product.name,
      url: product.url,
      displayDomain: product.displayDomain,
      categoryLabel: product.categoryLabel,
      categories: [...product.categories],
      summary: product.summary,
      overview: product.overview,
      architectureFocusText: product.architectureFocus.join(', '),
      platform: product.platform,
      embeddable: product.embeddable,
      embedNote: product.embedNote || '',
      statusNote: product.statusNote,
      visualPattern: product.visualPattern,
    });
    setEditingExisting(true);
    setWebsiteModalOpen(true);
  };

  const handleSaveWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!URL_REGEX.test(websiteForm.url.trim())) {
      notify('Please enter a valid https:// or http:// website URL.', 'error');
      return;
    }

    setSavingWebsite(true);
    try {
      const slug =
        websiteForm.slug.trim().toLowerCase() ||
        websiteForm.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      await saveProductToFirestore(
        {
          ...(websiteForm.id ? { id: websiteForm.id } : {}),
          index: websiteForm.index.trim(),
          slug,
          name: websiteForm.name.trim(),
          url: websiteForm.url.trim(),
          displayDomain:
            websiteForm.displayDomain.trim() || deriveDisplayDomain(websiteForm.url.trim()),
          categoryLabel: websiteForm.categoryLabel.trim(),
          categories: websiteForm.categories,
          summary: websiteForm.summary.trim(),
          overview: websiteForm.overview.trim(),
          architectureFocus: websiteForm.architectureFocusText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          platform: websiteForm.platform.trim(),
          embeddable: websiteForm.embeddable,
          ...(websiteForm.embedNote.trim() ? { embedNote: websiteForm.embedNote.trim() } : {}),
          statusNote: websiteForm.statusNote.trim(),
          visualPattern: websiteForm.visualPattern,
        },
        editingExisting
      );
      await refreshCatalog();
      setWebsiteModalOpen(false);
      notify(editingExisting ? 'Website updated live across site.' : 'New website published live.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save website.', 'error');
    } finally {
      setSavingWebsite(false);
    }
  };

  const handleDeleteWebsite = async (id: string) => {
    try {
      await deleteProductFromFirestore(id);
      await refreshCatalog();
      setConfirmDeleteId(null);
      notify('Website removed from live catalog.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete website.', 'error');
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      const count = await seedDefaultProducts();
      await refreshCatalog();
      notify(`Synced ${count} default websites to Firestore for live editing.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to sync catalog.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const toggleWebsiteCategory = (key: (typeof VALID_CATEGORIES)[number]) => {
    setWebsiteForm((prev) => {
      const exists = prev.categories.includes(key);
      const next = exists ? prev.categories.filter((c) => c !== key) : [...prev.categories, key];
      return { ...prev, categories: next.length > 0 ? next : [key] };
    });
  };

  const counts = useMemo(
    () => ({
      websites: products.length,
      newProjects: projectInquiries.filter((p) => p.status === 'new').length,
      validatedProjects: projectInquiries.filter((p) => p.status === 'validated').length,
      approvedProjects: projectInquiries.filter((p) => p.status === 'approved').length,
      totalProjects: projectInquiries.length,
      totalContacts: contactInquiries.length,
    }),
    [products.length, projectInquiries, contactInquiries.length]
  );

  // Loading auth state
  if (!authReady) {
    return (
      <div className="flex min-h-[75svh] items-center justify-center bg-[#f7f8fa] px-6 pt-28">
        <div className="liquid-glass-light rounded-2xl px-8 py-6 text-sm text-[#525966]">
          Verifying authentication status...
        </div>
      </div>
    );
  }

  // Unauthenticated Sign-In Screen
  if (!user) {
    return (
      <div className="hero-alabaster-atmosphere relative flex min-h-[88svh] items-center justify-center overflow-hidden px-6 pt-32 pb-20">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="liquid-glass-light border-glow-trace relative z-10 w-full max-w-md rounded-3xl p-8 text-center sm:p-10"
        >
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#090a0e] text-white shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6e7585]">
            Restricted Control Plane
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#090a0e]">
            AIRCIMPco Admin Portal
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#525966]">
            Sign in with an authorized Google account to validate incoming project inquiries and
            manage live AIRCIMPco websites.
          </p>

          {authError && (
            <div className="mt-5 rounded-xl border border-[#090a0e]/15 bg-[#f3f5f8] p-3 text-left text-xs text-[#090a0e]">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="shimmer-btn mt-7 flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl bg-[#090a0e] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e222b] disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                fill="#ffffff"
                d="M21.35 11.1H12v2.9h5.35c-.23 1.5-1.74 4.4-5.35 4.4-3.22 0-5.85-2.66-5.85-5.95S8.78 6.5 12 6.5c1.83 0 3.06.78 3.76 1.45l2.56-2.46C16.68 3.96 14.55 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.65-3.65 8.65-8.8 0-.59-.06-1.04-.3-1.1z"
              />
            </svg>
            <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <p className="mt-5 text-[11px] leading-relaxed text-[#7b8291]">
            Access is restricted to verified administrator accounts only.
          </p>
        </motion.div>
      </div>
    );
  }

  // Signed in, but NOT in authorized allowlist
  if (!isAdmin) {
    return (
      <div className="hero-alabaster-atmosphere flex min-h-[85svh] items-center justify-center px-6 pt-32 pb-20">
        <div className="liquid-glass-light border-glow-trace w-full max-w-md rounded-3xl p-8 text-center sm:p-10 space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f3f5f8] text-[#090a0e]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#090a0e]">
            Access Restricted
          </h1>
          <p className="text-sm leading-relaxed text-[#525966]">
            Signed in as <strong className="text-[#090a0e]">{user.email}</strong>. This account is
            not authorized to access the AIRCIMPco admin dashboard.
          </p>
          <p className="text-xs text-[#7b8291]">
            Permitted administrators: {ADMIN_EMAILS.join(' · ')}
          </p>
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e222b]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-[#f7f8fa] text-[#090a0e] pt-28 pb-24 sm:pt-32">
      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-24 right-6 z-[60] rounded-xl border border-[#090a0e]/15 bg-[#090a0e] px-4 py-3 text-xs font-medium text-white shadow-xl"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1280px] px-6">
        {/* Top Admin Header */}
        <div className="flex flex-col gap-6 border-b border-[#090a0e]/[0.09] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[#525966]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#090a0e]" />
              <span>Verified Admin Session</span>
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.03em] text-[#090a0e]">
              Admin Dashboard
            </h1>
            <p className="text-sm text-[#525966]">
              Signed in as <span className="font-semibold text-[#090a0e]">{user.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isSyncedWithCloud && (
              <button
                type="button"
                onClick={handleSeedCatalog}
                disabled={seeding}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#090a0e]/20 bg-white px-4 py-2 text-xs font-semibold text-[#090a0e] transition-colors hover:bg-[#f3f5f8] disabled:opacity-60"
              >
                <Database className="h-3.5 w-3.5" />
                <span>{seeding ? 'Syncing...' : 'Sync Default Catalog to Cloud'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={openAddWebsite}
              className="shimmer-btn inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Website</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#090a0e]/12 bg-white px-4 py-2 text-xs font-medium text-[#525966] hover:text-[#090a0e]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'projects', label: `Project Inquiries (${counts.totalProjects})`, icon: Inbox },
              { id: 'contacts', label: `Contact Messages (${counts.totalContacts})`, icon: Mail },
              { id: 'websites', label: `Websites (${counts.websites})`, icon: Globe },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`relative inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#090a0e] bg-[#090a0e] text-white'
                    : 'border-[#090a0e]/10 bg-white text-[#525966] hover:border-[#090a0e]/25 hover:text-[#090a0e]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Panel Content */}
        <div className="mt-8">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Published Websites', value: counts.websites, note: isSyncedWithCloud ? 'Live Firestore sync' : 'Default bundled catalog' },
                  { label: 'New Project Briefs', value: counts.newProjects, note: `${counts.totalProjects} total received` },
                  { label: 'Validated / Approved', value: counts.validatedProjects + counts.approvedProjects, note: 'Reviewed by admin' },
                  { label: 'Contact Messages', value: counts.totalContacts, note: 'Corporate correspondence' },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="liquid-glass-light border-glow-trace rounded-2xl p-6 space-y-2"
                  >
                    <p className="text-xs font-medium text-[#6e7585]">{card.label}</p>
                    <p className="font-mono text-3xl font-semibold tabular-nums text-[#090a0e]">
                      {card.value}
                    </p>
                    <p className="text-[11px] text-[#525966]">{card.note}</p>
                  </div>
                ))}
              </div>

              {!isSyncedWithCloud && (
                <div className="rounded-2xl border border-[#090a0e]/15 bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-[#090a0e]">
                      Initialize Cloud Product Catalog
                    </h2>
                    <p className="text-xs leading-relaxed text-[#525966]">
                      Your database is connected. Click once to copy the 8 existing AIRCIMPco
                      websites into Firestore so you can edit URLs, delete entries, or publish new
                      creations permanently.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeedCatalog}
                    disabled={seeding}
                    className="shimmer-btn inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e222b] disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5" />
                    <span>{seeding ? 'Syncing...' : 'Initialize Catalog'}</span>
                  </button>
                </div>
              )}

              {/* Recent Project Inquiries */}
              <div className="rounded-2xl border border-[#090a0e]/[0.09] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#090a0e]">
                    Latest Project Submissions
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('projects')}
                    className="text-xs font-semibold text-[#525966] hover:text-[#090a0e]"
                  >
                    View all
                  </button>
                </div>
                {inquiriesLoading ? (
                  <p className="py-8 text-center text-xs text-[#6e7585]">Loading live queue...</p>
                ) : projectInquiries.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#6e7585]">
                    No project submissions received yet. New inquiries submitted through Build With
                    Us will appear here in real time.
                  </p>
                ) : (
                  <div className="divide-y divide-[#090a0e]/[0.07]">
                    {projectInquiries.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openProjectReview(item)}
                        className="flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-[#f7f8fa] sm:flex-row sm:items-center sm:justify-between px-2 rounded-lg"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#090a0e]">
                            {item.projectTitle}
                          </p>
                          <p className="text-xs text-[#6e7585]">
                            {item.name} · {item.email} · {formatTimestamp(item.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={item.status} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Project Inquiries Tab */}
          {tab === 'projects' && (
            <div className="rounded-2xl border border-[#090a0e]/[0.09] bg-white overflow-hidden">
              <div className="border-b border-[#090a0e]/[0.08] px-6 py-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#090a0e]">
                  Project Engineering Inquiries
                </h2>
                <span className="text-xs text-[#6e7585]">Live Firestore Sync</span>
              </div>
              {projectInquiries.length === 0 ? (
                <p className="p-12 text-center text-sm text-[#6e7585]">
                  No project submissions yet.
                </p>
              ) : (
                <div className="divide-y divide-[#090a0e]/[0.07]">
                  {projectInquiries.map((item) => {
                    const checks = validateProjectRecord(item, projectInquiries);
                    const allPassed = checks.every((c) => c.passed);
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-base font-semibold text-[#090a0e]">
                              {item.projectTitle}
                            </h3>
                            <StatusBadge status={item.status} />
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525966]">
                              {allPassed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#090a0e]" />
                              ) : (
                                <AlertTriangle className="h-3.5 w-3.5 text-[#6e7585]" />
                              )}
                              <span>
                                {allPassed ? 'Auto-checks passed' : 'Review recommended'}
                              </span>
                            </span>
                          </div>
                          <p className="text-xs text-[#525966]">
                            {item.name} · {item.email} · {item.category} · {item.scope}
                          </p>
                          <p className="line-clamp-2 text-sm text-[#454b57]">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openProjectReview(item)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#090a0e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
                          >
                            <span>Validate &amp; Review</span>
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteProjectInquiry(item.id)}
                              className="inline-flex min-h-[38px] items-center rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white"
                            >
                              Confirm Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label="Delete project inquiry"
                              className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#090a0e]/12 text-[#525966] hover:bg-[#f3f5f8] hover:text-[#090a0e]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Contact Messages Tab */}
          {tab === 'contacts' && (
            <div className="rounded-2xl border border-[#090a0e]/[0.09] bg-white overflow-hidden">
              <div className="border-b border-[#090a0e]/[0.08] px-6 py-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#090a0e]">Corporate Contact Messages</h2>
                <span className="text-xs text-[#6e7585]">Live Firestore Sync</span>
              </div>
              {contactInquiries.length === 0 ? (
                <p className="p-12 text-center text-sm text-[#6e7585]">
                  No contact messages received yet.
                </p>
              ) : (
                <div className="divide-y divide-[#090a0e]/[0.07]">
                  {contactInquiries.map((msg) => (
                    <div
                      key={msg.id}
                      className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-semibold text-[#090a0e]">{msg.name}</h3>
                          <StatusBadge status={msg.status} />
                          <span className="text-xs text-[#6e7585]">{msg.department}</span>
                        </div>
                        <p className="text-xs text-[#525966]">
                          {msg.email}
                          {msg.organization ? ` · ${msg.organization}` : ''} ·{' '}
                          {formatTimestamp(msg.createdAt)}
                        </p>
                        <p className="line-clamp-2 text-sm text-[#454b57]">{msg.message}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openContactReview(msg)}
                          className="inline-flex min-h-[38px] items-center rounded-xl bg-[#090a0e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
                        >
                          Review
                        </button>
                        {confirmDeleteId === msg.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteContactInquiry(msg.id)}
                            className="inline-flex min-h-[38px] items-center rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(msg.id)}
                            aria-label="Delete message"
                            className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#090a0e]/12 text-[#525966] hover:bg-[#f3f5f8] hover:text-[#090a0e]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Websites / Creations CRUD Tab */}
          {tab === 'websites' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#525966]">
                  Edit URLs, toggle live iframe embeds, add new creations, or delete entries. Every
                  change updates the entire AIRCIMPco website immediately.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void refreshCatalog()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#090a0e]/12 bg-white px-3.5 py-2 text-xs font-medium text-[#090a0e] hover:bg-[#f3f5f8]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={openAddWebsite}
                    className="shimmer-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#090a0e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add New Website</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="liquid-glass-light flex flex-col justify-between gap-4 rounded-2xl p-6"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#090a0e]">
                          {product.index} · {product.categoryLabel}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#525966]">
                          {product.embeddable ? 'Embed On' : 'Link Only'}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#090a0e]">{product.name}</h3>
                      <a
                        href={product.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1 font-mono text-xs text-[#252932] hover:underline"
                      >
                        <span className="truncate">{product.url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                      <p className="text-xs leading-relaxed text-[#525966]">{product.summary}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#090a0e]/[0.08] pt-4">
                      <button
                        type="button"
                        onClick={() => openEditWebsite(product)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#090a0e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit URL / Details</span>
                      </button>

                      {confirmDeleteId === product.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-[#525966] hover:text-[#090a0e]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteWebsite(product.id)}
                            className="inline-flex min-h-[38px] items-center rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white"
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          disabled={!isSyncedWithCloud}
                          title={
                            isSyncedWithCloud
                              ? 'Delete website from catalog'
                              : 'Sync Default Catalog to Cloud first'
                          }
                          className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#090a0e]/12 text-[#525966] hover:bg-[#f3f5f8] hover:text-[#090a0e] disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Drawer — Project Inquiry */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-[#090a0e]/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[#090a0e]/10 bg-white p-6 shadow-2xl sm:p-8 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#090a0e]/[0.08] pb-4">
                <div>
                  <p className="font-mono text-[11px] text-[#6e7585]">
                    REF {selectedProject.id.slice(0, 8).toUpperCase()}
                  </p>
                  <h2 className="text-xl font-semibold text-[#090a0e]">
                    {selectedProject.projectTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#090a0e]/12 hover:bg-[#f3f5f8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Automated Validation Checks */}
              <div className="rounded-2xl border border-[#090a0e]/[0.09] bg-[#f7f8fa] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#090a0e]">Automated Validation Checks</p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {validateProjectRecord(selectedProject, projectInquiries).map((check) => (
                    <div
                      key={check.label}
                      className="flex items-center gap-2 text-xs text-[#454b57]"
                    >
                      {check.passed ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#090a0e]" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#6e7585]" />
                      )}
                      <span>{check.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#6e7585]">Submitter</dt>
                  <dd className="font-medium text-[#090a0e]">{selectedProject.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6e7585]">Email</dt>
                  <dd className="font-mono text-xs text-[#090a0e] break-all">
                    {selectedProject.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6e7585]">Category</dt>
                  <dd className="text-[#252932]">{selectedProject.category}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6e7585]">Scope</dt>
                  <dd className="text-[#252932]">{selectedProject.scope}</dd>
                </div>
              </dl>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#6e7585]">Project Description</p>
                <p className="whitespace-pre-wrap rounded-xl bg-[#f7f8fa] p-4 text-sm leading-relaxed text-[#252932]">
                  {selectedProject.description}
                </p>
              </div>

              {selectedProject.requirements && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#6e7585]">Technical Requirements</p>
                  <p className="whitespace-pre-wrap rounded-xl bg-[#f7f8fa] p-4 text-sm leading-relaxed text-[#252932]">
                    {selectedProject.requirements}
                  </p>
                </div>
              )}

              {/* Admin Validation Controls */}
              <div className="space-y-4 border-t border-[#090a0e]/[0.08] pt-5">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#090a0e]">
                    Validation Status
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as InquiryStatus)}
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-4 py-2.5 text-sm text-[#090a0e]"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#090a0e]">
                    Internal Review Notes
                  </label>
                  <textarea
                    rows={4}
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Add feasibility checks, follow-up notes, or validation remarks..."
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveProjectReview}
                  disabled={savingReview}
                  className="shimmer-btn flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#090a0e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e222b] disabled:opacity-60"
                >
                  {savingReview ? 'Saving...' : 'Save Validation Update'}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Review Drawer — Contact Message */}
      <AnimatePresence>
        {selectedContact && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedContact(null)}
              className="absolute inset-0 bg-[#090a0e]/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[#090a0e]/10 bg-white p-6 shadow-2xl sm:p-8 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#090a0e]/[0.08] pb-4">
                <div>
                  <p className="text-xs text-[#6e7585]">{selectedContact.department}</p>
                  <h2 className="text-xl font-semibold text-[#090a0e]">{selectedContact.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedContact(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#090a0e]/12 hover:bg-[#f3f5f8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="font-mono text-xs text-[#090a0e]">{selectedContact.email}</p>
              <p className="whitespace-pre-wrap rounded-xl bg-[#f7f8fa] p-4 text-sm leading-relaxed text-[#252932]">
                {selectedContact.message}
              </p>

              <div className="space-y-4 border-t border-[#090a0e]/[0.08] pt-5">
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as InquiryStatus)}
                  className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-4 py-2.5 text-sm text-[#090a0e]"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={4}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Internal response notes..."
                  className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e]"
                />
                <button
                  type="button"
                  onClick={handleSaveContactReview}
                  disabled={savingReview}
                  className="shimmer-btn flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#090a0e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e222b] disabled:opacity-60"
                >
                  {savingReview ? 'Saving...' : 'Save Message Status'}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Add / Edit Website Modal */}
      <AnimatePresence>
        {websiteModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWebsiteModalOpen(false)}
              className="absolute inset-0 bg-[#090a0e]/45 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleSaveWebsite}
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="relative z-10 max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#090a0e]/12 bg-white p-6 shadow-2xl sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#090a0e]/[0.08] pb-4">
                <h2 className="text-xl font-semibold text-[#090a0e]">
                  {editingExisting ? 'Edit Website Details & URL' : 'Add New AIRCIMPco Website'}
                </h2>
                <button
                  type="button"
                  onClick={() => setWebsiteModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#090a0e]/12 hover:bg-[#f3f5f8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#090a0e]">Index #</label>
                  <input
                    required
                    value={websiteForm.index}
                    onChange={(e) => setWebsiteForm((f) => ({ ...f, index: e.target.value }))}
                    placeholder="09"
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-[#090a0e]">Website Name *</label>
                  <input
                    required
                    value={websiteForm.name}
                    onChange={(e) =>
                      setWebsiteForm((f) => ({
                        ...f,
                        name: e.target.value,
                        slug: editingExisting
                          ? f.slug
                          : e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/^-|-$/g, ''),
                      }))
                    }
                    placeholder="e.g., AIRCIMPco Cloud Studio"
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#090a0e]">Live URL *</label>
                  <input
                    required
                    type="url"
                    value={websiteForm.url}
                    onChange={(e) =>
                      setWebsiteForm((f) => ({
                        ...f,
                        url: e.target.value,
                        displayDomain: deriveDisplayDomain(e.target.value),
                      }))
                    }
                    placeholder="https://example.vercel.app"
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#090a0e]">URL Slug *</label>
                  <input
                    required
                    value={websiteForm.slug}
                    onChange={(e) => setWebsiteForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="aircimpco-cloud-studio"
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#090a0e]">Category Label *</label>
                  <input
                    required
                    value={websiteForm.categoryLabel}
                    onChange={(e) =>
                      setWebsiteForm((f) => ({ ...f, categoryLabel: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#090a0e]">Visual Pattern</label>
                  <select
                    value={websiteForm.visualPattern}
                    onChange={(e) =>
                      setWebsiteForm((f) => ({
                        ...f,
                        visualPattern: e.target.value as ProductItem['visualPattern'],
                      }))
                    }
                    className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm"
                  >
                    {VALID_VISUAL_PATTERNS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#090a0e]">Filter Categories</span>
                <div className="flex flex-wrap gap-2">
                  {VALID_CATEGORIES.map((cat) => {
                    const active = websiteForm.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleWebsiteCategory(cat)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                          active
                            ? 'border-[#090a0e] bg-[#090a0e] text-white'
                            : 'border-[#090a0e]/15 bg-white text-[#525966]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#090a0e]">Short Summary *</label>
                <input
                  required
                  value={websiteForm.summary}
                  onChange={(e) => setWebsiteForm((f) => ({ ...f, summary: e.target.value }))}
                  placeholder="Concise single-sentence description for portfolio cards."
                  className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#090a0e]">Full Overview *</label>
                <textarea
                  required
                  rows={3}
                  value={websiteForm.overview}
                  onChange={(e) => setWebsiteForm((f) => ({ ...f, overview: e.target.value }))}
                  placeholder="Detailed description displayed on the showcase page."
                  className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#090a0e]">
                  Focus Tags (comma separated)
                </label>
                <input
                  required
                  value={websiteForm.architectureFocusText}
                  onChange={(e) =>
                    setWebsiteForm((f) => ({ ...f, architectureFocusText: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#090a0e]/15 bg-[#f7f8fa] px-3 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#090a0e]/10 bg-[#f7f8fa] p-4">
                <div>
                  <p className="text-xs font-semibold text-[#090a0e]">Embed Live Landing Page</p>
                  <p className="text-[11px] text-[#525966]">
                    Allow visitors to view the live site inside product frames.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={websiteForm.embeddable}
                  onChange={(e) =>
                    setWebsiteForm((f) => ({ ...f, embeddable: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#090a0e]"
                />
              </div>

              {/* Quick Live Link Verification */}
              {URL_REGEX.test(websiteForm.url.trim()) && (
                <div className="flex items-center justify-between rounded-xl border border-[#090a0e]/10 bg-white px-4 py-2.5 text-xs">
                  <span className="truncate font-mono text-[#525966]">{websiteForm.url}</span>
                  <a
                    href={websiteForm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#090a0e] hover:underline"
                  >
                    <span>Test Link</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-[#090a0e]/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setWebsiteModalOpen(false)}
                  className="min-h-[42px] rounded-xl border border-[#090a0e]/15 px-5 py-2 text-xs font-semibold text-[#090a0e]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingWebsite}
                  className="shimmer-btn min-h-[42px] rounded-xl bg-[#090a0e] px-6 py-2 text-xs font-semibold text-white hover:bg-[#1e222b] disabled:opacity-60"
                >
                  {savingWebsite
                    ? 'Saving...'
                    : editingExisting
                      ? 'Save Changes'
                      : 'Publish Website'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
