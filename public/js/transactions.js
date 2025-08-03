/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This document displays a user's transaction history using the transactions API
 */

"use strict";
(function() {

  window.addEventListener("load", init);

  /**
   * When the window loads, calls the populateTransactions function
   */
  function init() {
    populateTransactions();
  }

  /**
   * This function gets the current user's id from the localStorage
   * Then calls on the transactions API using the user id to get all transactions for the user
   * Creates a div for each transaction using the createDiv function
   */
  async function populateTransactions() {
    let userid = parseInt(localStorage.getItem("user"));
    try {
      let res = await fetch("/transactions/" + userid);
      await statusCheck(res);
      res = await res.json();
      for (let item of res) {
        createDiv(item);
      }
    } catch (err) {
      id("error").classList.remove("hidden");
      id("transactions").classList.add("hidden");
    }
  }

  /**
   * This function creates a div for each transaction
   * Fills the div with information about the transaction as a whole
   * Then calls on the appendProduct function for info on each product in the purchase
   * @param {object} item JSON object containing info on one of the transactions made by the user
   */
  function createDiv(item) {
    let div = document.createElement("div");
    let orderID = document.createElement("h3");
    orderID.textContent = "Order #" + item["orderid"] + ":";
    let date = document.createElement("p");
    date.textContent = "Purchased on " + item["date"];
    let price = document.createElement("p");
    price.textContent = "Total: $" + item["total"];
    let order = JSON.parse(item["order"]);
    div.appendChild(orderID);
    div.appendChild(date);
    div.appendChild(price);
    for (let product of order) {
      appendProduct(product, div);
    }
    id("transactions").appendChild(div);
  }

  /**
   * This function creates paragraphs for an item in one of the user's transactions
   * The info includes the item's name, quantity, and price
   * @param {object} product JSON object with the order information
   * @param {object} div The div to append the created paragraphs to
   */
  async function appendProduct(product, div) {
    try {
      let res = await fetch("/item/" + product["productid"]);
      await statusCheck(res);
      res = await res.json();
      let productName = document.createElement("p");
      let productPrice = document.createElement("p");
      let name = res[0]["name"];
      let quantity = product["quantity"];
      let price = res[0]["price"];
      productName.textContent = "Product: " + name;
      productPrice.textContent = "Price: " + price + " X " + quantity;
      div.appendChild(productName);
      div.appendChild(productPrice);
    } catch (err) {
      id("error").classList.remove("hidden");
      id("transactions").classList.add("hidden");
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

})();