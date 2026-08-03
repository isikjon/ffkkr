export type FolderColor =
  | 'gray'
  | 'blue'
  | 'pink'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'purple'
  | 'red';

export interface EventDoc {
  id: string;
  title: string;
  city: string;
  startDate: string;
  endDate: string;
  logoUrl?: string;
  password: string;
  createdBy: string;
  createdAt: number;
  published: boolean;
}

export type ItemKind = 'folder' | 'link' | 'pdf';

export interface TreeItem {
  id: string;
  eventId: string;
  parentId: string | null;
  kind: ItemKind;
  title: string;
  color?: FolderColor;
  url?: string;
  storagePath?: string;
  live?: boolean;
  order: number;
}
