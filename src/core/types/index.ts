/**
 * Core Common Types
 */

export type EntityId = string;

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface ApiErrorResponse {
  success: false;
  errorCode: string;
  message: string;
  details?: Record<string, unknown>;
  timestamp: number;
}

export type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

export interface FilterOption<T = string> {
  label: string;
  value: T;
  count?: number;
}

export type SortOrder = 'asc' | 'desc';

export interface BaseEntity {
  id: EntityId;
  createdAt: string;
  updatedAt?: string;
}
