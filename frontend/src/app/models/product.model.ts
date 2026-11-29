import { AddOnGroupRequest } from "./addOn.model";

export type ProductType = "FOOD" | "BEVERAGE" | "Dessert";

export interface CategoryResponse {
    id: string;
    label: string;
    isActive: boolean;
    taskTarget?: string;
}

export interface CategoryRequest {
    label: string;
    isActive: boolean;
    taskTarget: string;
}

export interface ProductVariantResponse {
    id: string;
    size: string;
    price: number;
    onSale: number;
    onSalePercent: number;
    capital: number;
    isPromo: boolean;
}

export interface ProductVariantRequest {
    id?: string;
    size: string;
    price: number;
    onSale: number;
    onSalePercent: number;
    capital: number;
    isPromo: boolean;
}

export interface ProductResponse {
    id: string;
    name: string;
    productType: ProductType;
    categoryName: string;
    isAvailable: boolean;
    variants: ProductVariantResponse[];
    addOnGroups: AddOnGroupRequest[];
}

export interface ProductRequest {
    name: string;
    productType: ProductType;
    categoryId: string;
    isAvailable: boolean;
    variants: ProductVariantRequest[];
    addOnGroups: AddOnGroupRequest[];
}