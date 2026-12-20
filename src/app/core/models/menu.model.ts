export type NavIconKey =
  | 'layout-dashboard'
  | 'calendar-check'
  | 'building-2'
  | 'users'
  | 'hard-hat'
  | 'briefcase'
  | 'package'
  | 'tractor'
  | 'bar-chart-3'
  | 'receipt'
  | 'file-text'
  | 'settings'
  | 'compass';

export interface MenuItemResponse {
  id: number;
  title: string;
  route: string;
  icon: string;
  displayOrder: number;
  groupName: string;
}

export interface MenuGroupResponse {
  groupName: string;
  displayOrder: number;
  items: MenuItemResponse[];
}
