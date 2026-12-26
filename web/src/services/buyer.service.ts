import { MOCK_BUYERS } from "@/data/mock/buyers.mock";
import { BuyerRequestSchema, type BuyerRequest } from "@/schemas/buyer.schema";

export const buyerService = {
  async list(): Promise<BuyerRequest[]> {
    return BuyerRequestSchema.array().parse(MOCK_BUYERS);
  },

  async getById(id: string): Promise<BuyerRequest | null> {
    const found = MOCK_BUYERS.find((b) => b.id === id);
    return found ? BuyerRequestSchema.parse(found) : null;
  },
};
