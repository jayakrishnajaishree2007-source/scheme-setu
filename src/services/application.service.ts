import { ApplicationField } from "@/types";

export interface ApplicationService {
  prepareFormFields(applicationId: string): Promise<ApplicationField[]>;
  submitMockApplication(applicationId: string): Promise<{ success: boolean; trackingId: string }>;
}

export class MockApplicationService implements ApplicationService {
  async prepareFormFields(applicationId: string): Promise<ApplicationField[]> {
    // Unused placeholder in Prompt 1
    void applicationId;
    return [];
  }

  async submitMockApplication(applicationId: string): Promise<{ success: boolean; trackingId: string }> {
    // Unused placeholder in Prompt 1
    void applicationId;
    return {
      success: true,
      trackingId: `MOCK-NSP-${Math.floor(100000 + Math.random() * 900000)}`,
    };
  }
}

export const applicationService: ApplicationService = new MockApplicationService();
