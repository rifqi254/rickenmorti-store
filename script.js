/* RickenMorti Store — shared storefront behaviour.
   Cart lives in localStorage under the original "cart" key, so carts
   saved by the previous version of the site keep working. */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var FREE_SHIPPING_THRESHOLD = 75;
  var SHIPPING_FEE = 6.99;

  /* ---------- Cart storage ---------- */

  function readCart() {
    try {
      var cart = JSON.parse(localStorage.getItem("cart"));
      return Array.isArray(cart) ? cart : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartBadge(cart);
  }

  function cartCount(cart) {
    return cart.reduce(function (sum, item) { return sum + (item.quantity || 1); }, 0);
  }

  function updateCartBadge(cart) {
    var count = cartCount(cart || readCart());
    document.querySelectorAll(".cart-count").forEach(function (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? "" : "none";
    });
  }

  function money(value) {
    return "$" + value.toFixed(2);
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /* ---------- Toast ---------- */

  var toastTimer = null;
  function showToast(html) {
    var toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.innerHTML = html;
    requestAnimationFrame(function () { toast.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 3400);
  }

  /* ---------- Add to cart + wishlist ---------- */

  function addToCart(product) {
    var cart = readCart();
    var existing = cart.find(function (item) { return String(item.id) === String(product.id); });
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
      if (!existing.image && product.image) existing.image = product.image;
      if (!existing.category && product.category) existing.category = product.category;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image || "",
        category: product.category || "",
        quantity: 1
      });
    }
    saveCart(cart);
  }

  document.querySelectorAll("[data-add-to-cart]").forEach(function (button) {
    button.addEventListener("click", function () {
      addToCart({
        id: button.dataset.id,
        name: button.dataset.name,
        price: parseFloat(button.dataset.price),
        image: button.dataset.image,
        category: button.dataset.category
      });
      var original = button.innerHTML;
      button.classList.add("added");
      button.innerHTML = '<i class="fas fa-check"></i> Added to cart';
      setTimeout(function () {
        button.classList.remove("added");
        button.innerHTML = original;
      }, 1600);
      showToast(
        '<i class="fas fa-check-circle"></i> ' + escapeHtml(button.dataset.name) +
        ' added &middot; <a href="cart.html">View cart</a>'
      );
    });
  });

  document.querySelectorAll(".wishlist-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var active = button.classList.toggle("active");
      button.innerHTML = '<i class="' + (active ? "fas" : "far") + ' fa-heart"></i>';
      button.setAttribute("aria-pressed", active);
      showToast(active
        ? '<i class="fas fa-heart"></i> Saved to your wishlist'
        : '<i class="far fa-heart"></i> Removed from your wishlist');
    });
  });

  /* ---------- Mobile navigation ---------- */

  var navToggle = document.querySelector(".nav-toggle");
  var mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open);
      navToggle.innerHTML = '<i class="fas fa-' + (open ? "times" : "bars") + '"></i>';
    });
  }

  /* ---------- Scroll reveal ---------- */

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Shop: filter, search, sort ---------- */

  var shopGrid = document.getElementById("shop-grid");
  if (shopGrid) {
    var cards = Array.prototype.slice.call(shopGrid.querySelectorAll(".product-card"));
    var chips = document.querySelectorAll(".filter-chips .chip");
    var searchInput = document.getElementById("shop-search");
    var sortSelect = document.getElementById("shop-sort");
    var resultsCount = document.getElementById("results-count");
    var emptyState = document.getElementById("shop-empty");
    var activeCategory = "all";

    function applyShopView() {
      var query = (searchInput.value || "").trim().toLowerCase();
      var visible = cards.filter(function (card) {
        var matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
        var matchesSearch = !query || card.dataset.name.toLowerCase().indexOf(query) !== -1;
        return matchesCategory && matchesSearch;
      });

      var sort = sortSelect.value;
      visible.sort(function (a, b) {
        if (sort === "price-asc") return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
        if (sort === "price-desc") return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
        if (sort === "name") return a.dataset.name.localeCompare(b.dataset.name);
        return parseInt(a.dataset.order, 10) - parseInt(b.dataset.order, 10);
      });

      cards.forEach(function (card) { card.style.display = "none"; });
      visible.forEach(function (card) {
        card.style.display = "";
        card.classList.add("visible");
        shopGrid.appendChild(card);
      });

      resultsCount.textContent = "Showing " + visible.length + " of " + cards.length + " products";
      emptyState.style.display = visible.length === 0 ? "" : "none";
      shopGrid.style.display = visible.length === 0 ? "none" : "";
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        activeCategory = chip.dataset.filter;
        applyShopView();
      });
    });
    searchInput.addEventListener("input", applyShopView);
    sortSelect.addEventListener("change", applyShopView);
    applyShopView();
  }

  /* ---------- Cart page ---------- */

  var cartItemsEl = document.getElementById("cart-items");
  if (cartItemsEl) {
    var cartLayout = document.getElementById("cart-layout");
    var cartEmpty = document.getElementById("cart-empty");
    var checkoutPanel = document.getElementById("checkout-panel");
    var orderSuccess = document.getElementById("order-success");

    function renderCart() {
      var cart = readCart();
      updateCartBadge(cart);

      if (cart.length === 0) {
        cartLayout.style.display = "none";
        cartEmpty.style.display = "";
        checkoutPanel.classList.remove("open");
        return;
      }
      cartLayout.style.display = "";
      cartEmpty.style.display = "none";

      cartItemsEl.innerHTML = cart.map(function (item) {
        var qty = item.quantity || 1;
        var media = item.image
          ? '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '">'
          : '<img src="assets/model.svg" alt="">';
        return (
          '<article class="cart-item">' + media +
            '<div class="cart-item-info">' +
              (item.category ? '<span class="product-category">' + escapeHtml(item.category) + "</span>" : "") +
              "<h3>" + escapeHtml(item.name) + "</h3>" +
              '<span class="unit-price">' + money(item.price) + " each</span><br>" +
              '<div class="qty-control" aria-label="Quantity for ' + escapeHtml(item.name) + '">' +
                '<button type="button" data-qty="-1" data-id="' + escapeHtml(item.id) + '" aria-label="Decrease quantity">&minus;</button>' +
                "<span>" + qty + "</span>" +
                '<button type="button" data-qty="1" data-id="' + escapeHtml(item.id) + '" aria-label="Increase quantity">+</button>' +
              "</div>" +
            "</div>" +
            '<div class="cart-item-side">' +
              '<div class="line-total">' + money(item.price * qty) + "</div>" +
              '<button type="button" class="remove-btn" data-remove="' + escapeHtml(item.id) + '">' +
                '<i class="far fa-trash-alt"></i> Remove</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");

      var subtotal = cart.reduce(function (sum, item) {
        return sum + item.price * (item.quantity || 1);
      }, 0);
      var shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

      document.getElementById("summary-subtotal").textContent = money(subtotal);
      document.getElementById("summary-shipping").innerHTML =
        shipping === 0 ? '<span class="free">Free</span>' : money(shipping);
      document.getElementById("summary-total").textContent = money(subtotal + shipping);

      var progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
      document.getElementById("shipping-progress").style.width = progress + "%";
      document.getElementById("shipping-message").textContent = shipping === 0
        ? "You unlocked free shipping."
        : "Add " + money(FREE_SHIPPING_THRESHOLD - subtotal) + " more for free shipping.";

      cartItemsEl.querySelectorAll("[data-qty]").forEach(function (button) {
        button.addEventListener("click", function () {
          var cartNow = readCart();
          var item = cartNow.find(function (i) { return String(i.id) === button.dataset.id; });
          if (!item) return;
          item.quantity = (item.quantity || 1) + parseInt(button.dataset.qty, 10);
          if (item.quantity < 1) {
            cartNow = cartNow.filter(function (i) { return String(i.id) !== button.dataset.id; });
          }
          saveCart(cartNow);
          renderCart();
        });
      });

      cartItemsEl.querySelectorAll("[data-remove]").forEach(function (button) {
        button.addEventListener("click", function () {
          var cartNow = readCart().filter(function (i) {
            return String(i.id) !== button.dataset.remove;
          });
          saveCart(cartNow);
          renderCart();
          showToast('<i class="far fa-trash-alt"></i> Item removed from cart');
        });
      });
    }

    document.getElementById("checkout-button").addEventListener("click", function () {
      checkoutPanel.classList.add("open");
      checkoutPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      var firstField = checkoutPanel.querySelector("input");
      if (firstField) firstField.focus({ preventScroll: true });
    });

    document.getElementById("form-checkout").addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("checkout-name").value.trim();
      var total = document.getElementById("summary-total").textContent;
      localStorage.removeItem("cart");
      updateCartBadge([]);
      cartLayout.style.display = "none";
      cartEmpty.style.display = "none";
      checkoutPanel.classList.remove("open");
      orderSuccess.style.display = "";
      document.getElementById("order-success-message").textContent =
        "Thanks, " + name + ". Your order of " + total +
        " has been received — a confirmation is on its way to your inbox.";
      orderSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    renderCart();
  }

  /* ---------- Contact + newsletter forms ---------- */

  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("contact-name").value.trim();
      contactForm.innerHTML =
        '<div class="form-success"><i class="fas fa-check-circle"></i> ' +
        "Thanks, " + escapeHtml(name) +
        " — your message has been sent. We usually reply within one business day.</div>";
      showToast('<i class="fas fa-paper-plane"></i> Message sent');
    });
  }

  document.querySelectorAll(".newsletter-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      form.outerHTML =
        '<div class="form-success"><i class="fas fa-check-circle"></i> ' +
        "You are on the list. Trail notes and member-only drops, once a month.</div>";
    });
  });

  /* ---------- Footer year ---------- */

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  updateCartBadge();
})();
