/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This JS file is used by all pages on the website
 * If the user is not logged in, it makes the login page visible
 * Also hides the transaction page and logout button invisible
 * If the user is logged in, it makes the login page hidden
 * It also makes the transactions page visible, along with the logout button
 * Also adds functionality to the logout button
 */

"use strict";
(function() {

  // Window listener to load init()
  window.addEventListener("load", init);

  /**
   * Calls the enable user features function and adds event listener to the logout button
   * Does those things when the window loads
   */
  function init() {
    enableUserFeatures();
    id("logout").addEventListener("click", logout);
  }

  /**
   * Called when the logout button is pressed
   * Displays the login link in the navigation bar
   * Hides the transaction link and logout button
   * Then logs out the user by removing the user from the localStorage
   * Then sends the user back to the main page
   */
  function logout() {
    id("login-link").classList.remove("hidden");
    id("transactions-link").classList.add("hidden");
    id("logout").classList.add("hidden");
    localStorage.removeItem("user");
    window.location.href = "../index.html";
  }

  /**
   * Switches views based on wheter the user is logged in or not
   * If user is not logged in, displays login link, hides transaction link and logout button
   * If logged in, hides login link, displays transaction link and logout button
   */
  function enableUserFeatures() {
    let user = localStorage.getItem("user");
    if (!user) {
      id("login-link").classList.remove("hidden");
      id("transactions-link").classList.add("hidden");
      id("logout").classList.add("hidden");
    } else {
      id("login-link").classList.add("hidden");
      id("transactions-link").classList.remove("hidden");
      id("logout").classList.remove("hidden");
    }
  }

  /* ------------------------------ Helper Functions  ------------------------------ */

  /**
   * Returns the element that has the ID attribute with the specified value.
   * @param {string} id - element ID
   * @return {object} DOM object associated with id.
   */
  function id(id) {
    return document.getElementById(id);
  }

})();