import axios, { AxiosError } from "axios";

export interface ApiErrorResponse {
  message?: string;
}


export const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;
    return axiosErr.response?.data?.message || axiosErr.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};