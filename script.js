// script.js — Form validation, two-step modal confirmation

(function() {
  'use strict';

  // Wait for DOM to be fully loaded
  document.addEventListener('DOMContentLoaded', function() {
    
    // Get DOM elements
    const form = document.getElementById('orderForm');
    const nameInput = document.getElementById('customerName');
    const foodSelect = document.getElementById('foodSelect');
    const quantityInput = document.getElementById('quantityInput');
    const orderNotes = document.getElementById('orderNotes');
    const radioTakeaway = document.getElementById('takeaway');
    const radioDelivery = document.getElementById('delivery');
    const resetBtn = document.getElementById('resetBtn');

    // Check if all required elements exist
    if (!form || !nameInput || !foodSelect || !quantityInput || !radioTakeaway || !radioDelivery) {
      console.error('Required form elements not found!');
      return;
    }

    // Bootstrap modal instances
    const confirmModalEl = document.getElementById('confirmModal');
    const successModalEl = document.getElementById('successModal');
    let confirmModalInstance = null;
    let successModalInstance = null;
    
    // Check if Bootstrap is loaded
    if (typeof bootstrap !== 'undefined') {
      if (confirmModalEl) {
        confirmModalInstance = new bootstrap.Modal(confirmModalEl);
      }
      if (successModalEl) {
        successModalInstance = new bootstrap.Modal(successModalEl);
      }
    } else {
      console.warn('Bootstrap not loaded');
    }

    // Store current order data
    let currentOrderData = {};

    // Helper: get selected order type
    function getSelectedOrderType() {
      if (radioTakeaway.checked) return radioTakeaway.value;
      if (radioDelivery.checked) return radioDelivery.value;
      return 'Takeaway';
    }

    // Helper: calculate price (matching gallery page)
    function calculatePrice(foodItem) {
      const prices = {
        'Burger': 13,
        'Pizza': 25,
        'Pasta': 18,
        'Salad': 12,
        'Sushi': 16,
        'Bowl': 14
      };
      return prices[foodItem] || 0;
    }

    // Form validation
    function validateForm() {
      let isValid = true;

      // Name validation
      const nameValue = nameInput.value.trim();
      if (nameValue === '') {
        nameInput.classList.add('is-invalid');
        nameInput.classList.remove('is-valid');
        isValid = false;
      } else {
        nameInput.classList.remove('is-invalid');
        nameInput.classList.add('is-valid');
      }

      // Food selection validation
      if (!foodSelect.value || foodSelect.value === '') {
        foodSelect.classList.add('is-invalid');
        foodSelect.classList.remove('is-valid');
        isValid = false;
      } else {
        foodSelect.classList.remove('is-invalid');
        foodSelect.classList.add('is-valid');
      }

      // Quantity validation (1-20)
      const qty = parseInt(quantityInput.value, 10);
      if (isNaN(qty) || qty < 1 || qty > 20) {
        quantityInput.classList.add('is-invalid');
        quantityInput.classList.remove('is-valid');
        isValid = false;
      } else {
        quantityInput.classList.remove('is-invalid');
        quantityInput.classList.add('is-valid');
      }

      return isValid;
    }

    // Collect order data
    function collectOrderData() {
      const selectedOption = foodSelect.options[foodSelect.selectedIndex];
      const foodValue = selectedOption ? selectedOption.value : '';
      const foodText = selectedOption ? selectedOption.text : '';
      const qty = parseInt(quantityInput.value, 10);
      const pricePerItem = calculatePrice(foodValue);
      const totalPrice = (pricePerItem * qty).toFixed(2);
      
      return {
        name: nameInput.value.trim(),
        foodItem: foodValue,
        foodDisplay: foodText,
        quantity: qty,
        pricePerItem: pricePerItem,
        totalPrice: totalPrice,
        orderType: getSelectedOrderType(),
        notes: orderNotes ? orderNotes.value.trim() : ''
      };
    }

    // Show confirmation modal with order details
    function showConfirmModal(orderData) {
      const modalBody = document.getElementById('confirmModalBody');
      if (!modalBody) return;
      
      const notesSection = orderData.notes ? `
        <div class="order-detail-item">
          <strong>📝 Special instructions:</strong><br>
          <span class="text-white-50">${orderData.notes}</span>
        </div>
      ` : '';
      
      const summaryHtml = `
        <div class="order-detail-item">
          <strong>👤 Customer:</strong> ${orderData.name}
        </div>
        <div class="order-detail-item">
          <strong>🍔 Item:</strong> ${orderData.foodDisplay}
        </div>
        <div class="order-detail-item">
          <strong>💰 Price per item:</strong> RM ${orderData.pricePerItem}
        </div>
        <div class="order-detail-item">
          <strong>🔢 Quantity:</strong> ${orderData.quantity}
        </div>
        <div class="order-detail-item">
          <strong>📦 Order type:</strong> ${orderData.orderType}
        </div>
        ${notesSection}
        <div class="order-detail-item mt-3">
          <span class="order-total">💵 Total: RM ${orderData.totalPrice}</span>
        </div>
        <hr class="border-secondary mt-3">
        <p class="mb-0 text-center text-white-50">Is this information correct?</p>
      `;
      
      modalBody.innerHTML = summaryHtml;
      
      if (confirmModalInstance) {
        confirmModalInstance.show();
      }
    }

    // Show success modal
    function showSuccessModal(orderData) {
      const modalBody = document.getElementById('successModalBody');
      if (!modalBody) return;
      
      const successHtml = `
        <div class="checkmark-icon">✅</div>
        <h4 class="mb-3">Thank you, ${orderData.name}!</h4>
        <p class="mb-2">Your order has been successfully placed.</p>
        <p class="mb-2">
          <strong>${orderData.quantity}x ${orderData.foodDisplay}</strong>
        </p>
        <p class="mb-2">
          <strong>Total: RM ${orderData.totalPrice}</strong>
        </p>
        <p class="mb-0 text-white-50 small">
          ${orderData.orderType === 'Delivery' ? '🚚 Delivery in 30-45 minutes' : '🥡 Ready for pickup in 15-20 minutes'}
        </p>
        <p class="mt-3 text-white-50 small">
          Order ID: #QB${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}
        </p>
      `;
      
      modalBody.innerHTML = successHtml;
      
      if (successModalInstance) {
        successModalInstance.show();
      }
    }

    // Handle order confirmation (Yes button)
    function handleConfirmOrder() {
      if (confirmModalInstance) {
        confirmModalInstance.hide();
      }
      
      // Show success modal after a short delay
      setTimeout(() => {
        showSuccessModal(currentOrderData);
      }, 300);
    }

    // Reset validation styles
    function resetValidationStyles() {
      [nameInput, foodSelect, quantityInput].forEach(field => {
        if (field) {
          field.classList.remove('is-valid', 'is-invalid');
        }
      });
    }

    // Form submit handler
    if (form) {
      form.addEventListener('submit', function(event) {
        event.preventDefault();
        event.stopPropagation();
        
        const isValid = validateForm();
        
        if (isValid) {
          // Collect order data
          currentOrderData = collectOrderData();
          
          // Show confirmation modal
          showConfirmModal(currentOrderData);
        } else {
          alert('⚠️ Please fill in all fields correctly.\n\n• Name cannot be empty\n• Select a food item\n• Quantity must be between 1 and 20');
        }
      });
    }

    // Confirm button handler
    const confirmOrderBtn = document.getElementById('confirmOrderBtn');
    if (confirmOrderBtn) {
      confirmOrderBtn.addEventListener('click', handleConfirmOrder);
    }

    // Reset button handler
    if (resetBtn) {
      resetBtn.addEventListener('click', function(e) {
        setTimeout(() => {
          if (form) {
            form.reset();
            if (quantityInput) {
              quantityInput.value = 1;
            }
            if (radioTakeaway && !radioTakeaway.checked && !radioDelivery.checked) {
              radioTakeaway.checked = true;
            }
            if (orderNotes) {
              orderNotes.value = '';
            }
            resetValidationStyles();
          }
        }, 10);
      });
    }

    // Close success modal and optionally reset form
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    if (closeSuccessBtn) {
      closeSuccessBtn.addEventListener('click', function() {
        setTimeout(() => {
          const placeAnother = confirm('Would you like to place another order?');
          if (placeAnother) {
            form.reset();
            quantityInput.value = 1;
            radioTakeaway.checked = true;
            if (orderNotes) orderNotes.value = '';
            resetValidationStyles();
            nameInput.focus();
          }
        }, 300);
      });
    }

    // Live validation feedback
    if (nameInput) {
      nameInput.addEventListener('input', function() {
        if (this.value.trim() !== '') {
          this.classList.remove('is-invalid');
          this.classList.add('is-valid');
        } else {
          this.classList.remove('is-valid');
        }
      });
    }

    if (foodSelect) {
      foodSelect.addEventListener('change', function() {
        if (this.value && this.value !== '') {
          this.classList.remove('is-invalid');
          this.classList.add('is-valid');
        } else {
          this.classList.remove('is-valid');
        }
      });
    }

    if (quantityInput) {
      quantityInput.addEventListener('input', function() {
        const qty = parseInt(this.value, 10);
        if (!isNaN(qty) && qty >= 1 && qty <= 20) {
          this.classList.remove('is-invalid');
          this.classList.add('is-valid');
        } else {
          this.classList.remove('is-valid');
        }
      });
    }

    // Keyboard shortcut: Enter in form triggers validation
    if (form) {
      form.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.target.matches('textarea')) {
          e.preventDefault();
          form.dispatchEvent(new Event('submit'));
        }
      });
    }

    console.log('QuickBite Order Page - Ready with purple theme matching gallery');
  });

})();


// <-- GALLERY JS -->

// 🔷 VARIABLES & ARRAY
let courses = ["DIT", "DEE", "DAD", "DBS"];

// 🔷 LOOP
let courseSelect = document.getElementById("course");
for (let i = 0; i < courses.length; i++) {
    let option = document.createElement("option");
    option.text = courses[i];
    option.value = courses[i];
    courseSelect.add(option);
}

// 🔷 FUNCTION 1
function validateForm() {
    let name = document.getElementById("name").value;
    if (name === "") {
        return false;
    }
    return true;
}

// 🔷 FUNCTION 2
function showModal() {
    let modal = new bootstrap.Modal(document.getElementById("confirmModal"));
    modal.show();
}

// 🔷 EVENT HANDLING
document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    // CONDITION
    if (validateForm()) {
        showModal();
    } else {
        alert("Please complete form");
    }
});

// CONFIRM BUTTON EVENT
document.getElementById("confirmBtn").addEventListener("click", function() {
    alert("Form Submitted Successfully!");
    location.reload();
});

// TOOLTIP & POPOVER INIT
var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
tooltipTriggerList.map(function (tooltipTriggerEl) {
  return new bootstrap.Tooltip(tooltipTriggerEl)
})

var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'))
popoverTriggerList.map(function (popoverTriggerEl) {
  return new bootstrap.Popover(popoverTriggerEl)
})


// LOGIN OR INDEX.HTML js
function validateLogin() {
    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;

    // Check empty
    if (username === "" || password === "") {
        alert("Login failed! Username and password cannot be empty.");
        return false;
    }

    // If success
    alert("Login successful!");
    window.location.href = "home.html"; // go to home page
    return false;
}