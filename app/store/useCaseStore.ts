import { create } from "zustand";
import { databases, ID } from "@/lib/appwrite";
import { Models, Query } from "appwrite";

interface CaseData {
  patientName: string;
  clientId: string;
  jobOrderNumber: string;
  dueDate: string;
  dateIn: string;
  price: number;
  status: string;
  instruction: string;
  paidAmount: number;
}

interface CaseState {
  cases: any[];
  isLoading: boolean;

  fetchCasesByClient: (clientId?: string) => Promise<void>;
  addCase: (data: CaseData) => Promise<void>;
  updateCase: (
    documentId: string,
    data: Partial<Models.Document> & Record<string, any>
  ) => Promise<void>;
  deleteCase: (documentId: string) => Promise<void>;
  deletingId: string | null;
}

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const COLLECTION_ID = "cases";
const MAX_LIMIT = 5000; // Define your desired limit here

export const useCaseStore = create<CaseState>((set, get) => ({
  cases: [],
  isLoading: false,
  deletingId: null,

  // READ: Fetch cases for the selected partner
  fetchCasesByClient: async (clientId?: string) => {
    set({ isLoading: true });
    try {
      // Build the queries array
      const queries = [Query.orderDesc("$createdAt"), Query.limit(MAX_LIMIT)];

      // ONLY add the filter if clientId is provided and not empty
      if (clientId && clientId.trim() !== "") {
        queries.push(Query.equal("clientId", clientId));
      }

      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_ID,
        queries
      );

      set({ cases: response.documents });
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  // CREATE: Add new case and update local state
  addCase: async (caseData) => {
    set({ isLoading: true });
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        caseData
      );

      // Update local state so the table refreshes instantly
      set({ cases: [response, ...get().cases] });
    } catch (error) {
      console.error("Create Error:", error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // UPDATE: Modify an existing record
  updateCase: async (
    documentId: string,
    data: (Partial<Models.Document> & Record<string, any>) | undefined
  ) => {
    set({ isLoading: true });
    try {
      const updatedDoc = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        documentId,
        data
      );

      // Update local state: find the case and replace it
      set({
        cases: get().cases.map((c) => (c.$id === documentId ? updatedDoc : c)),
      });
    } catch (error) {
      console.error("Update Error:", error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // DELETE: Remove a record
  deleteCase: async (documentId: string) => {
    if (!documentId) throw new Error("documentId is required"); // Safety check

    set({ isLoading: true });

    set({ deletingId: documentId }); // Set specifically which ID is being deleted

    try {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTION_ID,
        documentId // This must be the Appwrite $id string
      );

      set({
        cases: get().cases.filter((c) => c.$id !== documentId),
      });
    } catch (error) {
      console.error("Delete Error:", error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));
