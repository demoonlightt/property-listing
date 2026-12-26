import { MOCK_TRANSACTIONS } from "@/data/mock/transactions.mock";
import {
  TransactionSchema,
  type Transaction,
} from "@/schemas/transaction.schema";

export const transactionService = {
  async list(): Promise<Transaction[]> {
    return TransactionSchema.array().parse(MOCK_TRANSACTIONS);
  },

  async getById(id: string): Promise<Transaction | null> {
    const found = MOCK_TRANSACTIONS.find((t) => t.id === id);
    return found ? TransactionSchema.parse(found) : null;
  },
};
