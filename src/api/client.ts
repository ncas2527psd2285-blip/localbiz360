const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  businessId?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (businessId) {
    headers["x-business-id"] = businessId;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(async () => {
      const text = await response.text();
      return { error: text };
    });

    throw new Error(
      errorData.error ||
      errorData.message ||
      `API request failed with status ${response.status}`
    );
  }

  return response.json();
}

export default apiRequest;