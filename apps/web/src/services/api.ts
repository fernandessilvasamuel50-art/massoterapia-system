const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(/\/$/, "");
const TOKEN_KEY = "massoterapia.token";

type ApiOptions = RequestInit & {
  auth?: boolean;
};

type ApiErrorPayload = {
  message?: string | string[];
  error?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getStoredToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const token = options.auth === false ? null : getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[apiFetch]", {
      method: options.method ?? "GET",
      url: `${API_URL}${path}`,
      hasToken: Boolean(token)
    });
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      cache: "no-store"
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[apiFetch] Network error", {
        url: `${API_URL}${path}`,
        error
      });
    }

    throw new ApiError(
      "Nao foi possivel conectar ao servidor. Verifique se a API esta online e se NEXT_PUBLIC_API_URL aponta para o backend correto.",
      0
    );
  }

  const text = await response.text();
  let data: unknown = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text || null;
  }

  if (!response.ok) {
    let message = "Nao foi possivel concluir a solicitacao.";
    const payload = data as ApiErrorPayload | null;

    if (payload && typeof payload === "object" && Array.isArray(payload.message)) {
      message = payload.message.join(" ");
    } else if (payload && typeof payload === "object" && typeof payload.message === "string") {
      message = payload.message;
    } else if (payload && typeof payload === "object" && payload.error) {
      message = payload.error;
    } else if (typeof data === "string" && data.trim()) {
      message = data;
    } else if (response.statusText) {
      message = response.statusText;
    }

    if (process.env.NODE_ENV !== "production") {
      console.error("[apiFetch] API error", {
        status: response.status,
        url: `${API_URL}${path}`,
        message,
        body: data
      });
    }

    throw new ApiError(message, response.status);
  }

  return data as T;
}
