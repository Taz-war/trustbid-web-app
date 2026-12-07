import type {
  AccessRequest,
  Attachment,
  Bid,
  BidDecline,
  EmailTemplate,
  Organization,
  Property,
  Rfp,
  ServiceCategory,
  SyncError,
  SyncRun,
  Tenant,
  TrainingResource,
  User,
} from "../schemas/entities";
import {
  seedAccessRequests,
  seedActivityEvents,
  seedBids,
  seedCategories,
  seedDeclines,
  seedEmailTemplates,
  seedOrganizations,
  seedProperties,
  seedRfps,
  seedSyncErrors,
  seedSyncRuns,
  seedTenant,
  seedTrainingResources,
  seedUsers,
  vendorCategoryMap,
} from "./seed";

const STORAGE_KEY = "trustedbid_mock_state_v1";

export interface MockState {
  currentUserId: string | null;
  tenant: Tenant;
  organizations: Organization[];
  users: User[];
  categories: ServiceCategory[];
  vendorCategories: Record<string, string[]>;
  properties: Property[];
  rfps: Rfp[];
  bids: Bid[];
  declines: BidDecline[];
  attachments: Attachment[];
  accessRequests: AccessRequest[];
  trainingResources: TrainingResource[];
  syncRuns: SyncRun[];
  syncErrors: SyncError[];
  emailTemplates: EmailTemplate[];
  activityEvents: typeof seedActivityEvents;
}

function createInitialState(): MockState {
  return {
    currentUserId: seedUsers[1].id,
    tenant: { ...seedTenant },
    organizations: [...seedOrganizations],
    users: [...seedUsers],
    categories: [...seedCategories],
    vendorCategories: { ...vendorCategoryMap },
    properties: [...seedProperties],
    rfps: [...seedRfps],
    bids: [...seedBids],
    declines: [...seedDeclines],
    attachments: [],
    accessRequests: [...seedAccessRequests],
    trainingResources: [...seedTrainingResources],
    syncRuns: [...seedSyncRuns],
    syncErrors: [...seedSyncErrors],
    emailTemplates: [...seedEmailTemplates],
    activityEvents: [...seedActivityEvents],
  };
}

let memoryState: MockState | null = null;

export function getMockState(): MockState {
  if (memoryState) return memoryState;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        memoryState = JSON.parse(raw) as MockState;
        return memoryState;
      }
    } catch {
      // fall through to initial state
    }
  }
  memoryState = createInitialState();
  saveMockState();
  return memoryState;
}

export function saveMockState(): void {
  if (typeof window !== "undefined" && memoryState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch {
      // ignore quota errors
    }
  }
}

export function resetMockState(): MockState {
  memoryState = createInitialState();
  saveMockState();
  return memoryState;
}
