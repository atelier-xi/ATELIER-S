/* Data layer: Firebase (live) or a local demo store with the same functions. */
(function () {
  const C = window.ADS_CONFIG || {};
  const LIVE = !!(C.firebase && C.firebase.apiKey);

  function clean(o) { return JSON.parse(JSON.stringify(o)); }
  function newId() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

  /* ------------------------------------------------------------------ demo store */
  const KEY = "ats-demo-v1";
  let mem = null;

  function iso(d) { return d.toISOString().slice(0, 10); }
  function addDays(n) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); }

  function seed() {
    const m = (st, n) => ({ st, d: addDays(-n) });
    return {
      settings: {
        main: {
          prices: { half: [150, 200, null], full: [250, 350, null] },
          coachRates: { half: 60, full: 100 },
          adminPhone: "+961 71 492 008",
          appUrl: "",
          seasonStart: "2026-12-01", seasonEnd: "2027-04-30"
        }
      },
      coaches: {
        c1: { name: "Coach Karim", phone: "+961 70 000 001", email: "karim@example.com", certification: "Lebanese Ski Federation", active: true },
        c2: { name: "Coach Lea", phone: "+961 70 000 002", email: "lea@example.com", certification: "Lebanese Ski Federation", active: true }
      },
      coachPay: { c1: { half: 60, full: 100 }, c2: { half: 60, full: 100 } },
      families: {
        f1: { name: "Khoury family", parentName: "Rita Khoury", phone: "+961 3 000 101", email: "rita@example.com", notes: "" },
        f2: { name: "Haddad family", parentName: "Marc Haddad", phone: "+961 3 000 102", email: "marc@example.com", notes: "" },
        f3: { name: "Saad family", parentName: "Nour Saad", phone: "+961 3 000 103", email: "nour@example.com", notes: "" }
      },
      skiers: {
        s1: { familyId: "f1", name: "Lara Khoury", birthYear: 2017, level: "L4", coachId: "c1", startLevel: "L3", startDate: addDays(-40), experience: "Some lessons", startNote: "Snowplough stop already learned in France",
          progress: { L4: { s0: m("I", 4), s1: m("I", 1), s2: m("H", 1), s3: m("P", 1) } },
          history: [{ level: "L3", result: "passed", date: addDays(-6), coachId: "c1" }],
          gear: { heightCm: 128, weightKg: 26, bootEU: 32, skiLengthCm: 110, helmet: "S", notes: "" },
          consent: { allergies: "None", medical: "None", emergencyName: "Rita Khoury", emergencyPhone: "+961 3 000 101", photo: true, signedBy: "Rita Khoury", date: addDays(-8) }, notes: "Loves the cone slalom." },
        s2: { familyId: "f1", name: "Jad Khoury", birthYear: 2021, level: "L1", coachId: "c1", startLevel: "L1", startDate: addDays(-9), experience: "Never skied", startNote: "First time on snow",
          progress: { L1: { s0: m("I", 4), s1: m("H", 1), s2: m("P", 1) } },
          history: [], gear: { heightCm: 102, weightKg: 17, bootEU: 26, skiLengthCm: 80, helmet: "XS", notes: "" }, consent: null, notes: "" },
        s3: { familyId: "f2", name: "Karl Haddad", birthYear: 2015, level: "L5", coachId: "c2", startLevel: "L4", startDate: addDays(-60), experience: "Some lessons", startNote: "Linked turns already, placed at Garolou",
          progress: { L5: { s0: m("I", 5), s1: m("I", 3), s2: m("H", 3), s3: m("I", 3) } },
          history: [{ level: "L4", result: "passed", date: addDays(-9), coachId: "c2" }],
          gear: { heightCm: 146, weightKg: 37, bootEU: 37, skiLengthCm: 130, helmet: "M", notes: "Own skis" }, consent: null, notes: "" },
        s4: { familyId: "f3", name: "Maya Saad", birthYear: 2012, level: "L7", coachId: "c2", startLevel: "L6", startDate: addDays(-70), experience: "Skied before", startNote: "Confident on gentle runs, placed at Flocon",
          progress: { L7: { s0: m("I", 8), s1: m("I", 6), s2: m("I", 6), s3: m("I", 4) } },
          history: [{ level: "L6", result: "passed", date: addDays(-12), coachId: "c2" }],
          gear: { heightCm: 158, weightKg: 47, bootEU: 39, skiLengthCm: 145, helmet: "M", notes: "" }, consent: null, notes: "" }
      },
      lessons: {
        l1: { date: addDays(-4), slot: "half", early: false, familyId: "f1", skierIds: ["s1", "s2"], coachId: "c1", meetingPoint: "Wardeh", status: "done", price: 200, theme: "Snowplough turns · getting up after a fall", coachNote: "Lara turns well to the left; right turns still need a little help. Jad now puts his skis on alone.", nextGoal: "Lara: right turns on Petite Source. Jad: walk on flat snow without help." },
        l2: { date: addDays(-3), slot: "full", early: true, familyId: "f2", skierIds: ["s3"], coachId: "c2", meetingPoint: "Wardeh", status: "done", price: 250, theme: "Speed control · lift with guidance", coachNote: "Karl controlled his speed all the way down Mickey twice. The lift still needs a little help.", nextGoal: "Ride the lift with less help, and look uphill before every start." },
        l3: { date: addDays(-2), slot: "half", early: false, familyId: "f3", skierIds: ["s4"], coachId: "c2", meetingPoint: "Jonction", status: "weather", price: 150, theme: "", coachNote: "Cancelled: strong wind, lifts closed." },
        l4: { date: addDays(-1), slot: "half", early: false, familyId: "f1", skierIds: ["s1"], coachId: "c1", meetingPoint: "Wardeh", status: "done", price: 150, theme: "Linking gentle turns", coachNote: "Three linked turns in a row before stopping. Right turns are getting there.", nextGoal: "Link four turns and stop on my call." },
        l5: { date: addDays(0), slot: "half", early: true, familyId: "f2", skierIds: ["s3"], coachId: "c2", meetingPoint: "Wardeh", status: "confirmed", price: 150 },
        l6: { date: addDays(2), slot: "half", early: false, familyId: "f1", skierIds: ["s1", "s2"], coachId: "c1", meetingPoint: "Wardeh", status: "confirmed", price: 200 },
        l7: { date: addDays(3), slot: "full", early: false, familyId: "f3", skierIds: ["s4"], coachId: "c2", meetingPoint: "Jonction", status: "confirmed", price: 250 },
        l9: { date: addDays(0), slot: "half", early: false, familyId: "f1", skierIds: ["s2"], coachId: "c1", meetingPoint: "Wardeh", status: "confirmed", price: 150 },
        l8: { date: addDays(9), slot: "half", early: true, familyId: "f1", skierIds: ["s1"], meetingPoint: "Wardeh", status: "requested", note: "Christmas week if possible" }
      },
      payments: {
        p1: { familyId: "f1", date: addDays(-4), amount: 200, method: "cash", note: "Half day, 2 children" },
        p2: { familyId: "f2", date: addDays(-3), amount: 250, method: "whish", note: "" },
        p3: { familyId: "f3", date: addDays(-5), amount: 150, method: "omt", note: "Paid in advance" }
      },
      expenses: {
        e1: { date: addDays(-10), category: "Insurance", amount: 400, note: "Season liability insurance" },
        e2: { date: addDays(-4), category: "Lift passes", amount: 90, note: "Instructor passes" },
        e3: { date: addDays(-7), category: "Equipment", amount: 120, note: "Cones, bibs" }
      },
      payouts: { o1: { coachId: "c1", date: addDays(-1), amount: 60, note: "Week 1" } },
      media: {
        m1: { type: "photo", url: "demo/photo-1.jpg", thumb: "demo/photo-1.jpg", caption: "First linked turns on Mickey", date: addDays(-1), skierIds: ["s1"], familyIds: ["f1"], coachIds: ["c1"], by: "Coach Karim", uid: "u-c1", createdAt: addDays(-1) },
        m2: { type: "video", url: "demo/clip-1.mp4", thumb: "demo/clip-1.jpg", caption: "Six snowplough turns in a row", date: addDays(-1), dur: 6, skierIds: ["s1"], familyIds: ["f1"], coachIds: ["c1"], by: "Coach Karim", uid: "u-c1", createdAt: addDays(-1) },
        m3: { type: "photo", url: "demo/photo-2.jpg", thumb: "demo/photo-2.jpg", caption: "Lara and Jad, morning session", date: addDays(-4), skierIds: ["s1", "s2"], familyIds: ["f1"], coachIds: ["c1"], by: "Coach Karim", uid: "u-c1", createdAt: addDays(-4) },
        m4: { type: "photo", url: "demo/photo-3.jpg", thumb: "demo/photo-3.jpg", caption: "Matching the skis after the fall line", date: addDays(-3), skierIds: ["s3"], familyIds: ["f2"], coachIds: ["c2"], by: "Coach Lea", uid: "u-c2", createdAt: addDays(-3) },
        m5: { type: "photo", url: "demo/photo-4.jpg", thumb: "demo/photo-4.jpg", caption: "Long turns on Jabal Dib", date: addDays(-8), skierIds: ["s4"], familyIds: ["f3"], coachIds: ["c2"], by: "Coach Lea", uid: "u-c2", createdAt: addDays(-8) }
      },
      invites: {}, users: {}
    };
  }

  function loadDemo() {
    if (mem) return mem;
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { }
    try { mem = raw ? JSON.parse(raw) : seed(); } catch (e) { mem = seed(); }
    return mem;
  }
  function saveDemo() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); }
    catch (e) { if (window.ADS_TOAST) window.ADS_TOAST("Demo storage is full: this change lasts until you close the page", true); }
  }

  const Demo = {
    live: false, user: null,
    async init() {
      loadDemo();
      try { const r = sessionStorage.getItem("ads-demo-user"); if (r) this.user = JSON.parse(r); } catch (e) { }
    },
    async signInDemo(role) {
      const d = loadDemo();
      const u = role === "admin" ? { uid: "u-admin", name: "Admin", role: "admin", email: "admin@demo", verified: true }
        : role === "coach" ? { uid: "u-c1", name: d.coaches.c1.name, role: "coach", coachId: "c1", email: "coach@demo", verified: true }
          : { uid: "u-p1", name: d.families.f1.parentName, role: "parent", familyId: "f1", email: "parent@demo", verified: true };
      this.user = u;
      try { sessionStorage.setItem("ads-demo-user", JSON.stringify(u)); } catch (e) { }
      return u;
    },
    async signOut() { this.user = null; try { sessionStorage.removeItem("ads-demo-user"); } catch (e) { } },
    async list(col, field, value) {
      const d = loadDemo();
      return Object.entries(d[col] || {}).map(([id, v]) => Object.assign({ id }, v)).filter(x => field ? x[field] === value : true);
    },
    async query(col, field, op, value) {
      const all = await this.list(col);
      return all.filter(x => op === "array-contains" ? (x[field] || []).includes(value) : x[field] === value);
    },
    newId() { return newId(); },
    canUpload: true,
    async upload(path, blob, type, onProgress) {
      if (onProgress) onProgress(1);
      if (type.startsWith("image/")) {
        const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
        return { url, path: "", session: false };
      }
      return { url: URL.createObjectURL(blob), path: "", session: true };
    },
    async removeFile() { },
    async get(col, id) { const d = loadDemo(); const v = (d[col] || {})[id]; return v ? Object.assign({ id }, v) : null; },
    async add(col, data) { const d = loadDemo(); const id = newId(); d[col] = d[col] || {}; d[col][id] = clean(data); saveDemo(); return id; },
    async set(col, id, data) { const d = loadDemo(); d[col] = d[col] || {}; d[col][id] = clean(data); saveDemo(); },
    async update(col, id, patch) { const d = loadDemo(); d[col] = d[col] || {}; d[col][id] = Object.assign({}, d[col][id] || {}, clean(patch)); saveDemo(); },
    async remove(col, id) { const d = loadDemo(); if (d[col]) delete d[col][id]; saveDemo(); },
    reset() { mem = seed(); saveDemo(); }
  };

  /* ------------------------------------------------------------------ Firebase store */
  const Fire = {
    live: true, user: null, _: null,
    async init(onChange) {
      const base = "https://www.gstatic.com/firebasejs/" + (C.firebaseVersion || "12.11.0") + "/";
      const [app, auth, fs] = await Promise.all([
        import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
      const a = app.initializeApp(C.firebase);
      this._ = { auth: auth.getAuth(a), fs: fs.getFirestore(a), A: auth, F: fs, st: null, SM: null };
      if (C.firebase.storageBucket && C.uploads !== false) {
        try { const sm = await import(base + "firebase-storage.js"); this._.SM = sm; this._.st = sm.getStorage(a); this.canUpload = true; }
        catch (e) { console.warn("Storage not available", e); }
      }
      return new Promise(resolve => {
        let first = true;
        auth.onAuthStateChanged(this._.auth, async u => {
          try { this.user = u ? await this.profile(u) : null; } catch (e) { console.error(e); this.user = u ? { uid: u.uid, email: u.email, verified: u.emailVerified, error: String(e.message || e) } : null; }
          if (first) { first = false; resolve(); } else if (onChange) onChange();
        });
      });
    },
    async profile(u) {
      const { F, fs } = this._;
      if (!u.emailVerified) return { uid: u.uid, email: u.email, verified: false };
      const ref = F.doc(fs, "users", u.uid);
      let snap = await F.getDoc(ref);
      if (!snap.exists()) {
        const em = (u.email || "").toLowerCase();
        let inv = null;
        try { const s = await F.getDoc(F.doc(fs, "invites", em)); if (s.exists()) inv = s.data(); } catch (e) { }
        if (!inv) return { uid: u.uid, email: u.email, verified: true, noInvite: true };
        const data = { email: em, name: inv.name || "", role: inv.role };
        if (inv.familyId) data.familyId = inv.familyId;
        if (inv.coachId) data.coachId = inv.coachId;
        await F.setDoc(ref, data);
        snap = await F.getDoc(ref);
      }
      return Object.assign({ uid: u.uid, email: u.email, verified: true }, snap.data());
    },
    async signIn(email, pw) { await this._.A.signInWithEmailAndPassword(this._.auth, email, pw); },
    async signUp(email, pw) { const c = await this._.A.createUserWithEmailAndPassword(this._.auth, email, pw); await this._.A.sendEmailVerification(c.user); },
    async resendVerification() { const u = this._.auth.currentUser; if (u) await this._.A.sendEmailVerification(u); },
    async refresh() { const u = this._.auth.currentUser; if (u) { await u.reload(); this.user = await this.profile(this._.auth.currentUser); } },
    async resetPassword(email) { await this._.A.sendPasswordResetEmail(this._.auth, email); },
    async signOut() { await this._.A.signOut(this._.auth); this.user = null; },
    async list(col, field, value) {
      const { F, fs } = this._;
      const q = field ? F.query(F.collection(fs, col), F.where(field, "==", value)) : F.collection(fs, col);
      const s = await F.getDocs(q);
      return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
    },
    canUpload: false,
    async query(col, field, op, value) {
      const { F, fs } = this._;
      const s = await F.getDocs(F.query(F.collection(fs, col), F.where(field, op, value)));
      return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
    },
    newId(col) { const { F, fs } = this._; return F.doc(F.collection(fs, col || "media")).id; },
    upload(path, blob, type, onProgress) {
      const { SM, st } = this._;
      if (!st) return Promise.reject(new Error("Uploads are not set up yet: see README, step 5"));
      const ref = SM.ref(st, path);
      const task = SM.uploadBytesResumable(ref, blob, { contentType: type, cacheControl: "public,max-age=31536000" });
      return new Promise((res, rej) => {
        task.on("state_changed", s => { if (onProgress && s.totalBytes) onProgress(s.bytesTransferred / s.totalBytes); }, rej,
          async () => { try { res({ url: await SM.getDownloadURL(ref), path }); } catch (e) { rej(e); } });
      });
    },
    async removeFile(path) { const { SM, st } = this._; if (st && path) { try { await SM.deleteObject(SM.ref(st, path)); } catch (e) { console.warn(e); } } },
    async get(col, id) { const { F, fs } = this._; const s = await F.getDoc(F.doc(fs, col, id)); return s.exists() ? Object.assign({ id: s.id }, s.data()) : null; },
    async add(col, data) { const { F, fs } = this._; const r = await F.addDoc(F.collection(fs, col), clean(data)); return r.id; },
    async set(col, id, data) { const { F, fs } = this._; await F.setDoc(F.doc(fs, col, id), clean(data)); },
    async update(col, id, patch) { const { F, fs } = this._; await F.updateDoc(F.doc(fs, col, id), clean(patch)); },
    async remove(col, id) { const { F, fs } = this._; await F.deleteDoc(F.doc(fs, col, id)); }
  };

  window.ADS_STORE = LIVE ? Fire : Demo;
})();
