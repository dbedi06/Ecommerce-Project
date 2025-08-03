/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This document displays the products on the products page
 * Also allows the user to look at the product in detail once clicked
 * Has an out of stock view
 * Allows the user to add an item to the cart if it is not out of stock
 * Also allows the user to search for items by name
 * User can also filter the items based on category
 */

"use strict";
(function() {

  // Window listener to load init()
  window.addEventListener("load", init);

  /**
   * When the window loads, calls on the populateProducts and radioEvents functions
   * Then sets up event listeners for the search input filed and search button
   */
  function init() {
    populateProducts();
    radioEvents();
    id("search-term").addEventListener("input", enableSearch);
    id("search-btn").addEventListener("click", search);
    id("view-btn").addEventListener("click", switchViews);
  }

  /**
   * Populates the products article with an image each product from the database
   * Also adds a category to the images
   * When an image is clicked, calls the productView function
   */
  async function populateProducts() {
    id("products").innerHTML = "";
    try {
      let res = await fetch("/products");
      await statusCheck(res);
      res = await res.json();
      for (let product of res) {
        let img = document.createElement("img");
        img.src = "../img/product" + product["productid"] + ".jpg";
        img.alt = product["name"];
        img.classList.add(product["category"]);
        img.id = product["productid"];
        id("products").appendChild(img);
        img.addEventListener("click", () => {
          productView(product);
        });
      }
      id("products").classList.remove("hidden");
      id("error").classList.add("hidden");
    } catch (err) {
      id("products").classList.add("hidden");
      id("product-view").classList.add("hidden");
      id("error").classList.remove("hidden");
    }
  }

  /**
   * Hides the main view of the page and enables the product view
   * Populates the view with the product's info
   * Adds a back button with an event listener to backFunc
   * Calls the appendForm function to create a form for adding item to cart
   * @param {object} product The json object containing the item info
   */
  function productView(product) {
    let view = id("product-view");
    id("products").classList.add("hidden");
    qs("h2").classList.add("hidden");
    id("filters").classList.add("hidden");
    id("view-btn").classList.add("hidden");
    view.classList.remove("hidden");
    let back = document.createElement("button");
    back.classList.add("button");
    back.textContent = "Back";
    back.addEventListener("click", backFunc);
    view.appendChild(back);
    let img = document.createElement("img");
    img.src = "../img/product" + product["productid"] + ".jpg";
    img.alt = product["name"];
    view.appendChild(img);
    let name = document.createElement("h3");
    let description = document.createElement("h3");
    name.textContent = product["name"];
    description.textContent = product["description"];
    let category = document.createElement("h3");
    category.textContent = "Category: " + product["category"];
    let price = document.createElement("h3");
    price.textContent = "Price: $" + product["price"];
    view.appendChild(name);
    view.appendChild(description);
    view.appendChild(category);
    view.appendChild(price);
    appendForm(product);
  }

  /**
   * If the product's quantity is 0, display the out of stock view
   * Otherwise displays a form for the user to select the amount of items to add to cart
   * Form calls the addToCart function on submit
   * @param {object} product The json object containing the item info
   */
  function appendForm(product) {
    if (product["quantity"] === 0) {
      let h3 = document.createElement("h3");
      h3.textContent = "Out of Stock! Please come back later!";
      id("product-view").appendChild(h3);
    } else {
      let form = document.createElement("form");
      let input = document.createElement("input");
      input.type = "number";
      input.id = "quantity";
      input.name = "quantity";
      input.min = 1;
      input.max = product["quantity"];
      input.required = true;
      form.appendChild(input);
      let submitBtn = document.createElement("button");
      submitBtn.textContent = "Add to cart";
      submitBtn.id = "submit";
      submitBtn.classList.add("button");
      form.appendChild(submitBtn);
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        await addToCart(product, input.value);
      });
      id("product-view").appendChild(form);
    }
  }

  /**
   * Adds an item to the cart
   * Increments the quantity if multiple of the same items were added
   * Once the item is added to cart, the user is sent back to the products main view
   * @param {object} product The json object containing the item info
   * @param {number} quantity The quantity of the item in cart
   */
  function addToCart(product, quantity) {
    let incremented = false;
    let item = {
      productid: product["productid"],
      quantity: parseInt(quantity)
    };
    let cart = localStorage.getItem("cart");
    if (!cart) {
      cart = [];
      cart.push(item);
      window.localStorage.setItem("cart", JSON.stringify(cart));
    } else {
      cart = JSON.parse(cart);
      for (let thing of cart) {
        if (thing["productid"] === item["productid"]) {
          thing["quantity"] += item["quantity"];
          incremented = true;
          if (thing["quantity"] > product["quantity"]) {
            thing["quantity"] = product["quantity"];
          }
        }
      }
      if (!incremented) {
        cart.push(item);
      }
      localStorage.setItem("cart", JSON.stringify(cart));
    }
    backFunc();
  }

  /**
   * Displays the filters, products, and the heading
   * Hides the single product view and clears it's innerHTML
   */
  function backFunc() {
    id("products").classList.remove("hidden");
    id("filters").classList.remove("hidden");
    id("view-btn").classList.remove("hidden");
    qs("h2").classList.remove("hidden");
    id("product-view").classList.add("hidden");
    id("product-view").innerHTML = "";
  }

  /**
   * Enables or disables the search button depending on input
   * If the trimmed value of the search bar is blank, the search button is disabled
   * Otherwise, the search button is enabled
   * @param {object} event The event helps get the value of the search bar
   */
  function enableSearch(event) {
    const trimmedVal = event.target.value.trim();
    if (trimmedVal === "") {
      id("search-btn").disabled = true;
    } else {
      id("search-btn").disabled = false;
    }
  }

  /**
   * This function first backs out of the single item view
   * Searches for items by name and hides every non-matching item
   */
  async function search() {
    backFunc();
    let searchChars = id("search-term").value;
    try {
      let res = await fetch("/products?search=" + searchChars.trim());
      await statusCheck(res);
      res = await res.json();
      let imgs = document.querySelectorAll("article img");
      for (let img of imgs) {
        img.classList.add("hidden");
      }

      for (let result of res) {
        let imgID = result["productid"];
        id("" + imgID).classList.remove("hidden");
      }
    } catch (err) {
      id("products").classList.add("hidden");
      id("product-view").classList.add("hidden");
      id("error").classList.remove("hidden");
    }
  }

  /**
   * Adds event listeners to the radio buttons
   * When the change, they call the filter button
   */
  function radioEvents() {
    const radioButtons = document.querySelectorAll('input[name="filters"]');
    for (let button of radioButtons) {
      button.addEventListener("change", filter);
    }
  }

  /**
   * If the all button is selected, every item is displayed
   * Otherwise only items with the specfic category are displayed
   * @param {object} event The event helps get the value of the radio button
   */
  function filter(event) {
    let answer = event.target.value;
    let imgs = document.querySelectorAll("article img");
    if (answer === "all") {
      for (let img of imgs) {
        img.classList.remove("hidden");
      }
    } else {
      let category = document.querySelectorAll("." + answer);
      for (let img of imgs) {
        img.classList.add("hidden");
      }
      for (let img of category) {
        img.classList.remove("hidden");
      }
    }
  }

  /**
   * Switches the layout the products are displayed in
   * Toggles between the grid layout and the list layout
   */
  function switchViews() {
    let article = id("products");
    if (article.classList.contains("grid-layout")) {
      article.classList.remove("grid-layout");
      article.classList.add("list-layout");
    } else {
      article.classList.remove("list-layout");
      article.classList.add("grid-layout");
    }
  }

  /* ------------------------------ Helper Functions  ------------------------------ */

  /**
   * Helper function to return the response's result text if successful, otherwise
   * returns the rejected Promise result with an error status and corresponding text
   * @param {object} res - response to check for success/error
   * @return {object} - valid response if response was successful, otherwise rejected
   *                    Promise result
   */
  async function statusCheck(res) {
    if (!res.ok) {
      throw new Error(await res.text());
    }
    return res;
  }

  /**
   * Returns the element that has the ID attribute with the specified value.
   * @param {string} id - element ID
   * @return {object} DOM object associated with id.
   */
  function id(id) {
    return document.getElementById(id);
  }

  /**
   * Returns the element that has the matches the selector passed.
   * @param {string} selector - selector for element
   * @return {object} DOM object associated with selector.
   */
  function qs(selector) {
    return document.querySelector(selector);
  }

})();