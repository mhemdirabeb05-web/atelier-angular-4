
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Category,
  CategoryListResponse,
  CategoryResponse
} from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api/categories';

  // Get all categories
  getAll(): Observable<CategoryListResponse> {
    return this.http.get<CategoryListResponse>(this.baseUrl);
  }

  // Get one category by ID
  getById(id: number): Observable<CategoryResponse> {
    return this.http.get<CategoryResponse>(`${this.baseUrl}/${id}`);
  }

  // Create a new category
  create(data: Partial<Category>): Observable<CategoryResponse> {
    return this.http.post<CategoryResponse>(this.baseUrl, data);
  }

  // Update a category
  update(id: number, data: Partial<Category>): Observable<CategoryResponse> {
    return this.http.put<CategoryResponse>(`${this.baseUrl}/${id}`, data);
  }

  // Delete a category
  delete(id: number): Observable<{ success: boolean; message: string; data: null }> {
    return this.http.delete<{ success: boolean; message: string; data: null }>(
      `${this.baseUrl}/${id}`
    );
  }
}
