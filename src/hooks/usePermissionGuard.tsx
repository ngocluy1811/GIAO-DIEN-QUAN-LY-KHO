import React from 'react';
import { usePermission } from '../context/PermissionContext';
import { useUser } from '../context/UserContext';
/**
 * A hook that returns functions to check permissions in components
 */
export const usePermissionGuard = () => {
  const {
    hasPermission,
    canUserAccessRoute
  } = usePermission();
  const {
    currentUser
  } = useUser();
  /**
   * Check if the current user can perform a specific action
   * @param permissionId The permission ID to check
   * @returns boolean indicating whether the user has the permission
   */
  const canPerform = (permissionId: string): boolean => {
    // Allow basic interactions for all authenticated users
    if (permissionId === 'basic_interaction' || permissionId === 'view_dashboard' || permissionId === 'use_form') {
      return true;
    }
    return hasPermission(permissionId);
  };
  /**
   * Check if the current user can access a specific route
   * @param route The route path to check
   * @returns boolean indicating whether the user can access the route
   */
  const canAccess = (route: string): boolean => {
    // All authenticated users can access basic routes
    if (currentUser && (route === '/dashboard' || route === '/')) {
      return true;
    }
    return canUserAccessRoute(route);
  };
  /**
   * Check if the current user can view a UI element
   * @param elementId The element ID to check
   * @returns boolean indicating whether the user can view the element
   */
  const canView = (elementId: string): boolean => {
    // Allow basic UI interactions for all authenticated users
    const basicElements = ['form_input', 'form_button', 'navigation', 'dashboard_card', 'table_view', 'form_submit', 'search_bar'];
    if (basicElements.includes(elementId)) {
      return true;
    }
    // Map elements to permissions
    const elementPermissionMap: Record<string, string> = {
      btn_import: 'import_products',
      btn_export: 'export_products',
      btn_delete: 'delete_products',
      btn_edit: 'edit_products'
      // Add more element-permission mappings as needed
    };
    const requiredPermission = elementPermissionMap[elementId];
    if (!requiredPermission) return true; // If no permission is required
    return hasPermission(requiredPermission);
  };
  return {
    canPerform,
    canAccess,
    canView
  };
};