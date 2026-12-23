import type {
  Components002,
  Components003,
  Components004,
  Components005,
  components,
} from "@step-job/api-client";

import { authorization, currentUserId } from "./dev-session";

type Schemas = components["schemas"];
type ImportSchemas = Components002["schemas"];
type DocumentSchemas = Components003["schemas"];

export type Profile = Schemas["Profile"];
export type Identity = Schemas["Identity"];
export type JapanProfile = Schemas["JapanProfile"];
export type WorkExperience = Schemas["WorkExperience"];
export type Education = Schemas["Education"];
export type Certification = Schemas["Certification"];
export type Skill = Schemas["Skill"];
export type Language = Schemas["Language"];
export type CareerPreference = Schemas["CareerPreference"];
export type CareerStory = Schemas["CareerStory"];
export type ProposedEntry = Schemas["ProposedEntry"];
export type CareerImport = ImportSchemas["ImportDetail"];
export type DateConvention = DocumentSchemas["DateConvention"];
export type PaperSize = DocumentSchemas["PaperSize"];
export type ReadinessReport = DocumentSchemas["ReadinessReport"];
export type ShokumuRequest = Components004["schemas"]["ShokumuKeirekishoRequest"];
export type ResumeRequest = Components005["schemas"]["ResumeRequest"];
export type ResumeReadinessReport = Components005["schemas"]["ResumeReadinessReport"];
export type TranslationDraftRequest = Components005["schemas"]["TranslationDraftRequest"];
export type TranslationDraft = Components005["schemas"]["TranslationDraft"];
export type TranslationApproval = Components005["schemas"]["TranslationApproval"];
export type StoredTranslation = Components005["schemas"]["StoredTranslation"];
export type UntranslatedField = Components005["schemas"]["UntranslatedField"];
export type UntranslatedName = Components005["schemas"]["UntranslatedName"];
export type EnglishEntry = DocumentSchemas["EnglishEntry"];

/** A generated document, with what the interface needs to say about it. */
export type GeneratedDocument = {
  blob: Blob;
  filename: string;
  /** How long it runs. More than two pages is worth telling the user (FR-018a). */
  pages: number;
  /** What it was based on, so its claims stay traceable (FR-016). */
  snapshotId: string;
};
export type Locale = Schemas["Locale"];

/**
 * A validation rejection, carrying the field the API objected to and why.
 * FR-014 requires the interface show that reason rather than a generic failure,
 * so the shape is preserved all the way to the form field.
 */
export class ValidationError extends Error {
  readonly failures: { field: string; reason: string }[];

  constructor(failures: { field: string; reason: string }[], message = "Validation failed") {
    super(message);
    this.name = "ValidationError";
    this.failures = failures;
  }
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...authorization(await currentUserId()),
      ...(init.headers ?? {}),
    },
    credentials: "include",
    // Never cached: a profile page rendered from a build-time snapshot would
    // show one user's data, or an empty profile, to everyone.
    cache: "no-store",
  });

  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 422 && body?.failures) {
      throw new ValidationError(body.failures, body.message);
    }
    throw new ApiError(
      response.status,
      body?.code ?? "error",
      body?.message ?? response.statusText,
    );
  }

  return body as T;
}

export const api = {
  getProfile: () => request<Profile>("/profile"),
  createProfile: () => request<Profile>("/profile", { method: "POST" }),
  setLocale: (interface_locale: Locale) =>
    request<Profile>("/profile", {
      method: "PATCH",
      body: JSON.stringify({ interface_locale }),
    }),
  completeness: () =>
    request<Record<string, { complete: boolean; entry_count: number }>>("/profile/completeness"),

  putIdentity: (body: Identity) =>
    request<Identity>("/profile/identity", { method: "PUT", body: JSON.stringify(body) }),
  putJapan: (body: JapanProfile) =>
    request<JapanProfile>("/profile/japan", { method: "PUT", body: JSON.stringify(body) }),
  putPreferences: (body: CareerPreference) =>
    request<CareerPreference>("/profile/preferences", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  createEntry: <T>(section: string, body: unknown) =>
    request<T>(`/profile/${section}`, { method: "POST", body: JSON.stringify(body) }),
  updateEntry: <T>(section: string, id: string, body: unknown) =>
    request<T>(`/profile/${section}/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteEntry: (section: string, id: string, confirm = false) =>
    request<void>(`/profile/${section}/${id}${confirm ? "?confirm=true" : ""}`, {
      method: "DELETE",
    }),

  listStories: (q?: string) =>
    request<CareerStory[]>(`/profile/stories${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createStory: (body: unknown) =>
    request<CareerStory>("/profile/stories", { method: "POST", body: JSON.stringify(body) }),
  updateStory: (id: string, body: unknown) =>
    request<CareerStory>(`/profile/stories/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteStory: (id: string) => request<void>(`/profile/stories/${id}`, { method: "DELETE" }),

  listProposals: (status = "pending") =>
    request<ProposedEntry[]>(`/profile/proposals?status=${status}`),
  acceptProposal: (id: string, payload?: Record<string, unknown>) =>
    request<{ proposal_id: string; created_entry_id: string; entry_type: string }>(
      `/profile/proposals/${id}/accept`,
      { method: "POST", body: JSON.stringify({ payload: payload ?? null }) },
    ),
  rejectProposal: (id: string) =>
    request<void>(`/profile/proposals/${id}/reject`, { method: "POST" }),
  mergeProposal: (id: string, target_entry_id: string, payload?: Record<string, unknown>) =>
    request<WorkExperience>(`/profile/proposals/${id}/merge`, {
      method: "POST",
      body: JSON.stringify({ target_entry_id, payload: payload ?? null }),
    }),

  uploadImport: async (file: File): Promise<CareerImport> => {
    // Multipart: the browser sets its own Content-Type with the boundary, so
    // the JSON default from `request` cannot be used here.
    const body = new FormData();
    body.append("file", file);

    const response = await fetch(`${BASE}/profile/imports/upload`, {
      method: "POST",
      headers: authorization(await currentUserId()),
      body,
      credentials: "include",
      cache: "no-store",
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(
        response.status,
        payload?.code ?? "error",
        payload?.message ?? response.statusText,
      );
    }
    return payload as CareerImport;
  },

  /**
   * Generate a 履歴書.
   *
   * Not routed through `request`, which parses every response as JSON: this
   * one is a document. The 422 is still mapped to a ValidationError, because a
   * profile missing a name must name the missing field rather than fail
   * generically (FR-015).
   */
  generateRirekisho: async (
    options: { date_convention?: DateConvention; paper_size?: PaperSize } = {},
  ): Promise<GeneratedDocument> => {
    return generateDocument("rirekisho", options);
  },

  generateShokumuKeirekisho: (options: ShokumuRequest): Promise<GeneratedDocument> =>
    generateDocument("shokumu-keirekisho", options),

  generateResume: (options: ResumeRequest): Promise<GeneratedDocument> =>
    generateDocument("resume", options),
  resumeReadiness: () => request<ResumeReadinessReport>("/profile/documents/resume/readiness"),

  draftTranslation: (body: TranslationDraftRequest) =>
    request<TranslationDraft>("/profile/translations/drafts", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  approveTranslation: (body: TranslationApproval) =>
    request<StoredTranslation>("/profile/translations", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteTranslation: (id: string) =>
    request<void>(`/profile/translations/${encodeURIComponent(id)}`, { method: "DELETE" }),

  /**
   * What a 履歴書 would lack, asked before it is generated rather than after.
   *
   * Read-only: nothing is produced and no snapshot is recorded, so this is
   * safe to call on every visit to the document page (FR-022c).
   */
  rirekishoReadiness: () => request<ReadinessReport>("/profile/documents/rirekisho/readiness"),

  listImports: () => request<CareerImport[]>("/profile/imports"),
  getImport: (id: string) => request<CareerImport>(`/profile/imports/${id}`),
  importText: (text: string) =>
    request<CareerImport>("/profile/imports", { method: "POST", body: JSON.stringify({ text }) }),
  cancelImport: (id: string) =>
    request<CareerImport>(`/profile/imports/${id}/cancel`, { method: "POST" }),

  exportProfile: async (): Promise<Blob> => {
    const response = await fetch(`${BASE}/profile/export`, {
      method: "POST",
      headers: authorization(await currentUserId()),
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      throw new ApiError(response.status, "export_failed", "Profile export failed");
    }
    return response.blob();
  },

  deleteProfile: () =>
    request<{ erased_immediately: string[]; recoverable_until: string }>("/profile", {
      method: "DELETE",
    }),
  restoreProfile: () => request<Profile>("/profile/restore", { method: "POST" }),
};

/** Binary document responses share authentication, validation and metadata. */
async function generateDocument(
  document: "rirekisho" | "resume" | "shokumu-keirekisho",
  options: unknown,
): Promise<GeneratedDocument> {
  const response = await fetch(`${BASE}/profile/documents/${document}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authorization(await currentUserId()),
    },
    body: JSON.stringify(options),
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    if (response.status === 422 && body?.failures) {
      throw new ValidationError(body.failures, body.message);
    }
    throw new ApiError(
      response.status,
      body?.code ?? "error",
      body?.message ?? response.statusText,
    );
  }

  return {
    blob: await response.blob(),
    filename: filenameFrom(response.headers.get("Content-Disposition"), `${document}.pdf`),
    pages: Number(response.headers.get("X-Document-Pages") ?? 1),
    snapshotId: response.headers.get("X-Snapshot-Id") ?? "",
  };
}

/**
 * The name the server gave the document, falling back to a sensible one.
 *
 * The header is only readable because the API exposes it to this origin; if
 * that ever stops being true the download still works, under the default name.
 */
function filenameFrom(disposition: string | null, fallback: string): string {
  const match = disposition?.match(/filename="([^"]+)"/);
  return match?.[1] ?? fallback;
}
