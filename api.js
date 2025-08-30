// api.js — data layer (initially imperfect). Your team must reconcile API <-> UI <-> Tests.
(function () {
  const STORAGE_KEY = "contact_v1"; // BUG: tests expect 'contacts_v1'
  let contacts = [];

  function _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      contacts = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(contacts)) contacts = [];
    } catch (e) {
      contacts = [];
    }
  }
  function _save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }
  _load();

  // Expected by tests (see tests.js): addContact({name,email,phone}) -> {ok:boolean, error?:string}

  function addContact(obj) {
    const name = (obj.name || "").trim();
    const email = (obj.email || "").trim();
    const phone = (obj.phone || "").trim();

    // validate email
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) {
      return { ok: false, error: "Invalid email address." };
    }

    // duplicate email check
    if (contacts.some((c) => c.email.toLowerCase() === email.toLowerCase())) {
      return {
        ok: false,
        error: "Duplicate email: this contact already exists.",
      };
    }

    // phone validation
    const phoneRe = /^\+?\d{7,15}$/;
    if (phone && !phoneRe.test(phone)) {
      return { ok: false, error: "Invalid phone number." };
    }

    contacts.push({ name, email, phone });
    _save();
    return { ok: true };
  }

  // Expected: getContacts() returns sorted by name ASC
  function getContacts() {
    // BUG: unsorted copy
    return contacts
      .slice()
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      );
  }

  // Expected: case-insensitive match by name/email
  function searchContacts(q) {
    // BUG: case-sensitive and only by name
    const query = (q || "").toLowerCase();
    return contacts.filter(
      (c) =>
        (c.name && c.name.toLowerCase().includes(query)) ||
        (c.email && c.email.toLowerCase().includes(query))
    );
  }

  // Expected: remove by email
  function removeContact(email) {
    // BUG: removes by name mistakenly
    const before = contacts.length;
    contacts = contacts.filter((c) => c.email !== email);
    _save();
    return contacts.length !== before;
  }

  // Helper for tests to simulate reload
  function _resetApi() {
    contacts = [];
    _save();
    _load();
  }

  window.api = {
    addContact,
    getContacts,
    searchContacts,
    removeContact,
    _resetApi,
    _load,
    _save,
  };
})();
