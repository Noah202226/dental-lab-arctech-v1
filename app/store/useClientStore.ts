import { create } from "zustand";
import { databases, ID } from "@/lib/appwrite";
import { Models, Query } from "appwrite";

// Replace with your actual Appwrite IDs
const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
const COLLECTION_ID = "clients";
const MAX_LIMIT = 5000; // Standard high limit for Appwrite

// 1. EXTEND Models.Document to inherit system fields ($id, $createdAt, etc.)
interface Client extends Models.Document {
  clinicName: string;
  dentist: string;
  contactPerson: string;
  address: string;
}

interface ClientState {
  clients: Client[];
  isLoading: boolean;
  error: string | null;
  fetchClients: () => Promise<void>;
  addClient: (
    clinicName: string,
    dentist: string,
    contactPerson: string,
    address: string
  ) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  updateClient: (
    id: string,
    data: Partial<Models.Document> & Record<string, any>
  ) => Promise<void>;
  deletingClientId: string | null;
}

export const useClientStore = create<ClientState>((set, get) => ({
  clients: [],
  isLoading: false,
  error: null,
  deletingClientId: null,

  fetchClients: async () => {
    set({ isLoading: true });
    try {
      const response = await databases.listDocuments<Client>(
        DATABASE_ID!,
        COLLECTION_ID,
        [Query.limit(MAX_LIMIT), Query.orderAsc("clinicName")]
      );
      set({ clients: response.documents, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  addClient: async (
    clinicName: string,
    dentist: string,
    contactPerson: string,
    address: string
  ) => {
    set({ isLoading: true });
    try {
      const newDoc = await databases.createDocument<Client>(
        DATABASE_ID!,
        COLLECTION_ID,
        ID.unique(),
        {
          clinicName,
          dentist,
          contactPerson,
          address,
        }
      );

      // Update local state immediately so UI refreshes
      set((state) => ({
        clients: [newDoc, ...state.clients],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err; // Pass error to component if needed for alerts
    }
  },

  deleteClient: async (id) => {
    set({ deletingClientId: id });
    console.log("Deleting client with ID:", id);
    try {
      await databases.deleteDocument(DATABASE_ID!, COLLECTION_ID, id);
      set((state) => ({
        clients: state.clients.filter((c) => c.$id !== id),
      }));
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ deletingClientId: null });
    }
  },
  updateClient: async (id, data) => {
    set({ isLoading: true });
    console.log(id);
    try {
      const updated = await databases.updateDocument<Client>(
        DATABASE_ID!,
        COLLECTION_ID,
        id,
        data
      );
      set((state) => ({
        clients: state.clients.map((c) => (c.$id === id ? updated : c)),
      }));
    } finally {
      set({ isLoading: false });
    }
  },
}));
