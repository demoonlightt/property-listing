import { MOCK_DRAFTS } from "@/data/mock/drafts.mock";
import { TelegramDraftSchema, type TelegramDraft } from "@/schemas/draft.schema";

export const draftService = {
  async list(): Promise<TelegramDraft[]> {
    return TelegramDraftSchema.array().parse(MOCK_DRAFTS);
  },

  async getById(id: string): Promise<TelegramDraft | null> {
    const found = MOCK_DRAFTS.find((d) => d.id === id);
    return found ? TelegramDraftSchema.parse(found) : null;
  },
};
