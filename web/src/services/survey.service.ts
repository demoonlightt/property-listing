import { MOCK_SURVEYS } from "@/data/mock/surveys.mock";
import { SurveySchema, type Survey } from "@/schemas/survey.schema";

export const surveyService = {
  async list(): Promise<Survey[]> {
    return SurveySchema.array().parse(MOCK_SURVEYS);
  },

  async getById(id: string): Promise<Survey | null> {
    const found = MOCK_SURVEYS.find((s) => s.id === id);
    return found ? SurveySchema.parse(found) : null;
  },
};
