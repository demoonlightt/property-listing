"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  MOCK_BUYERS,
  MOCK_DRAFTS,
  MOCK_PROPERTIES,
  MOCK_SURVEYS,
  MOCK_TRANSACTIONS,
} from "@/data/mock";
import type { BuyerRequest } from "@/schemas/buyer.schema";
import type { TelegramDraft } from "@/schemas/draft.schema";
import type {
  AdminPropertyRecord,
  PropertyStatus,
} from "@/schemas/property.schema";
import type { RejectionReason, Survey } from "@/schemas/survey.schema";
import type {
  Transaction,
  TransactionStage,
} from "@/schemas/transaction.schema";

const AUTH_STORAGE_KEY = "rumahteduh_admin_demo_auth";

export const DEMO_ADMIN_ACCOUNT = {
  email: "admin@rumahteduh.id",
  password: "password123",
  name: "Hendra Wijaya",
} as const;

interface AdminStoreContextValue {
  // Auth
  isAuthenticated: boolean;
  authReady: boolean;
  adminName: string;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Data
  properties: AdminPropertyRecord[];
  drafts: TelegramDraft[];
  buyers: BuyerRequest[];
  surveys: Survey[];
  transactions: Transaction[];

  // Property mutations
  addProperty: (record: AdminPropertyRecord) => void;
  updateProperty: (
    id: string,
    patch: Partial<AdminPropertyRecord>,
    priceDropNote?: string
  ) => void;
  updatePropertyStatus: (id: string, status: PropertyStatus) => void;
  verifyPropertyStillAvailable: (id: string) => void;

  // Draft mutations
  updateDraft: (id: string, patch: Partial<TelegramDraft>) => void;

  // Buyer mutations
  addBuyer: (buyer: BuyerRequest) => void;

  // Survey mutations
  addSurvey: (survey: Survey) => void;
  markSurveyMatched: (surveyId: string) => void;
  markSurveyNotMatched: (
    surveyId: string,
    reasons: RejectionReason[],
    recommendedIds: string[],
    note?: string
  ) => void;

  // Transaction mutations
  updateTransactionStage: (id: string, stage: TransactionStage) => void;
  toggleTransactionChecklist: (id: string, checklistId: string) => void;
  updateTransactionDeadline: (id: string, deadlineDate: string) => void;
  toggleTransactionCommissionPaid: (id: string) => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const [properties, setProperties] =
    useState<AdminPropertyRecord[]>(MOCK_PROPERTIES);
  const [drafts, setDrafts] = useState<TelegramDraft[]>(MOCK_DRAFTS);
  const [buyers, setBuyers] = useState<BuyerRequest[]>(MOCK_BUYERS);
  const [surveys, setSurveys] = useState<Survey[]>(MOCK_SURVEYS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(MOCK_TRANSACTIONS);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved === "1") setIsAuthenticated(true);
    } catch {
      // Abaikan jika storage diblokir
    } finally {
      setAuthReady(true);
    }
  }, []);

  function login(email: string, password: string): boolean {
    const ok =
      email.trim().toLowerCase() === DEMO_ADMIN_ACCOUNT.email &&
      password === DEMO_ADMIN_ACCOUNT.password;
    if (ok) {
      setIsAuthenticated(true);
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, "1");
      } catch {
        // Abaikan
      }
    }
    return ok;
  }

  function logout() {
    setIsAuthenticated(false);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Abaikan
    }
  }

  function addProperty(record: AdminPropertyRecord) {
    setProperties((prev) => [record, ...prev]);
  }

  function updateProperty(
    id: string,
    patch: Partial<AdminPropertyRecord>,
    priceDropNote?: string
  ) {
    const now = new Date().toISOString();
    setProperties((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const priceChanged =
          typeof patch.price === "number" && patch.price !== item.price;
        const nextHistory = priceChanged
          ? [
              ...item.priceHistory,
              {
                date: now,
                price: patch.price!,
                note:
                  priceDropNote ??
                  (patch.price! < item.price
                    ? "Penurunan harga"
                    : "Pembaruan harga"),
              },
            ]
          : item.priceHistory;

        return {
          ...item,
          ...patch,
          priceHistory: nextHistory,
          updatedAt: now,
          lastVerifiedAt: now,
        };
      })
    );
  }

  function updatePropertyStatus(id: string, status: PropertyStatus) {
    const now = new Date().toISOString();
    setProperties((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status, updatedAt: now, lastVerifiedAt: now }
          : item
      )
    );
  }

  function verifyPropertyStillAvailable(id: string) {
    const now = new Date().toISOString();
    setProperties((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, lastVerifiedAt: now, updatedAt: now }
          : item
      )
    );
  }

  function updateDraft(id: string, patch: Partial<TelegramDraft>) {
    setDrafts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function addBuyer(buyer: BuyerRequest) {
    setBuyers((prev) => [buyer, ...prev]);
  }

  function addSurvey(survey: Survey) {
    setSurveys((prev) => [survey, ...prev]);
  }

  function markSurveyMatched(surveyId: string) {
    const target = surveys.find((s) => s.id === surveyId);
    setSurveys((prev) =>
      prev.map((s) => (s.id === surveyId ? { ...s, status: "MATCHED" } : s))
    );
    if (target) {
      updatePropertyStatus(target.propertyId, "NEGOTIATION");
    }
  }

  function markSurveyNotMatched(
    surveyId: string,
    reasons: RejectionReason[],
    recommendedIds: string[],
    note?: string
  ) {
    const target = surveys.find((s) => s.id === surveyId);
    setSurveys((prev) =>
      prev.map((s) =>
        s.id === surveyId
          ? {
              ...s,
              status: "NOT_MATCHED",
              rejectionReasons: reasons,
              recommendedPropertyIds: recommendedIds,
              notes: note ?? s.notes,
            }
          : s
      )
    );

    if (target) {
      const exists = buyers.some(
        (b) =>
          b.id === target.buyerRequestId ||
          b.phone.replace(/\D/g, "") === target.buyerPhone.replace(/\D/g, "")
      );
      if (!exists) {
        addBuyer({
          id: `buyer-srv-${Date.now()}`,
          name: target.buyerName,
          phone: target.buyerPhone,
          preferredDistricts: [target.propertyDistrict],
          maxBudget: target.propertyPrice,
          minBedrooms: 3,
          paymentPlan: "BELUM_YAKIN",
          mustHaveTwoCarAccess: reasons.includes("AKSES_SEMPIT"),
          notes:
            note ??
            `Tindak lanjut survei ${target.propertyCode} (kurang cocok).`,
          source: "SURVEY_FOLLOWUP",
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  function updateTransactionStage(id: string, stage: TransactionStage) {
    const now = new Date().toISOString();
    const target = transactions.find((t) => t.id === id);
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              stage,
              completedAt: stage === "SOLD" ? now : t.completedAt,
              commissionPaid:
                stage === "COMMISSION_RECEIVED" || stage === "SOLD"
                  ? true
                  : t.commissionPaid,
            }
          : t
      )
    );
    if (target && stage === "SOLD") {
      updatePropertyStatus(target.propertyId, "SOLD");
    }
  }

  function toggleTransactionChecklist(id: string, checklistId: string) {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              checklist: t.checklist.map((item) =>
                item.id === checklistId
                  ? { ...item, checked: !item.checked }
                  : item
              ),
            }
          : t
      )
    );
  }

  function updateTransactionDeadline(id: string, deadlineDate: string) {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, deadlineDate } : t))
    );
  }

  function toggleTransactionCommissionPaid(id: string) {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, commissionPaid: !t.commissionPaid } : t
      )
    );
  }

  return (
    <AdminStoreContext.Provider
      value={{
        isAuthenticated,
        authReady,
        adminName: DEMO_ADMIN_ACCOUNT.name,
        login,
        logout,
        properties,
        drafts,
        buyers,
        surveys,
        transactions,
        addProperty,
        updateProperty,
        updatePropertyStatus,
        verifyPropertyStillAvailable,
        updateDraft,
        addBuyer,
        addSurvey,
        markSurveyMatched,
        markSurveyNotMatched,
        updateTransactionStage,
        toggleTransactionChecklist,
        updateTransactionDeadline,
        toggleTransactionCommissionPaid,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error("useAdminStore must be used inside AdminStoreProvider");
  }
  return ctx;
}
