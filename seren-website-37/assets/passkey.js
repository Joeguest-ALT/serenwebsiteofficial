/* Seren staff assistant: Face ID / fingerprint sign-in (passkeys).
 * Needs assets/simplewebauthn-browser.min.js loaded first.
 * window.SerenPasskey = { supported(), login(call), register(call, token), friendlyError(e) }
 */
(function (w) {
  "use strict";

  var lib = function () { return w.SimpleWebAuthnBrowser; };

  // True when this browser and phone can make and use a passkey with
  // Face ID, fingerprint or the phone's passcode.
  function supported() {
    try {
      if (!lib() || !w.PublicKeyCredential || !lib().browserSupportsWebAuthn()) return Promise.resolve(false);
      if (typeof w.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== "function") return Promise.resolve(true);
      return w.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then(function (v) { return !!v; })
        .catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function deviceLabel() {
    var ua = navigator.userAgent || "";
    if (/iPhone/.test(ua)) return "iPhone";
    if (/iPad/.test(ua)) return "iPad";
    if (/Android/.test(ua)) return "Android phone";
    if (/Macintosh/.test(ua)) return "Mac";
    if (/Windows/.test(ua)) return "Windows computer";
    return "Device";
  }

  function friendlyError(e) {
    var n = e && (e.name || e.code) || "";
    if (n === "NotAllowedError" || n === "ERROR_CEREMONY_ABORTED" || n === "AbortError") {
      return "That was cancelled or timed out. Try again.";
    }
    if (n === "InvalidStateError" || n === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED") {
      return "Face ID is already set up on this phone. Tap Sign in with Face ID.";
    }
    if (n === "SecurityError") {
      return "Open seren.wales/staff in Safari or Chrome and try again.";
    }
    return "That didn't work. Try again, or open seren.wales/staff in Safari or Chrome.";
  }

  function login(call) {
    return call({ action: "pk_login_options" }).then(function (o) {
      if (!o || !o.ok) throw { message: (o && o.error) || "Couldn't start sign-in." , server: true };
      return lib().startAuthentication({ optionsJSON: o.options }).then(function (resp) {
        return call({ action: "pk_login_verify", challenge_id: o.challenge_id, response: resp });
      });
    });
  }

  function register(call, token) {
    return call({ action: "pk_register_options", token: token }).then(function (o) {
      if (!o || !o.ok) throw { message: (o && o.error) || "Couldn't start set-up.", server: true, code: o && o.code };
      return lib().startRegistration({ optionsJSON: o.options }).then(function (resp) {
        return call({ action: "pk_register_verify", token: token, challenge_id: o.challenge_id,
          response: resp, label: deviceLabel() });
      });
    });
  }

  w.SerenPasskey = { supported: supported, login: login, register: register, friendlyError: friendlyError };
})(window);
