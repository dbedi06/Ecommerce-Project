/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This document allows the user to login
 * Once the login form is submitted, it awaits on the login API to give a response
 * Based on the response from the API, either logs the user in or displays error message
 */

'use strict';
(function() {
  const API_URL = '/login';

  window.addEventListener('load', init);

  /**
   * After the window loads, adds event listener to the login form
   * When the form is submitted, calls on the login function
   */
  function init() {
    id("login-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      await logIn();
    });
  }

  /**
   * Logs in the user using the login API
   * If login doesn't work, displays the error view
   */
  async function logIn() {
    try {
      let data = new FormData(id('login-form'));
      let res = await fetch(API_URL, {
        method: "POST",
        body: data
      });
      await statusCheck(res);
      res = await res.text();

      id('secured-section').classList.remove("hidden");
      qs("article").classList.add("hidden");
      id("error").classList.add("hidden");
      id("login-link").classList.add("hidden");
      id("transactions-link").classList.remove("hidden");
      window.localStorage.setItem("user", parseInt(res));
      id("logout").classList.remove("hidden");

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

  /**
   * Returns the element that has the matches the selector passed.
   * @param {string} selector - selector for element
   * @return {object} DOM object associated with selector.
   */
  function qs(selector) {
    return document.querySelector(selector);
  }
})();
