/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This document creates the functionality of the cart
 * It checks if the cart is empty, and then displays an appropriate message
 * If the cart is not empty, displays the cart
 * It shows each item in the cart and allows the client to buy or remove it
 * The items can only be bought if the user is logged in, otherwise asks to login
 * After a successful transaction, it gives the client a randomly generated confirmation code
 */

"use strict";
(function() {
  let TOTAL = 0; // Used for storing the order total, used by multiple functions
  window.addEventListener("load", init);

  /**
   * Calls the checkCart function once the window loads
   */
  function init() {
    checkCart();
  }

  /**
   * Checks the cart and responds according to the current status of the cart
   * If cart does not exist, displays a message
   * If the cart exists but is empty, removes cart from localstorage and displays a message
   * If cart exists, calls the displayCart function
   */
  function checkCart() { // Check for errors with if else
    let cart = localStorage.getItem("cart");
    if (!cart) {
      id("cart-display").innerHTML = "";
      let h3 = document.createElement("h3");
      h3.id = "message";
      h3.textContent = "Cart is empty or doesn't exist";
      id("cart-display").appendChild(h3);
    } else if (cart === "[]") {
      localStorage.removeItem("cart");
      let h3 = document.createElement("h3");
      h3.id = "message";
      h3.textContent = "Cart is empty or doesn't exist";
      id("cart-display").appendChild(h3);
    } else {
      displayCart(cart);
    }
  }

  /**
   * Displays the cart's contents
   * Calls on the get item API to display each item's info
   * Calls on enableCheckout if user is logged in
   * If user is not logged in, displays appropriate message
   * @param {string} cart Stringified version of the cart
   */
  async function displayCart(cart) {
    let cartObj = JSON.parse(cart);
    let user = localStorage.getItem("user");
    try {
      for (let product of cartObj) {
        let res = await fetch("/item/" + product["productid"]);
        await statusCheck(res);
        res = await res.json();
        let item = res[0];
        showItem(product, item);
      }
      if (user) {
        enableCheckout();
      } else {
        let message = document.createElement("h3");
        message.textContent = "You must be logged in to checkout";
        id("cart-display").appendChild(message);
      }
    } catch (err) {
      id("error").classList.remove("hidden");
      id("cart-display").classList.add("hidden");
    }
  }

  /**
   * Creates a div with an item's information
   * Updates the total
   * Creates the remove item button, also adds event listener to it
   * Appends the div to the cart-display section
   * @param {object} product the cart's product information
   * @param {object} item the product from the get Item API
   */
  function showItem(product, item) {
    let div = document.createElement("div");
    div.id = item["productid"];
    let img = document.createElement("img");
    img.src = "../img/product" + item["productid"] + ".jpg";
    img.alt = item["name"];
    div.appendChild(img);
    let name = document.createElement("h3");
    name.textContent = item["name"];
    div.appendChild(name);
    let quantity = document.createElement("h3");
    quantity.textContent = "Quantity: " + product["quantity"];
    div.appendChild(quantity);
    let price = document.createElement("h3");
    let priceVal = (product["quantity"] * item["price"]).toFixed(2);
    TOTAL += Number(priceVal);
    price.textContent = "$" + priceVal;
    let removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove Item";
    removeBtn.addEventListener("click", () => {
      remove(div);
      TOTAL -= Number(priceVal);
      if (id("total")) {
        id("total").textContent = "Total: $" + Number(TOTAL.toFixed(2));
      }
    });
    div.appendChild(price);
    div.appendChild(removeBtn);
    id("cart-display").appendChild(div);
  }

  /**
   * Removes the div from the cart display and cart object
   * If all items from cart are removed, displays the empty cart message
   * @param {object} div Div element to remove
   */
  function remove(div) {
    id("cart-display").removeChild(div);
    let cart = localStorage.getItem("cart");
    cart = JSON.parse(cart);
    let newCart = [];
    let removeID = parseInt(div.id);
    for (let item of cart) {
      if (item["productid"] !== removeID) {
        newCart.push(item);
      }
    }
    if (newCart.length === 0) {
      let h3 = document.createElement("h3");
      h3.id = "message";
      h3.textContent = "Cart is empty or doesn't exist";
      id("cart-display").appendChild(h3);
    }
    window.localStorage.setItem("cart", JSON.stringify(newCart));
  }

  /**
   * Displays the total
   * Also creates a checkout button, which calls on the transactionOptions function
   */
  function enableCheckout() {
    let totalH = document.createElement("h3");
    totalH.id = "total";
    totalH.textContent = "Total: $" + Number(TOTAL.toFixed(2));
    id("cart-display").appendChild(totalH);
    let checkoutBtn = document.createElement("button");
    checkoutBtn.id = "checkout-btn";
    checkoutBtn.textContent = "Checkout";
    checkoutBtn.addEventListener("click", transactionOptions);
    id("cart-display").appendChild(checkoutBtn);
  }

  /**
   * This function displays the view which enables a user to choose the currency and proceed
   * If the cart is empty it displays the appropriate message
   * Otherwise lets the user choose between the proceed and cancel payment buttons,
   * along with the payment method
   * Calls the no function when the cancel button is pressed
   * Calls the yes function when the proceed button is pressed
   */
  function transactionOptions() {
    id("cart-display").classList.add("hidden");
    id("checkout").classList.remove("hidden");
    let cart = localStorage.getItem("cart");
    if (!cart || cart === '[]') {
      qs("main").classList.add("hidden");
      id("error").textContent = "Transaction failed! " +
      "Cart is empty!";
      id("error").classList.remove("hidden");
    } else {
      let yesBtn = document.createElement("button");
      let noBtn = document.createElement("button");
      yesBtn.textContent = "Proceed";
      noBtn.textContent = "Cancel";
      yesBtn.id = "yes";
      noBtn.id = "no";
      noBtn.addEventListener("click", no);
      yesBtn.addEventListener("click", yes);
      id("checkout").appendChild(noBtn);
      id("checkout").appendChild(yesBtn);
    }
  }

  /**
   * Removes the proceed and cancel buttons so they don't get duplicated
   * If the user selects counterfeit, it fails the transaction and displays appropriate message
   * All other payment methods are accepted, and they display the cart view again.
   * Also calls the checkout method
   */
  function yes() {
    id("yes").remove();
    id("no").remove();
    let currency = id("currency").value;
    if (currency === "counterfeit") {
      qs("main").classList.add("hidden");
      id("error").textContent = "Transaction failed! " +
      "Counterfeit money is not accepted!";
      id("error").classList.remove("hidden");
    } else {
      id("checkout").classList.add("hidden");
      id("cart-display").classList.remove("hidden");
      checkOut();
    }
  }

  /**
   * Takes the user back to the cart view
   * Removes the proceed and cancel buttons so they don't get duplicated
   */
  function no() {
    id("cart-display").classList.remove("hidden");
    id("checkout").classList.add("hidden");
    id("yes").remove();
    id("no").remove();
  }

  /**
   * Calls on the buy API for buying the item
   * Then calls on the helper function: checkoutHelper
   */
  async function checkOut() {
    let cart = localStorage.getItem("cart");
    let money = Number(TOTAL.toFixed(2));
    let userid = parseInt(localStorage.getItem("user"));
    let code = generateOrderID();
    if (money === 0) {
      checkoutError();
    } else {
      try {
        let data = new FormData();
        data.append("order", cart);
        data.append("userid", userid);
        data.append("total", money);
        data.append("id", code);
        let res = await fetch("/buy", {
          method: "POST",
          body: data
        });
        await statusCheck(res);
        res = await res.text();
        checkoutHelper(code);
      } catch (err) {
        checkoutError();
      }
    }
  }

  /**
   * Helps shorten the checkOut function
   * Removes all the item divs
   * Hides checkout button and the total
   * Displays a message about successfull transaction and gives the confirmation code
   * @param {string} code The confirmation code
   */
  function checkoutHelper(code) {
    let divs = document.querySelectorAll("div");
    for (let div of divs) {
      remove(div);
    }
    id("checkout-btn").classList.add("hidden");
    id("total").classList.add("hidden");
    let h3 = id("message");
    h3.textContent = "Checkout was successfull! You can view it in the transactions page." +
    "Your Order ID is #" + code;
  }

  /**
   * Used to display error message if the transaction fails due to server error
   * Hides the main and displays the error section
   */
  function checkoutError() {
    qs("main").classList.add("hidden");
    id("error").textContent = "Transaction failed! " +
    "Try removing everything and starting a new order!";
    id("error").classList.remove("hidden");
  }

  /**
   * Generates a random alphanumeric confirmation code for the orders
   * The code has a length of 8 characters
   * @returns {string} The confirmation code
   */
  function generateOrderID() {
    let result = "";
    const LENGTH = 8;
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    for (let i = 0; i < LENGTH; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    return result;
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