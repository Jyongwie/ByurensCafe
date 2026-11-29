import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../../../core/services/menu.service';
import { CategoryResponse, ProductRequest, ProductResponse } from '../../../models/product.model';
import { AddOnGroupRequest } from '../../../models/addOn.model';

type MenuTab = "products" | "addons"

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {
  private menuService = inject(MenuService)

  activeTab: MenuTab = "products";

  products: ProductResponse[] = []
  filteredProducts: ProductResponse[] = []
  categories: CategoryResponse[] = []
  addOnGroups: AddOnGroupRequest[] = []
  activeCategoryFilter = "All"

  isProductModalOpen = false
  isEditingProduct = false
  isSubmitting = false
  currentProductId: string | null = null
  productForm: ProductRequest = this.getEmptyProductForm()
  selectedGroupIndices = new Set<number>()

  isAddOnModalOpen = false
  isEditingAddOn = false
  editingAddOnIndex: number | null = null
  addOnGroupForm: AddOnGroupRequest = this.getEmptyAddOnGroupForm()

  isCategoryModalOpen = false
  newCategoryLabel = ""
  newCategoryTarget = "BAR"

  ngOnInit(): void {
    this.loadCategories()
    this.loadProducts()
    this.loadAddOnGroups()
  }

  setTab(tab: MenuTab) {
    this.activeTab = tab
  }

  loadCategories() {
    this.menuService.getCategories().subscribe({
      next: (data) => (this.categories = data),
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  loadProducts() {
    this.menuService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.filterProducts();
      },
      error: (err) => console.error('Failed to load products', err)
    });
  }

  loadAddOnGroups() {
    this.menuService.getAddOnGroups().subscribe({
      next: (data) => (this.addOnGroups = data),
      error: () => {
      }
    });
  }

  setFilter(categoryLabel: string) {
    this.activeCategoryFilter = categoryLabel;
    this.filterProducts();
  }

  filterProducts() {
    if (this.activeCategoryFilter === 'All') {
      this.filteredProducts = [...this.products];
    } else {
      this.filteredProducts = this.products.filter(
        (p) => p.categoryName === this.activeCategoryFilter
      );
    }
  }

  openAddProductModal() {
    this.isEditingProduct = false;
    this.currentProductId = null;
    this.selectedGroupIndices.clear();
    this.productForm = this.getEmptyProductForm();
    if (this.categories.length > 0) {
      this.productForm.categoryId = this.categories[0].id;
    }
    this.isProductModalOpen = true;
  }

  openEditProductModal(product: ProductResponse) {
    this.isEditingProduct = true;
    this.currentProductId = product.id;
    this.selectedGroupIndices.clear();

    const matchedCategory = this.categories.find((c) => c.label === product.categoryName);

    this.productForm = {
      name: product.name,
      productType: product.productType,
      categoryId: matchedCategory ? matchedCategory.id : (this.categories[0]?.id || ''),
      isAvailable: product.isAvailable,
      variants: product.variants?.length
        ? product.variants.map((v) => ({ ...v }))
        : [{ size: 'REGULAR', price: 25000, onSale: 25000, onSalePercent: 0, capital: 10000, isPromo: false }],
      addOnGroups: product.addOnGroups ? product.addOnGroups.map((g) => ({ ...g })) : []
    };

    this.addOnGroups.forEach((group, idx) => {
      if (this.productForm.addOnGroups.some((pg) => pg.name === group.name)) {
        this.selectedGroupIndices.add(idx);
      }
    });

    this.isProductModalOpen = true;
  }

  closeProductModal() {
    this.isProductModalOpen = false;
  }

  addVariant() {
    this.productForm.variants.push({
      size: 'LARGE',
      price: 30000,
      onSale: 30000,
      onSalePercent: 0,
      capital: 12000,
      isPromo: false
    });
  }

  removeVariant(index: number) {
    if (this.productForm.variants.length > 1) {
      this.productForm.variants.splice(index, 1);
    }
  }

  toggleAddOnGroupSelection(index: number) {
    if (this.selectedGroupIndices.has(index)) {
      this.selectedGroupIndices.delete(index);
    } else {
      this.selectedGroupIndices.add(index);
    }
  }

  saveProduct() {
    if (!this.productForm.name || !this.productForm.categoryId) return;
    this.isSubmitting = true;

    // Ensure onSale defaults to price when not on promo to satisfy positive decimal validation
    const normalizedVariants = this.productForm.variants.map((v) => ({
      ...v,
      onSale: v.isPromo && v.onSale > 0 ? v.onSale : v.price
    }));

    const attachedGroups: AddOnGroupRequest[] = Array.from(this.selectedGroupIndices).map((idx) => {
      const g = this.addOnGroups[idx];
      return {
        name: g.name,
        minSelection: g.minSelection,
        maxSelection: g.maxSelection,
        addOns: g.addOns.map((a) => ({
          name: a.name,
          price: a.price,
          capital: a.capital,
          isAvailable: a.isAvailable
        }))
      };
    });

    const payload: ProductRequest = {
      ...this.productForm,
      variants: normalizedVariants,
      addOnGroups: attachedGroups
    };

    const request$ =
      this.isEditingProduct && this.currentProductId
        ? this.menuService.updateProduct(this.currentProductId, payload)
        : this.menuService.createProduct(payload);

    request$.subscribe({
      next: () => {
        this.loadProducts();
        this.closeProductModal();
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error('Failed to save product', err);
        this.isSubmitting = false;
      }
    });
  }

  getEmptyProductForm(): ProductRequest {
    return {
      name: "",
      productType: "BEVERAGE",
      categoryId: "",
      isAvailable: true,
      variants: [
        {
          size: "REGULAR",
          price: 25000,
          onSale: 25000,
          onSalePercent: 0,
          capital: 10000,
          isPromo: false
        }
      ],
      addOnGroups: []
    }
  }

  getEmptyAddOnGroupForm(): AddOnGroupRequest {
    return {
      name: "",
      minSelection: 0,
      maxSelection: 1,
      addOns: [
        {
          name: "",
          price: 5000,
          capital: 2000,
          isAvailable: true
        }
      ]
    }
  }

  openAddAddOnModal() {
    this.isEditingAddOn = false;
    this.editingAddOnIndex = null;
    this.addOnGroupForm = this.getEmptyAddOnGroupForm();
    this.isAddOnModalOpen = true;
  }

  openEditAddOnModal(group: AddOnGroupRequest, index: number) {
    this.isEditingAddOn = true;
    this.editingAddOnIndex = index;
    this.addOnGroupForm = {
      id: group.id,
      name: group.name,
      minSelection: group.minSelection,
      maxSelection: group.maxSelection,
      addOns: group.addOns.map((a) => ({ ...a }))
    };
    this.isAddOnModalOpen = true;
  }

  closeAddOnModal() {
    this.isAddOnModalOpen = false;
  }

  addAddOnRow() {
    this.addOnGroupForm.addOns.push({
      name: '',
      price: 5000,
      capital: 2000,
      isAvailable: true
    });
  }

  removeAddOnRow(index: number) {
    if (this.addOnGroupForm.addOns.length > 1) {
      this.addOnGroupForm.addOns.splice(index, 1);
    }
  }

  saveAddOnGroup() {
    if (!this.addOnGroupForm.name || this.addOnGroupForm.addOns.some((a) => !a.name)) return;
    this.isSubmitting = true;

    const payload: AddOnGroupRequest = {
      name: this.addOnGroupForm.name,
      minSelection: this.addOnGroupForm.minSelection,
      maxSelection: this.addOnGroupForm.maxSelection,
      addOns: this.addOnGroupForm.addOns.map((a) => ({
        name: a.name,
        price: a.price,
        capital: a.capital,
        isAvailable: a.isAvailable
      }))
    };

    const request$ =
      this.isEditingAddOn && this.addOnGroupForm.id
        ? this.menuService.updateAddOnGroup(this.addOnGroupForm.id, payload)
        : this.menuService.createAddOnGroup(payload);

    request$.subscribe({
      next: (saved) => {
        if (this.isEditingAddOn && this.editingAddOnIndex !== null) {
          this.addOnGroups[this.editingAddOnIndex] = saved;
        } else {
          this.addOnGroups.push(saved);
        }
        this.closeAddOnModal();
        this.isSubmitting = false;
      },
      error: () => {
        // Store locally so it can still be attached inside ProductRequest.addOnGroups
        if (this.isEditingAddOn && this.editingAddOnIndex !== null) {
          this.addOnGroups[this.editingAddOnIndex] = { ...payload };
        } else {
          this.addOnGroups.push({ ...payload });
        }
        this.closeAddOnModal();
        this.isSubmitting = false;
      }
    });
  }

  saveQuickCategory() {
    if (!this.newCategoryLabel.trim()) return;
    this.menuService
      .createCategory({
        label: this.newCategoryLabel.trim(),
        isActive: true,
        taskTarget: this.newCategoryTarget
      })
      .subscribe({
        next: () => {
          this.newCategoryLabel = '';
          this.isCategoryModalOpen = false;
          this.loadCategories();
        },
        error: (err) => console.error('Failed to create category', err)
      });
  }
}
