import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { PRODUCTS, ProductItem } from '../data/siteConfig';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type InquiryStatus = 'new' | 'validated' | 'in_review' | 'approved' | 'archived';

export interface ProjectInquiryRecord {
  id: string;
  name: string;
  email: string;
  projectTitle: string;
  category: string;
  scope: string;
  description: string;
  requirements: string;
  attachedFileNames: string[];
  status: InquiryStatus;
  adminNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ContactInquiryRecord {
  id: string;
  department: string;
  name: string;
  email: string;
  organization: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const URL_REGEX = /^https?:\/\/.+/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const INDEX_REGEX = /^[0-9]{1,4}$/;
export const VALID_CATEGORIES = ['web-apps', 'ai-infrastructure', 'apis-dev-tools'] as const;
export const VALID_VISUAL_PATTERNS: ProductItem['visualPattern'][] = [
  'gateway',
  'chat',
  'agent',
  'portfolio',
  'grading',
  'relay',
  'builder',
  'automation',
];

function cleanStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export function deriveDisplayDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.hostname.replace(/^www\./, '').slice(0, 180);
  } catch {
    return rawUrl.trim().replace(/^https?:\/\//, '').split('/')[0].slice(0, 180);
  }
}

// -----------------------------------------------------------------------------
// Public Submissions (Build With Us & Contact)
// -----------------------------------------------------------------------------
export interface NewProjectInquiryInput {
  name: string;
  email: string;
  projectTitle: string;
  category: string;
  scope: string;
  description: string;
  requirements: string;
  attachedFileNames: string[];
}

export async function submitProjectInquiryToFirestore(
  input: NewProjectInquiryInput
): Promise<string> {
  const path = 'project_inquiries';
  const payload = {
    name: cleanStr(input.name, 140),
    email: cleanStr(input.email, 180),
    projectTitle: cleanStr(input.projectTitle, 160),
    category: cleanStr(input.category, 120),
    scope: cleanStr(input.scope, 120),
    description: cleanStr(input.description, 4000),
    requirements: cleanStr(input.requirements, 2500),
    attachedFileNames: input.attachedFileNames
      .map((f) => cleanStr(f, 200))
      .filter(Boolean)
      .slice(0, 10),
    status: 'new' as InquiryStatus,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.name.length < 2) throw new Error('Name must be at least 2 characters.');
  if (!EMAIL_REGEX.test(payload.email)) throw new Error('Please enter a valid email address.');
  if (payload.projectTitle.length < 2) throw new Error('Project title must be at least 2 characters.');
  if (payload.description.length < 20) throw new Error('Description must be at least 20 characters.');

  try {
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface NewContactInquiryInput {
  department: string;
  name: string;
  email: string;
  organization: string;
  message: string;
}

export async function submitContactInquiryToFirestore(
  input: NewContactInquiryInput
): Promise<string> {
  const path = 'contact_inquiries';
  const payload = {
    department: cleanStr(input.department, 120),
    name: cleanStr(input.name, 140),
    email: cleanStr(input.email, 180),
    organization: cleanStr(input.organization, 160),
    message: cleanStr(input.message, 4000),
    status: 'new' as InquiryStatus,
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.name.length < 2) throw new Error('Name must be at least 2 characters.');
  if (!EMAIL_REGEX.test(payload.email)) throw new Error('Please enter a valid email address.');
  if (payload.message.length < 15) throw new Error('Message must be at least 15 characters.');

  try {
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// -----------------------------------------------------------------------------
// Product Catalog CRUD (Public read; Admin write)
// -----------------------------------------------------------------------------
export async function fetchProductsFromFirestore(): Promise<ProductItem[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('index', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        index: String(data.index ?? '01'),
        slug: String(data.slug ?? d.id),
        name: String(data.name ?? ''),
        url: String(data.url ?? ''),
        displayDomain: String(data.displayDomain ?? ''),
        categoryLabel: String(data.categoryLabel ?? ''),
        categories: Array.isArray(data.categories)
          ? (data.categories as ProductItem['categories'])
          : ['web-apps'],
        summary: String(data.summary ?? ''),
        overview: String(data.overview ?? ''),
        architectureFocus: Array.isArray(data.architectureFocus)
          ? (data.architectureFocus as string[])
          : [],
        platform: String(data.platform ?? 'Web Application'),
        embeddable: Boolean(data.embeddable ?? true),
        ...(data.embedNote ? { embedNote: String(data.embedNote) } : {}),
        statusNote: String(data.statusNote ?? 'Live deployment.'),
        visualPattern: VALID_VISUAL_PATTERNS.includes(data.visualPattern as ProductItem['visualPattern'])
          ? (data.visualPattern as ProductItem['visualPattern'])
          : 'gateway',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProductToFirestore(
  product: Omit<ProductItem, 'id'> & { id?: string },
  isExisting: boolean
): Promise<string> {
  const slug = cleanStr(product.slug.toLowerCase(), 80);
  if (!SLUG_REGEX.test(slug)) {
    throw new Error('Slug may only contain lowercase letters, numbers, and hyphens.');
  }
  const index = cleanStr(product.index, 4);
  if (!INDEX_REGEX.test(index)) {
    throw new Error('Index must be 1 to 4 digits (e.g., 01, 09).');
  }
  const url = cleanStr(product.url, 500);
  if (!URL_REGEX.test(url)) {
    throw new Error('Website URL must start with https:// or http://.');
  }

  const sanitizedId = (product.id || slug).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `products/${sanitizedId}`;

  const categories = product.categories.filter((c) =>
    (VALID_CATEGORIES as readonly string[]).includes(c)
  );
  if (categories.length === 0) {
    throw new Error('Select at least one valid category.');
  }

  const architectureFocus = product.architectureFocus
    .map((item) => cleanStr(item, 100))
    .filter(Boolean)
    .slice(0, 8);
  if (architectureFocus.length === 0) {
    throw new Error('Provide at least one architecture focus tag.');
  }

  const baseFields = {
    index,
    slug,
    name: cleanStr(product.name, 120),
    url,
    displayDomain: cleanStr(product.displayDomain || deriveDisplayDomain(url), 180),
    categoryLabel: cleanStr(product.categoryLabel, 120),
    categories,
    summary: cleanStr(product.summary, 360),
    overview: cleanStr(product.overview, 2000),
    architectureFocus,
    platform: cleanStr(product.platform, 80),
    embeddable: Boolean(product.embeddable),
    ...(product.embedNote && product.embedNote.trim()
      ? { embedNote: cleanStr(product.embedNote, 300) }
      : {}),
    statusNote: cleanStr(product.statusNote, 300),
    visualPattern: VALID_VISUAL_PATTERNS.includes(product.visualPattern)
      ? product.visualPattern
      : 'gateway',
    updatedAt: serverTimestamp(),
  };

  if (baseFields.name.length < 2) throw new Error('Product name must be at least 2 characters.');
  if (baseFields.summary.length < 5) throw new Error('Summary must be at least 5 characters.');
  if (baseFields.overview.length < 10) throw new Error('Overview must be at least 10 characters.');

  try {
    if (isExisting) {
      await updateDoc(doc(db, 'products', sanitizedId), baseFields);
    } else {
      await setDoc(doc(db, 'products', sanitizedId), {
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    }
    return sanitizedId;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultProducts(): Promise<number> {
  let seeded = 0;
  for (const item of PRODUCTS) {
    await saveProductToFirestore(item, false);
    seeded += 1;
  }
  return seeded;
}

// -----------------------------------------------------------------------------
// Admin Inquiry Review & Delete Operations
// -----------------------------------------------------------------------------
export async function updateProjectInquiryReview(
  inquiryId: string,
  status: InquiryStatus,
  adminNotes: string
): Promise<void> {
  const path = `project_inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'project_inquiries', inquiryId), {
      status,
      adminNotes: cleanStr(adminNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectInquiry(inquiryId: string): Promise<void> {
  const path = `project_inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'project_inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateContactInquiryReview(
  inquiryId: string,
  status: InquiryStatus,
  adminNotes: string
): Promise<void> {
  const path = `contact_inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'contact_inquiries', inquiryId), {
      status,
      adminNotes: cleanStr(adminNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactInquiry(inquiryId: string): Promise<void> {
  const path = `contact_inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'contact_inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
