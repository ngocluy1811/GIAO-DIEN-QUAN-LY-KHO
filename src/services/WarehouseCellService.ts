import { apiService } from './ApiService';

export interface CellDetails {
  id: number;
  warehouseId: number;
  row: number;
  column: number;
  code: string;
  productName?: string;
  batchNumber?: string;
  maxCapacity: number;
  currentAmount: number;
  status: string;
  zone?: string;
  lastUpdated?: string;
  assignedStaff?: string;
  notes?: string;
}

export interface UpdateCellRequest {
  productName?: string;
  batchNumber?: string;
  MaxCapacity?: number;  // Match backend DTO
  CurrentCapacity?: number;  // Match backend DTO
  Status?: string;  // Match backend DTO
  Zone?: string;  // Match backend DTO
  AssignedStaff?: string;  // Match backend DTO
  Notes?: string;  // Match backend DTO
  
  // Environment fields with validation
  Temperature?: string;  // Max 50 characters
  Humidity?: string;  // Max 50 characters
  Ventilation?: string;  // Max 50 characters
  SensorStatus?: string;  // Max 50 characters
  ElectronicScale?: string;  // Max 50 characters
  Dimensions?: string;  // Max 100 characters
}

export interface UpdateWarehouseSizeRequest {
  Width: number;
  Height: number;
}

export interface EnvironmentInfo {
  temperature?: string;
  humidity?: string;
  ventilation?: string;
  sensorStatus?: string;
  electronicScale?: string;
  dimensions?: string;
}

export interface ImportGoodsRequest {
  productName: string;
  amount: number;
  batchNumber?: string;
  productionDate?: string;
  expiryDate?: string;
  supplier?: string;
  notes?: string;
}

export interface ExportGoodsRequest {
  amount: number;
  destination?: string;
  reason?: string;
  notes?: string;
}

export interface AssignStaffRequest {
  staffId: number;
  staffName: string;
  notes?: string;
}

export interface MaintenanceRequest {
  type: string;
  description: string;
  scheduledDate: string;
  assignedStaff?: string;
  notes?: string;
}

export interface InventoryCheckRequest {
  actualAmount: number;
  discrepancy: number;
  notes?: string;
}

export interface CellActivity {
  id: number;
  activity: string;
  user: string;
  timestamp: string;
  completed: boolean;
  details?: string;
}

class WarehouseCellService {
  // Get cell details
  async getCellDetails(warehouseId: number, cellId: number): Promise<CellDetails> {
    try {
      const response = await apiService.get<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}`);
      return response;
    } catch (error) {
      console.error('Error fetching cell details:', error);
      throw error;
    }
  }

  // Update cell information
  async updateCell(warehouseId: number, cellId: number, data: UpdateCellRequest): Promise<CellDetails> {
    try {
      const response = await apiService.put<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}`, data);
      return response;
    } catch (error) {
      console.error('Error updating cell:', error);
      throw error;
    }
  }

  // Import goods into cell
  async importGoods(warehouseId: number, cellId: number, data: ImportGoodsRequest): Promise<CellDetails> {
    try {
      const response = await apiService.post<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}/import`, data);
      return response;
    } catch (error) {
      console.error('Error importing goods:', error);
      throw error;
    }
  }

  // Export goods from cell
  async exportGoods(warehouseId: number, cellId: number, data: ExportGoodsRequest): Promise<CellDetails> {
    try {
      const response = await apiService.post<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}/export`, data);
      return response;
    } catch (error) {
      console.error('Error exporting goods:', error);
      throw error;
    }
  }

  // Assign staff to cell
  async assignStaff(warehouseId: number, cellId: number, data: AssignStaffRequest): Promise<CellDetails> {
    try {
      const response = await apiService.post<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}/assign-staff`, data);
      return response;
    } catch (error) {
      console.error('Error assigning staff:', error);
      throw error;
    }
  }

  // Get cell activities
  async getCellActivities(warehouseId: number, cellId: number): Promise<CellActivity[]> {
    try {
      const response = await apiService.get<CellActivity[]>(`/warehouses/${warehouseId}/cells/${cellId}/activities`);
      return response;
    } catch (error) {
      console.error('Error fetching cell activities:', error);
      throw error;
    }
  }

  // Record maintenance
  async recordMaintenance(warehouseId: number, cellId: number, data: MaintenanceRequest): Promise<CellDetails> {
    try {
      const response = await apiService.post<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}/maintenance`, data);
      return response;
    } catch (error) {
      console.error('Error recording maintenance:', error);
      throw error;
    }
  }

  // Perform inventory check
  async performInventoryCheck(warehouseId: number, cellId: number, data: InventoryCheckRequest): Promise<CellDetails> {
    try {
      const response = await apiService.post<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}/inventory-check`, data);
      return response;
    } catch (error) {
      console.error('Error performing inventory check:', error);
      throw error;
    }
  }

  // Refresh cell data
  async refreshCell(warehouseId: number, cellId: number): Promise<CellDetails> {
    try {
      const response = await apiService.get<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}`);
      return response;
    } catch (error) {
      console.error('Error refreshing cell:', error);
      throw error;
    }
  }

  // Update warehouse size
  async updateWarehouseSize(warehouseId: number, width: number, height: number): Promise<any> {
    try {
      const response = await apiService.put(`/warehouses/${warehouseId}/size`, { Width: width, Height: height });
      return response;
    } catch (error) {
      console.error('Error updating warehouse size:', error);
      throw error;
    }
  }

  // Update cell environment information only
  async updateCellEnvironment(warehouseId: number, cellId: number, environmentData: EnvironmentInfo): Promise<CellDetails> {
    try {
      const updateData: UpdateCellRequest = {
        Temperature: environmentData.temperature,
        Humidity: environmentData.humidity,
        Ventilation: environmentData.ventilation,
        SensorStatus: environmentData.sensorStatus,
        ElectronicScale: environmentData.electronicScale,
        Dimensions: environmentData.dimensions
      };
      
      const response = await apiService.put<CellDetails>(`/warehouses/${warehouseId}/cells/${cellId}`, updateData);
      return response;
    } catch (error) {
      console.error('Error updating cell environment:', error);
      throw error;
    }
  }

  // Validate environment data
  validateEnvironmentData(data: EnvironmentInfo): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (data.temperature && data.temperature.length > 50) {
      errors.push('Nhiệt độ không được vượt quá 50 ký tự');
    }
    
    if (data.humidity && data.humidity.length > 50) {
      errors.push('Độ ẩm không được vượt quá 50 ký tự');
    }
    
    if (data.ventilation && data.ventilation.length > 50) {
      errors.push('Thông gió không được vượt quá 50 ký tự');
    }
    
    if (data.sensorStatus && data.sensorStatus.length > 50) {
      errors.push('Trạng thái cảm biến không được vượt quá 50 ký tự');
    }
    
    if (data.electronicScale && data.electronicScale.length > 50) {
      errors.push('Cân điện tử không được vượt quá 50 ký tự');
    }
    
    if (data.dimensions && data.dimensions.length > 100) {
      errors.push('Kích thước không được vượt quá 100 ký tự');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export const warehouseCellService = new WarehouseCellService();
