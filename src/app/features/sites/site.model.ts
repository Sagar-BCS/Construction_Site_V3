export interface SiteListItemResponse {
  siteId: number;
  siteName: string;
  location: string;
  supervisorId: string | null;
  supervisorName: string | null;
  managerId: string | null;
  managerName: string | null;
  assignedUserCount: number;
  assignedWorkerCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface AssignedSiteResponse {
  siteId: number;
  siteName: string;
  location: string;
  isActive: boolean;
}

export interface SiteDetailResponse {
  siteId: number;
  siteName: string;
  location: string;
  googleMapsUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  supervisorId: string | null;
  supervisorName: string | null;
  managerId: string | null;
  managerName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateSiteRequest {
  siteName: string;
  location: string;
  googleMapsUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
  supervisorId?: string | null;
}

export type UpdateSiteRequest = CreateSiteRequest;

export interface UpdateSiteStatusRequest {
  isActive?: boolean | null;
}

export interface SiteAssignedUserResponse {
  id: string;
  fullName: string;
  email: string;
  role: string;
  currentSiteName: string | null;
  currentSiteNames: string[];
}

export interface SiteUserAssignmentsResponse {
  siteId: number;
  assignedUsers: SiteAssignedUserResponse[];
  availableUsers: SiteAssignedUserResponse[];
}

export interface UpdateSiteUsersRequest {
  userIds: string[];
}

export interface SiteWorkerSummaryResponse {
  workerId: number;
  fullName: string;
  category: string;
  subcategoryName: string | null;
}

export interface SiteWorkerAssignmentsResponse {
  siteId: number;
  assignedWorkerIds: number[];
  assignedWorkers: SiteWorkerSummaryResponse[];
  availableWorkers: SiteWorkerSummaryResponse[];
}

export interface UpdateSiteWorkersRequest {
  workerIds: number[];
}

export interface SiteListQuery {
  page: number;
  pageSize: number;
  isActive: boolean | null;
  search: string;
}
