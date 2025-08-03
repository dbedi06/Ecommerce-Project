/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This document creates a new account for the user
 * Once the signup form is submitted, uses signup API's response to display a message
 */

"use strict";
(function() {

  window.addEventListener("load", init);

  /**
   * Adds an event listener to the signup form
   * When the form is submitted, it calls on the signup function
   */
  function init() {
    id("signup-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      await signup();
    });
  }

  /**
   * This function calls the /signup API to create a new account for the user
   * Displays the secured section view if successful, otherwise displays the error view
   */
  async function signup() {
    try {
      let data = new FormData(id("signup-form"));
      let res = await fetch("/signup", {
        method: "POST",
        body: data
      });
      await statusCheck(res);
      res = await res.text();
      id("secured-section").classList.remove("hidden");
      id("signup-form").classList.add("hidden");
      id("error").classList.add("hidden");
    } catch (err) {
      id("error").textContent = err;
      id("error").classList.remove("hidden");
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