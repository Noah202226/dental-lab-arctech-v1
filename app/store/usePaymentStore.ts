import { create } from "zustand";
import { databases } from "@/lib/appwrite"; // Adjust path to your config
import { ID, Query } from "appwrite";

export interface Payment {
  $id?: string; // Appwrite document ID
  caseId: string; // Related Case ID
  amount: number; // Transaction amount
  date: string; // ISO Timestamp
  method?: string; // Optional: cash, gcash, etc.
  note?: string;
}

interface PaymentState {
  payments: Record<string, Payment[]>;
  isLoading: boolean;
  error: string | null;

  fetchPaymentsByCase: (caseId: string) => Promise<void>;
  addPaymentRecord: (paymentData: Omit<Payment, "$id">) => Promise<void>;
  // CHANGE THIS LINE:
  deletePayment: (paymentId: string, caseId: string) => Promise<void>;
  clearPayments: () => void;
}

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
const PAYMENTS_COLLECTION_ID = "payments";
const PAYMENT_LIMIT = 5000;

export const usePaymentStore = create<PaymentState>((set, get) => ({
  payments: {},
  isLoading: false,
  error: null,

  /**
   * Fetches all ledger entries for a specific case
   * Ordered by date descending (newest first)
   */
  fetchPaymentsByCase: async (caseId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await databases.listDocuments(
        DATABASE_ID!,
        PAYMENTS_COLLECTION_ID!,
        [
          Query.equal("caseId", caseId),
          Query.orderDesc("date"), // Ledger style: newest at the top
          Query.limit(PAYMENT_LIMIT),
        ]
      );

      const docs = response.documents as unknown as Payment[];

      set((state) => ({
        payments: {
          ...state.payments,
          [caseId]: docs,
        },
      }));
    } catch (err: any) {
      set({ error: err.message });
      console.error("Fetch payments error:", err);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Adds a new transaction to the ledger and updates local state
   */
  addPaymentRecord: async (paymentData) => {
    set({ isLoading: true, error: null });
    try {
      // Construct the payload dynamically
      const payload: any = {
        caseId: paymentData.caseId,
        amount: paymentData.amount,
        date: paymentData.date,
      };

      // Only include the note if it's not empty,
      // or send null if your schema allows it.
      if (paymentData.note && paymentData.note.trim() !== "") {
        payload.note = paymentData.note;
      }

      const newDoc = await databases.createDocument(
        DATABASE_ID!,
        PAYMENTS_COLLECTION_ID!,
        ID.unique(),
        payload
      );

      const createdPayment = newDoc as unknown as Payment;

      set((state) => ({
        payments: {
          ...state.payments,
          [paymentData.caseId]: [
            createdPayment,
            ...(state.payments[paymentData.caseId] || []),
          ],
        },
      }));
    } catch (err: any) {
      set({ error: err.message });
      console.error("Appwrite Error Detail:", err.response); // This will show the exact field causing the 400
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  // Add this inside your usePaymentStore create block
  deletePayment: async (paymentId: string, caseId: string) => {
    set({ isLoading: true });
    try {
      // 1. Delete from Appwrite
      await databases.deleteDocument(
        DATABASE_ID!,
        PAYMENTS_COLLECTION_ID!,
        paymentId
      );

      // 2. Update local state
      set((state) => ({
        payments: {
          ...state.payments,
          [caseId]: state.payments[caseId].filter(
            (p: any) => p.$id !== paymentId
          ),
        },
      }));
    } catch (err: any) {
      console.error("Delete failed:", err.message);
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  clearPayments: () => set({ payments: {} }),
}));
