export interface ApiErrorItem {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  errors?: ApiErrorItem[] | string[];
}
