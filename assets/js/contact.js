// assets/js/contact.js
document.addEventListener('DOMContentLoaded', () => {
    const feedback = document.getElementById('contactFeedback');
    const table = document.getElementById('tblContacts');
    const tbody = table ? table.querySelector('tbody') : null;

    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const show = (type, text) => {
        if (!feedback) return;
        feedback.className = 'alert mb-3 ' + (type === 'error' ? 'alert-danger' : 'alert-info');
        feedback.textContent = text;
        feedback.classList.remove('d-none');
    };

    const linkify = (row) => {
        const ch = String(row.channel || '').toLowerCase();
        const val = String(row.value || '');
        if (!val) return '';
        if (ch === 'website') return `<a href="${esc(val)}" target="_blank" rel="noopener">${esc(val)}</a>`;
        if (ch === 'whatsapp') {
            const num = val.replace(/[^\d]/g, '');
            return `<a href="https://wa.me/${num}" target="_blank" rel="noopener">${esc(val)}</a>`;
        }
        if (ch === 'phone' || ch === 'telp' || ch === 'telepon') {
            const tel = val.replace(/\s+/g, '');
            return `<a href="tel:${esc(tel)}">${esc(val)}</a>`;
        }
        if (ch === 'email') return `<a href="mailto:${esc(val)}">${esc(val)}</a>`;
        return esc(val);
    };

    fetch('api_contact.php?action=listAdminContacts', { credentials: 'same-origin' })
        .then(r => r.json())
        .then(d => {
            if (!d || d.status !== 200) {
                show('error', d?.message || 'Gagal memuat data.');
                if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center text-danger">Gagal memuat data.</td></tr>`;
                return;
            }
            const rows = Array.isArray(d.data) ? d.data : [];
            if (!rows.length) {
                show('info', 'Belum ada kontak admin.');
                tbody.innerHTML = `<tr><td colspan="4" class="text-center">Belum ada data.</td></tr>`;
                return;
            }

            // Urutkan: courier ASC, channel ASC
            rows.sort((a, b) => {
                const c = String(a.courier || a.label || '').localeCompare(String(b.courier || b.label || ''));
                if (c !== 0) return c;
                return String(a.channel || a.type || '').localeCompare(String(b.channel || b.type || ''));
            });

            tbody.innerHTML = rows.map(r => `
        <tr>
          <td>${esc(r.courier ?? r.label ?? '')}</td>
          <td class="text-capitalize">${esc(r.channel ?? r.type ?? '')}</td>
          <td>${linkify(r)}</td>
          <td>${esc(r.note ?? '')}</td>
        </tr>
      `).join('');
        })
        .catch(() => {
            show('error', 'Terjadi kesalahan jaringan.');
            if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center text-danger">Kesalahan jaringan.</td></tr>`;
        });
});
