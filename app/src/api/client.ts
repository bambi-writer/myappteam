// Typed fetch wrappers for /api/*. No secrets here, ever: the admin password is typed by the user at run time.
// Owner: frontend-developer · Requirements: G1, G3, A1, A2, A3, A5, A6, N2
import type {
  AdminBookingActionResponse,
  AdminBookingsResponse,
  AdminSlotsResponse,
  ApiError,
  BookingInput,
  CreateBookingResponse,
  CreateSlotsInput,
  SlotsResponse,
  UpdateBookingInput,
  AdminBooking,
} from "../../shared/types";

export class ApiRequestError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function request<T>(path: string, init: RequestInit = {}, password?: string): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (password) headers.set("Authorization", `Bearer ${password}`);
  let res: Response;
  try {
    res = await fetch(path, { ...init, headers });
  } catch {
    throw new ApiRequestError(0, "network");
  }
  if (res.status === 204) return undefined as T;
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = (data ?? {}) as Partial<ApiError>;
    throw new ApiRequestError(res.status, err.error ?? "error", err.code, err.fields);
  }
  return data as T;
}

export const api = {
  getSlots: () => request<SlotsResponse>("/api/slots"),
  /** Accepts the typed input, or an unvalidated draft that the server will reject with field errors. */
  createBooking: (input: BookingInput | Record<string, unknown>) =>
    request<CreateBookingResponse>("/api/bookings", { method: "POST", body: JSON.stringify(input) }),
};

export const adminApi = {
  listBookings: (pw: string) => request<AdminBookingsResponse>("/api/admin/bookings", {}, pw),
  listSlots: (pw: string) => request<AdminSlotsResponse>("/api/admin/slots", {}, pw),
  createSlots: (pw: string, input: CreateSlotsInput) =>
    request<AdminSlotsResponse>("/api/admin/slots", { method: "POST", body: JSON.stringify(input) }, pw),
  deleteSlot: (pw: string, id: string) =>
    request<void>(`/api/admin/slots/${encodeURIComponent(id)}`, { method: "DELETE" }, pw),
  updateBooking: (pw: string, id: string, input: UpdateBookingInput) =>
    request<{ booking: AdminBooking }>(`/api/admin/bookings/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) }, pw),
  sendDetails: (pw: string, id: string, resend: boolean) =>
    request<AdminBookingActionResponse>(
      `/api/admin/bookings/${encodeURIComponent(id)}/send-details`,
      { method: "POST", body: JSON.stringify({ resend }) },
      pw,
    ),
  cancelBooking: (pw: string, id: string) =>
    request<AdminBookingActionResponse>(`/api/admin/bookings/${encodeURIComponent(id)}/cancel`, { method: "POST" }, pw),
  exportCsv: async (pw: string): Promise<Blob> => {
    let res: Response;
    try {
      res = await fetch("/api/admin/export.csv", { headers: { Authorization: `Bearer ${pw}` } });
    } catch {
      throw new ApiRequestError(0, "network");
    }
    if (!res.ok) throw new ApiRequestError(res.status, "error");
    return res.blob();
  },
};
