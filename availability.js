'use strict';

// Product availability control for the existing Jyair's Snacks POS.
// Load this file after the inline application script in index.html.
(() => {
  const STORAGE_KEY = 'jyairs-products';
  const form = document.getElementById('product-form');
  if (!form) return;

  const actions = form.querySelector('.actions');
  if (!actions) return;

  const label = document.createElement('label');
  label.className = 'label';
  label.innerHTML = '<span>Availability</span><span style="display:flex;align-items:center;gap:8px;font-weight:400"><input id="product-available" type="checkbox" checked> Available in registry</span>';
  actions.before(label);

  const checkbox = document.getElementById('product-available');
  const readProducts = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };

  const editedProduct = () => {
    const id = document.getElementById('edit-product')?.value;
    return id ? readProducts().find(product => product.id === id) : null;
  };

  // Keep the availability toggle in sync when an admin opens a product for editing.
  document.addEventListener('click', event => {
    if (!event.target.closest('.edit-p')) return;
    setTimeout(() => {
      const product = editedProduct();
      checkbox.checked = product ? product.available !== false && product.unavailable !== true : true;
    }, 0);
  });

  // The app's existing submit handler saves products synchronously. Apply availability
  // immediately afterward, then reload so its in-memory registry uses the saved value.
  form.addEventListener('submit', () => {
    const available = checkbox.checked;
    const editingId = document.getElementById('edit-product')?.value;
    setTimeout(() => {
      const products = readProducts();
      const product = editingId
        ? products.find(item => item.id === editingId)
        : products[0];
      if (!product) return;
      product.available = available;
      product.unavailable = !available;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
      location.reload();
    }, 0);
  });

  document.getElementById('product-cancel')?.addEventListener('click', () => {
    checkbox.checked = true;
  });
})();
