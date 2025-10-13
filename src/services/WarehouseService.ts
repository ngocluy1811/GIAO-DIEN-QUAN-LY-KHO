import { apiService } from './ApiService';

export interface Warehouse {
  id: number;
  name: string;
  description?: string;
  address?: string;
  size?: number;
  width?: number;
  height?: number;
  totalPositions?: number;
  companyId?: number;
  companyName?: string;
  status?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateWarehouseRequest {
  name: string;
  description: string;
  width: number;
  height: number;
}

export interface UpdateWarehouseRequest {
  name: string;
  description: string;
  width: number;
  height: number;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface StatusOption extends FilterOption {
  color: string;
  minCapacity?: number;
  maxCapacity?: number;
}

export interface FilterOptions {
  products: FilterOption[];
  statuses: StatusOption[];
  capacityRanges: Array<{
    value: string;
    label: string;
    min: number;
    max: number;
  }>;
}

export interface WarehousePosition {
  id: number;
  warehouseId: number;
  row: number;
  column: number;
  productName?: string;
  batchNumber?: string;
  productionDate?: string;
  expiryDate?: string;
  supplier?: string;
  maxCapacity: number;
  currentAmount: number;
  status: 'Empty' | 'Occupied' | 'Full' | 'Reserved';
  clusterName?: string;
  lastMoved?: string;
  assignedStaff?: string;
}

export interface CreatePositionRequest {
  warehouseId: number;
  row: number;
  column: number;
  maxCapacity: number;
  clusterName?: string;
}

export interface UpdatePositionRequest {
  maxCapacity?: number;
  productName?: string;
  batchNumber?: string;
  currentAmount?: number;
  clusterName?: string;
}

export interface WarehouseCluster {
  id: number;
  warehouseId: number;
  name: string;
  description: string;
  positionCount: number;
  createdAt: string;
}

export interface CreateClusterRequest {
  warehouseId: number;
  name: string;
  description: string;
}

export interface WarehouseStats {
  totalPositions: number;
  positionsWithGoods: number;
  fullPositions: number;
  averageCapacity: number;
  warnings: number;
  emptyPositions: number;
}

export interface WarehouseActivity {
  type: string;
  description: string;
  timestamp: string;
  user: string;
  productName?: string;
  batchNumber?: string;
  quantity?: number;
  unit?: string;
  status: string;
  notes?: string;
}

export interface ImportGoodsRequest {
  amount: number;
  productId?: number;
  productName: string;
  batchNumber?: string;
  productionDate?: string;
  expiryDate?: string;
  supplier?: string;
  unitPrice?: number;
  productBatchId?: number;
  userName?: string;
  notes?: string;
}

export interface ExportGoodsRequest {
  amount: number;
  reason?: string;
  userName?: string;
  notes?: string;
}

export interface AssignStaffRequest {
  staffName: string;
  userName?: string;
  notes?: string;
}

export interface ClearProductRequest {
  userName?: string;
  notes?: string;
}

export interface CreateWarehouseRequest {
  name: string;
  description: string;
  address: string;
  width: number;
  height: number;
}

class WarehouseService {
  // Warehouse CRUD
  async getWarehouses(): Promise<Warehouse[]> {
    return apiService.get<Warehouse[]>('/warehouses');
  }

  async getWarehouse(id: number): Promise<Warehouse> {
    return apiService.get<Warehouse>(`/warehouses/${id}`);
  }

  async updateWarehouse(id: number, data: UpdateWarehouseRequest): Promise<void> {
    return apiService.put<void>(`/warehouses/${id}`, data);
  }

  // Update warehouse grid size
  async updateWarehouseSize(id: number, width: number, height: number): Promise<any> {
    return apiService.put<any>(`/warehouses/${id}/size`, { width, height });
  }

  // Warehouse Positions
  async getWarehousePositions(warehouseId: number): Promise<WarehousePosition[]> {
    return apiService.get<WarehousePosition[]>(`/warehouses/${warehouseId}/positions`);
  }

  async createPosition(data: CreatePositionRequest): Promise<WarehousePosition> {
    return apiService.post<WarehousePosition>(`/warehouses/${data.warehouseId}/positions`, data);
  }

  async updatePosition(positionId: number, data: UpdatePositionRequest): Promise<void> {
    return apiService.put<void>(`/warehouses/positions/${positionId}`, data);
  }

  async deletePosition(positionId: number): Promise<void> {
    return apiService.delete<void>(`/warehouses/positions/${positionId}`);
  }

  // Warehouse Clusters
  async getWarehouseClusters(warehouseId: number): Promise<WarehouseCluster[]> {
    return apiService.get<WarehouseCluster[]>(`/warehouses/${warehouseId}/clusters`);
  }

  async createCluster(data: CreateClusterRequest): Promise<WarehouseCluster> {
    return apiService.post<WarehouseCluster>(`/warehouses/${data.warehouseId}/clusters`, data);
  }

  // Warehouse Statistics
  async getWarehouseStats(warehouseId: number): Promise<WarehouseStats> {
    return apiService.get<WarehouseStats>(`/warehouses/${warehouseId}/stats`);
  }


  // Create warehouse
  async createWarehouse(data: CreateWarehouseRequest): Promise<Warehouse> {
    return apiService.post<Warehouse>('/warehouses', data);
  }

  // Delete warehouse
  async deleteWarehouse(warehouseId: number): Promise<any> {
    return apiService.delete<any>(`/warehouses/${warehouseId}`);
  }

  // Warehouse Activities
  async getCellActivities(warehouseId: number, cellId: number): Promise<WarehouseActivity[]> {
    return apiService.get<WarehouseActivity[]>(`/warehouses/${warehouseId}/cells/${cellId}/activities`);
  }

  // Import/Export Goods
  async importGoods(warehouseId: number, cellId: number, data: ImportGoodsRequest): Promise<any> {
    return apiService.post<any>(`/warehouses/${warehouseId}/cells/${cellId}/import`, data);
  }

  async exportGoods(warehouseId: number, cellId: number, data: ExportGoodsRequest): Promise<any> {
    return apiService.post<any>(`/warehouses/${warehouseId}/cells/${cellId}/export`, data);
  }

  // Staff Assignment
  async assignStaff(warehouseId: number, cellId: number, data: AssignStaffRequest): Promise<any> {
    return apiService.post<any>(`/warehouses/${warehouseId}/cells/${cellId}/assign-staff`, data);
  }

  // Clear Product
  async clearProduct(warehouseId: number, cellId: number, data: ClearProductRequest): Promise<any> {
    return apiService.post<any>(`/warehouses/${warehouseId}/cells/${cellId}/clear-product`, data);
  }

  // Product List
  async getProductNames(): Promise<string[]> {
    return apiService.get<string[]>('/productlist/names');
  }

  // Get filter options for warehouse
  async getFilterOptions(warehouseId: number): Promise<FilterOptions> {
    return apiService.get<FilterOptions>(`/warehouses/${warehouseId}/filter-options`);
  }

  // Helper methods
  getPositionColor(status: string): string {
    switch (status) {
      case 'Empty': return '#10B981'; // Green
      case 'Occupied': return '#84CC16'; // Light Green
      case 'Reserved': return '#F59E0B'; // Yellow
      case 'Full': return '#EF4444'; // Red
      default: return '#6B7280'; // Gray
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'Empty': return 'Trống';
      case 'Occupied': return 'Có hàng';
      case 'Reserved': return 'Đã đặt chỗ';
      case 'Full': return 'Đầy';
      default: return 'Không xác định';
    }
  }

  calculateCapacityPercentage(current: number, max: number): number {
    if (max === 0) return 0;
    return Math.round((current / max) * 100);
  }
}

export const warehouseService = new WarehouseService();
