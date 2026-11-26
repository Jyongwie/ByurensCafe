import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CategoryRequest, CategoryResponse, ProductRequest, ProductResponse } from "../../models/product.model";
import { AddOnGroupRequest } from "../../models/addOn.model";

@Injectable({providedIn: "root"})
export class MenuService {
    private http = inject(HttpClient);
    private apiUrl = "http://localhost:8080/api";

    getProducts(): Observable<ProductResponse[]> {
        return this.http.get<ProductResponse[]>(`${this.apiUrl}/products`)
    }

    getProductById(id: string): Observable<ProductResponse> {
        return this.http.get<ProductResponse>(`${this.apiUrl}/products/${id}`)
    } 

    createProduct(request: ProductRequest): Observable<ProductResponse> {
        return this.http.post<ProductResponse>(`${this.apiUrl}/products`, request)
    }

    updateProduct(id: string, request: ProductRequest): Observable<ProductResponse> {
        return this.http.put<ProductResponse>(`${this.apiUrl}/products/${id}`, request)
    }

    getCategories(): Observable<CategoryResponse[]> {
        return this.http.get<CategoryResponse[]>(`${this.apiUrl}/categories`)
    }

    createCategory(request: CategoryRequest): Observable<CategoryResponse> {
        return this.http.post<CategoryResponse>(`${this.apiUrl}/categories`, request)
    }

    getAddOnGroups(): Observable<AddOnGroupRequest[]> {
        return this.http.get<AddOnGroupRequest[]>(`${this.apiUrl}/addon-groups`)
    }

    createAddOnGroup(request: AddOnGroupRequest): Observable<AddOnGroupRequest> {
        return this.http.post<AddOnGroupRequest>(`${this.apiUrl}/addon-groups`, request)
    }

    updateAddOnGroup(id: string, request: AddOnGroupRequest): Observable<AddOnGroupRequest> {
        return this.http.put<AddOnGroupRequest>(`${this.apiUrl}/addon-groups/${id}`, request)
    }
}