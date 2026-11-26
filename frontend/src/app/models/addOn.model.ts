export interface AddOnRequest {
    id?: string;
    name: string;
    price: number;
    capital: number;
    isAvailable: boolean;
}

export interface AddOnGroupRequest {
    id?: string;
    name: string;
    minSelection: number;
    maxSelection: number | null;
    addOns: AddOnRequest[];
}