import { apiService } from './ApiService';

export interface Company {
  id: number;
  companyName: string;
  code: string;
  address: string;
  phone: string;
  email: string;
  taxCode: string;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCompanyRequest {
  companyName: string;
  code: string;
  address: string;
  phone: string;
  email: string;
  taxCode: string;
  status?: string;
  isActive?: boolean;
}

export interface UpdateCompanyRequest {
  companyName: string;
  code: string;
  address: string;
  phone: string;
  email: string;
  taxCode: string;
  status?: string;
  isActive?: boolean;
}

class CompanyService {
  private baseUrl = '/companies';

  // Get all companies
  async getCompanies(): Promise<Company[]> {
    try {
      const response = await apiService.get<any>(this.baseUrl);
      // Handle different response structures
      if (Array.isArray(response)) {
        return response;
      } else if (response && Array.isArray(response.data)) {
        return response.data;
      } else if (response && Array.isArray(response.companies)) {
        return response.companies;
      } else {
        console.warn('Unexpected response structure for companies:', response);
        return [];
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      return [];
    }
  }

  // Delete company
  async deleteCompany(id: number): Promise<void> {
    try {
      await apiService.delete(`${this.baseUrl}/${id}`);
    } catch (error) {
      console.error('Error deleting company:', error);
      throw error;
    }
  }

  // Clear and seed real companies
  async clearAndSeedRealCompanies(): Promise<void> {
    try {
      await apiService.post(`${this.baseUrl}/clear-and-seed-real-companies`);
    } catch (error) {
      console.error('Error clearing and seeding real companies:', error);
      throw error;
    }
  }

  // Get company by ID
  async getCompany(id: number): Promise<Company> {
    try {
      const response = await apiService.get<Company>(`${this.baseUrl}/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching company:', error);
      throw error;
    }
  }

  // Create company
  async createCompany(company: CreateCompanyRequest): Promise<Company> {
    try {
      const response = await apiService.post<Company>(this.baseUrl, company);
      return response;
    } catch (error) {
      console.error('Error creating company:', error);
      throw error;
    }
  }

  // Update company
  async updateCompany(id: number, company: UpdateCompanyRequest): Promise<Company> {
    try {
      const response = await apiService.put<Company>(`${this.baseUrl}/${id}`, company);
      return response;
    } catch (error) {
      console.error('Error updating company:', error);
      throw error;
    }
  }

  // Seed real companies
  async seedRealCompanies(): Promise<any> {
    try {
      const response = await apiService.post<any>(`${this.baseUrl}/seed-real-companies`);
      return response;
    } catch (error) {
      console.error('Error seeding companies:', error);
      throw error;
    }
  }
}

export const companyService = new CompanyService();
