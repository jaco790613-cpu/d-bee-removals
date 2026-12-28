/* D-Bee Removal Services. Nav toggle + form validation. Forms prepare WhatsApp or email messages for the visitor to send. */
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  function setError(field, msg) {
    var err = document.getElementById(field.id + "-error");
    if (msg) {
      field.setAttribute("aria-invalid", "true");
      if (err) { err.textContent = msg; err.classList.add("show"); }
    } else {
      field.removeAttribute("aria-invalid");
      if (err) { err.textContent = ""; err.classList.remove("show"); }
    }
  }

  function validateField(f) {
    var v = (f.value || "").trim();
    if (f.type === "checkbox") {
      if (f.hasAttribute("required") && !f.checked) { setError(f, "Please tick this box to continue."); return false; }
      setError(f, ""); return true;
    }
    if (f.hasAttribute("required") && !v) { setError(f, "This field is required."); return false; }
    if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError(f, "Please enter a valid email address."); return false; }
    if (f.type === "tel" && v && !/^[+()\d\s-]{9,16}$/.test(v)) { setError(f, "Please enter a valid phone number, e.g. 082 123 4567."); return false; }
    if (f.dataset.minlength && v && v.length < Number(f.dataset.minlength)) { setError(f, "Please add a little more detail (at least " + f.dataset.minlength + " characters)."); return false; }
    setError(f, "");
    return true;
  }

  document.querySelectorAll("form[data-enquiry]").forEach(function (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll("input:not([type=hidden]):not(.hp-field), select, textarea"));
    fields.forEach(function (f) {
      f.addEventListener("blur", function () { validateField(f); });
      f.addEventListener(f.type === "checkbox" ? "change" : "input", function () { if (f.getAttribute("aria-invalid") === "true") validateField(f); });
    });
    form.addEventListener("input", function () {
      var status = form.querySelector(".form-status");
      if (status) status.classList.remove("show");
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) { if (!validateField(f) && !firstBad) firstBad = f; });
      var status = form.querySelector(".form-status");
      if (firstBad) {
        if (status) { status.classList.remove("show"); }
        firstBad.focus();
        return;
      }
      var subject = form.dataset.enquiry;
      var lines = [subject, ""];
      fields.forEach(function (f) {
        if (f.type === "checkbox") return;
        if (f.type === "radio" && !f.checked) return;
        var v = f.value.trim();
        if (!v) return;
        var label = f.type === "radio" ? f.closest("fieldset").querySelector("legend") : form.querySelector('label[for="' + f.id + '"]');
        var name = label ? label.textContent.replace(/\*/g, "").trim() : f.name;
        lines.push(name + ": " + v);
      });
      var body = lines.join(String.fromCharCode(10));
      if (status) {
        status.querySelector('[data-send="whatsapp"]').href = "https://wa.me/27627216696?text=" + encodeURIComponent(body);
        status.querySelector('[data-send="email"]').href = "mailto:jaco790613@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        status.classList.add("show");
        status.focus();
      }
    });
  });
})();
