export interface DashboardSiteInfoResponse {
  siteId: number;
  siteName: string;
  location: string;
  supervisorName: string | null;
  todayWork: string | null;
  googleMapsUrl: string | null;
  crewCount: number;
}

export interface WorkScheduleItemResponse {
  scheduleId: number;
  siteId: number;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  createdBy: string | null;
  createdAt: string;
}

export interface DashboardAttendanceResponse {
  status: string;
  message: string;
  entryTime: string | null;
  exitTime: string | null;
  workedMinutes: number | null;
}

export interface DashboardSiteSummaryItemResponse {
  siteId: number;
  siteName: string;
  location: string;
  supervisorName: string | null;
  crewCount: number;
  todaySchedule: WorkScheduleItemResponse | null;
  todayPresentUsersCount: number;
  todayAssignedUsersCount: number;
}

export interface DashboardManagementOverviewResponse {
  activeSitesCount: number;
  totalAssignedCrewCount: number;
  activeMachinerySessionsCount: number;
  pendingExpenseApprovalsCount: number;
  pendingStockRequestsCount: number;
  siteSummaries: DashboardSiteSummaryItemResponse[];
  todayPresentUsersCount: number;
  todayAssignedUsersCount: number;
}

export interface DashboardSummaryResponse {
  role: string;
  isManagementView: boolean;
  primarySite: DashboardSiteInfoResponse | null;
  scheduleDays: WorkScheduleItemResponse[];
  todayAttendance: DashboardAttendanceResponse;
  managementOverview: DashboardManagementOverviewResponse | null;
  generatedAt: string;
}

export interface CreateWorkScheduleRequest {
  siteId?: number | null;
  scheduleDate: string;
  startTime: string;
  endTime: string;
}

export interface SchedulePresetResponse {
  presetId: number;
  label: string;
  startTime: string;
  endTime: string;
  userId: string | null;
  siteId: number | null;
  isDefault: boolean;
  displayOrder: number;
}

export interface UpsertSchedulePresetRequest {
  label: string;
  startTime: string;
  endTime: string;
  siteId?: number | null;
}

export interface DashboardSiteOption {
  siteId: number;
  siteName: string;
}
