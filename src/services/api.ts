/**
 * Scheme Setu AI - API Boundary Layer
 * Provides centralized configuration and typed fetch abstraction for future backend integration (FastAPI / LangGraph).
 */

export interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  status: number;
}

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  if (!API_BASE_URL) {
    // In Prompt 1 (Demo Mode), no real API base URL is provided yet.
    return {
      status: 200,
      error: {
        code: "DEMO_MODE",
        message: "Application is running in Demo Mode. Real backend endpoint is not configured.",
      },
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    return {
      data,
      status: response.status,
    };
  } catch (err) {
    return {
      status: 500,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "An unexpected network error occurred",
      },
    };
  }
}
