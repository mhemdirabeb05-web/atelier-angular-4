
import { Component, signal, computed, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css'
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  categories = signal<Category[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  toast = signal<{ message: string; type: 'success' | 'error' } | null>(null);

  categoryName = signal('');
  editingId = signal<number | null>(null);

  // Bonus 3: recherche en temps réel
  searchTerm = signal('');

  filteredCategories = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();

    return this.categories().filter(category =>
      category.name.toLowerCase().includes(search)
    );
  });

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading.set(true);
    this.error.set(null);

    this.categoryService.getAll().subscribe({
      next: (res) => {
        this.categories.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les catégories.');
        this.loading.set(false);
      }
    });
  }

  saveCategory() {
    const name = this.categoryName().trim();

    if (name.length < 2 || name.length > 100) {
      this.showToast('Le nom doit contenir entre 2 et 100 caractères.', 'error');
      return;
    }

    const id = this.editingId();

    const request = id === null
      ? this.categoryService.create({ name })
      : this.categoryService.update(id, { name });

    request.subscribe({
      next: () => {
        this.showToast(
          id === null ? 'Catégorie ajoutée avec succès.' : 'Catégorie modifiée avec succès.',
          'success'
        );
        this.resetForm();
        this.loadCategories();
      },
      error: (err) => {
        const message = err.status === 409
          ? 'Cette catégorie existe déjà.'
          : 'Une erreur est survenue.';
        this.showToast(message, 'error');
      }
    });
  }

  editCategory(category: Category) {
    this.categoryName.set(category.name);
    this.editingId.set(category.id);
  }

  deleteCategory(category: Category) {
    this.confirmDialog.open({
      title: 'Supprimer la catégorie',
      message: `Voulez-vous vraiment supprimer "${category.name}" ?`,
      confirmLabel: 'Supprimer',
      onConfirm: () => {
        this.categoryService.delete(category.id).subscribe({
          next: () => {
            this.showToast('Catégorie supprimée avec succès.', 'success');
            this.loadCategories();
          },
          error: (err) => {
            const message = err.status === 409
              ? 'Impossible de supprimer cette catégorie car elle contient des produits.'
              : 'Erreur lors de la suppression.';
            this.showToast(message, 'error');
          }
        });
      }
    });
  }

  resetForm() {
    this.categoryName.set('');
    this.editingId.set(null);
  }

  showToast(message: string, type: 'success' | 'error') {
    this.toast.set({ message, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
