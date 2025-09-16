import React, { useState, Children, cloneElement, isValidElement } from 'react';
export interface TabsProps {
  defaultValue: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}
export const Tabs: React.FC<TabsProps> = ({
  defaultValue,
  onValueChange,
  children,
  className
}) => {
  const [value, setValue] = useState(defaultValue);
  const handleValueChange = (newValue: string) => {
    setValue(newValue);
    if (onValueChange) {
      onValueChange(newValue);
    }
  };
  return <div className={className}>
      {Children.map(children, child => {
      if (isValidElement(child)) {
        if (child.type === TabsList) {
          return cloneElement(child as React.ReactElement<any>, {
            value,
            onValueChange: handleValueChange
          });
        } else if (child.type === TabsContent) {
          return cloneElement(child as React.ReactElement<any>, {
            isActive: (child.props as any).value === value
          });
        }
      }
      return child;
    })}
    </div>;
};
interface TabsListProps {
  children: React.ReactNode;
  className?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
export const TabsList: React.FC<TabsListProps> = ({
  children,
  className,
  value,
  onValueChange
}) => {
  return <div className={`flex ${className}`}>
      {Children.map(children, child => {
      if (isValidElement(child) && child.type === TabsTrigger) {
        return cloneElement(child as React.ReactElement<any>, {
          isActive: (child.props as any).value === value,
          onClick: () => onValueChange && onValueChange((child.props as any).value)
        });
      }
      return child;
    })}
    </div>;
};
interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  isActive?: boolean;
  onClick?: () => void;
}
export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  value,
  children,
  className,
  isActive,
  onClick
}) => {
  return <button className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'} ${className}`} onClick={onClick}>
      {children}
    </button>;
};
interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  isActive?: boolean;
}
export const TabsContent: React.FC<TabsContentProps> = ({
  value,
  children,
  className,
  isActive
}) => {
  if (!isActive) return null;
  return <div className={className}>{children}</div>;
};