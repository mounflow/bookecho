/**
 * BookEcho API 客户端
 * 所有对后端的 fetch 调用统一走这里
 */
const API = (() => {
  const BASE = '/api';
  // 演示模式直接用 userId=1，后续可加入认证 token
  let token = localStorage.getItem('bookecho-token') || '';

  function headers() {
    const h = { 'Content-Type': 'application/json' };
    if (token) h['Authorization'] = 'Bearer ' + token;
    return h;
  }

  function handleResp(r) {
    if (!r.ok) throw new Error('API Error: ' + r.status);
    return r.json();
  }

  return {
    // ── Books ──
    getBooks(status) {
      const q = status ? '?status=' + status : '';
      return fetch(BASE + '/books' + q, { headers: headers() }).then(handleResp);
    },
    getBook(id) {
      return fetch(BASE + '/books/' + id, { headers: headers() }).then(handleResp);
    },
    createBook(data) {
      return fetch(BASE + '/books', {
        method: 'POST', headers: headers(), body: JSON.stringify(data),
      }).then(handleResp);
    },
    updateBook(id, data) {
      return fetch(BASE + '/books/' + id, {
        method: 'PUT', headers: headers(), body: JSON.stringify(data),
      }).then(handleResp);
    },
    deleteBook(id) {
      return fetch(BASE + '/books/' + id, { method: 'DELETE', headers: headers() }).then(handleResp);
    },

    // ── Notes ──
    getNotes(bookId) {
      const q = bookId ? '?book_id=' + bookId : '';
      return fetch(BASE + '/notes' + q, { headers: headers() }).then(handleResp);
    },
    createNote(data) {
      return fetch(BASE + '/notes', {
        method: 'POST', headers: headers(), body: JSON.stringify(data),
      }).then(handleResp);
    },
    deleteNote(id) {
      return fetch(BASE + '/notes/' + id, { method: 'DELETE', headers: headers() }).then(handleResp);
    },

    // ── Dashboard ──
    getDashboard() {
      return fetch(BASE + '/dashboard', { headers: headers() }).then(handleResp);
    },

    // ── Rituals ──
    getRituals() {
      return fetch(BASE + '/rituals', { headers: headers() }).then(handleResp);
    },
    createRitual(data) {
      return fetch(BASE + '/rituals', {
        method: 'POST', headers: headers(), body: JSON.stringify(data),
      }).then(handleResp);
    },
    checkinRitual(id) {
      return fetch(BASE + '/rituals/' + id + '/checkin', { method: 'POST', headers: headers() }).then(handleResp);
    },

    // ── Chronicles ──
    getChronicles() {
      return fetch(BASE + '/chronicles', { headers: headers() }).then(handleResp);
    },
    createChronicle(data) {
      return fetch(BASE + '/chronicles', {
        method: 'POST', headers: headers(), body: JSON.stringify(data),
      }).then(handleResp);
    },
  };
})();
