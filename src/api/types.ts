export type BookingStatus = 'HOLD' | 'EXPIRED' | 'CONFIRMED' | 'STARTED' | 'COMPLETED' | 'CANCELLED';
export const BOOKING_STATUSES: BookingStatus[] = ['HOLD', 'EXPIRED', 'CONFIRMED', 'STARTED', 'COMPLETED', 'CANCELLED'];

export interface PageMeta { page: number; limit: number; total: number; totalPages: number }
export interface Paged<T> { data: T[]; meta: PageMeta }

export interface Host { id: string; displayName: string }

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  transmission: string;
  seats: number;
  airConditioning: boolean;
  consumption: number;
  rateDay: number;
  currency: string;
  images: { main: string; gallery: string[] };
  rating: { average: number; count: number };
  status: 'PUBLISHED';
  host: Host;
}

export interface AvailabilityParams { vehicleIds: string[]; from: string; to: string; startTime: string; endTime: string }
export interface AvailabilityRow { vehicleId: string; available: boolean; reason?: 'BOOKED' | 'BLOCKED' | 'NOT_FOUND'; rateDay?: number; currency?: string }
export interface AvailabilityResponse {
  data: AvailabilityRow[];
  meta: { from: string; to: string; startTime: string; endTime: string; timezone: string; gapHours: number };
}

export type UnavailabilityReason = 'BOOKED' | 'BLOCKED';
/** A span when the vehicle cannot be rented; `from`/`to` are inclusive local days (BOOKED already includes the gap). */
export interface UnavailabilityItem { from: string; to: string; startsAt: string; endsAt: string; reason: UnavailabilityReason }
export interface UnavailabilityResponse {
  data: UnavailabilityItem[];
  meta: { vehicleId: string; from: string; to: string; timezone: string; gapHours: number };
}

export interface Period { from: string; to: string; startTime: string; endTime: string; timezone?: string }
export interface Pricing {
  rateDay: number; totalDays: number; totalHours: number; subtotal: number; advance: number; serviceFee: number; amountDue: number; total: number; currency: string;
}

export interface QuoteInput { vehicleId: string; from: string; to: string; startTime: string; endTime: string }
export interface Quote { quoteId: string; expiresAt: string; vehicle: { id: string; rateDay: number; currency: string }; period: Period; pricing: Pricing }

export type IdentityDocumentType = 'NATIONAL_ID' | 'PASSPORT';
/** The identity check the partner did on its own customer; Carvi stores it and does not verify again. */
export interface IdentityVerification { documentType: IdentityDocumentType; verifiedAt: string; reference?: string | null }
export interface Customer {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  /** Where the customer lives (ISO-3166 alpha-2); `null` on bookings made before the field. */
  residenceCountry: string | null;
  /** Required when `residenceCountry` is `SV`. */
  identityVerification?: IdentityVerification | null;
}
/** Exact delivery / return address; required with SAN_SALVADOR and rejected with AIRPORT. */
export interface Address { municipality: string; line: string }
export interface Place { location: string; address?: Address | null }
export type MetadataValue = string | number | boolean;
/** Flat key/value data the channel attaches to a booking; set only on creation. */
export type Metadata = Record<string, MetadataValue>;

export interface BookingInput { quoteId: string; externalReference?: string; customer: Customer; pickup: Place; dropoff: Place; metadata?: Metadata }

export interface BookingVehicle {
  id: string; brand: string; model: string; year: number; type: string; transmission: string; seats: number; airConditioning: boolean; image?: string; host?: Host;
}
export interface BookingPayment { provider: string; externalPaymentId: string; amount: number; currency: string; status: string }
export interface BookingCancellation { reason: string | null; at: string | null; refundableAmount: number }

export interface Booking {
  id: string;
  confirmationCode: string;
  status: BookingStatus;
  channel: string;
  externalReference: string | null;
  vehicle: BookingVehicle;
  customer: Customer;
  period: Period;
  pickup: Place;
  dropoff: Place;
  pricing: Pricing;
  hold: { expiresAt: string } | null;
  payment: BookingPayment | null;
  cancellation: BookingCancellation | null;
  metadata: Metadata | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentInput { externalPaymentId: string; amount: number; currency: 'USD' }
export interface CancelResult { booking: Booking; cancellation: { reason: string; refundableAmount: number; currency: string; policy: string } }

export interface BookingsFilter { page: number; limit: number; status?: BookingStatus; from?: string; to?: string }

export interface HealthResponse {
  status: string; time: string; environment: 'sandbox' | 'production'; database: 'up' | 'down'; credential: { clientId: string; scopes: string[] };
}
export interface ServerConfig { apiBaseUrl: string; clientId: string; webhookUrl: string; webhookSecretsConfigured: number; webhookAuthTokenConfigured: boolean }

export type SignatureStatus = 'VALID' | 'INVALID' | 'UNSIGNED' | 'UNVERIFIED';
export type AuthStatus = 'VALID' | 'INVALID' | 'MISSING' | 'NOT_REQUIRED';

/** A webhook delivery as recorded by the local demo server. */
export interface ReceivedEvent {
  id: string;
  receivedAt: string;
  type: string;
  eventId: string;
  keyId: string;
  timestamp: string;
  signatureStatus: SignatureStatus;
  reason?: 'NO_SECRETS' | 'NO_SIGNATURE' | 'STALE' | 'MISMATCH';
  authStatus: AuthStatus;
  /** True when the demo server answered 200. */
  accepted: boolean;
  duplicate: boolean;
  payload: unknown;
  headers: Record<string, string>;
}
export interface ErrorEnvelope { error: { code: string; message: string; details: unknown; requestId: string } }

export const PLACES = [
  { code: 'AIRPORT', label: 'Aeropuerto Internacional de San Salvador' },
  { code: 'SAN_SALVADOR', label: 'Ciudad de San Salvador' },
] as const;
export const DOCUMENT_TYPES: Array<{ code: IdentityDocumentType; label: string }> = [
  { code: 'NATIONAL_ID', label: 'DUI' },
  { code: 'PASSPORT', label: 'Pasaporte' },
];
export const documentTypeLabel = (code: string): string => DOCUMENT_TYPES.find((d) => d.code === code)?.label ?? code;

/** Municipalities of the San Salvador metro area accepted by `address.municipality`. */
export const METRO_MUNICIPALITIES = [
  'Antiguo Cuscatlán', 'Apopa', 'Ayutuxtepeque', 'Cuscatancingo', 'Ciudad Delgado', 'Ilopango', 'Mejicanos',
  'Nejapa', 'San Marcos', 'San Martín', 'San Salvador', 'Santa Tecla', 'Soyapango', 'Tonacatepeque',
] as const;

export const placeLabel = (code: string): string => PLACES.find((p) => p.code === code)?.label ?? code;
