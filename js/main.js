/* ============================================================
   Safety Traffic Control — main.js
   ============================================================ */

// ── CONFIG: replace with your actual webhook URL ──────────────
// Options:
//   - Your n8n webhook endpoint
//   - A Supabase Edge Function URL
//   - A Render backend route  e.g. https://your-app.onrender.com/api/quote
const QUOTE_ENDPOINT = 'https://safetytrafficcontrol.app.n8n.cloud/webhook-test/49504760-5a52-4edf-a82e-8c4c028ef6e3';
// ─────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
});

/* ── Scroll Reveal ─────────────────────────────────────────── */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(el => observer.observe(el));
}

/* ── Quote Form Submission ─────────────────────────────────── */
async function submitQuote() {
  const btn = document.getElementById('submitBtn');

  // Required field IDs
  const requiredIds = [
    'f_client_name',
    'f_email',
    'f_phone',
    'f_job_type',
    'f_location',
    'f_start_date'
  ];

  // Validate
  let valid = true;
  requiredIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      el.style.borderColor = '#dc2626';
      valid = false;
    } else {
      el.style.borderColor = '';
    }
  });

  if (!valid) {
    alert('Please fill in all required fields marked with ★');
    return;
  }

  // Build payload — field names match your Supabase `jobs` table
  const payload = {
    client_name:      document.getElementById('f_client_name').value.trim(),
    abn:              document.getElementById('f_abn').value.trim(),
    client_email:     document.getElementById('f_email').value.trim(),
    client_phone:     document.getElementById('f_phone').value.trim(),
    job_type:         document.getElementById('f_job_type').value,
    location:         document.getElementById('f_location').value.trim(),
    start_date:       document.getElementById('f_start_date').value,
    days:             Number(document.getElementById('f_days').value) || 1,
    start_time:       document.getElementById('f_start_time').value || null,
    finish_time:      document.getElementById('f_finish_time').value || null,
    crew_size:        Number(document.getElementById('f_crew').value) || 2,
    vehicles:         Number(document.getElementById('f_vehicles').value) || 1,
    site_supervisor:  document.getElementById('f_supervisor').value.trim(),
    notes:            document.getElementById('f_notes').value.trim(),
    source:           'website',
    status:           'New'
  };

  // Disable button + show loading state
  btn.disabled = true;
  btn.textContent = '⏳ SUBMITTING...';

  try {
    const response = await fetch(QUOTE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    // Show success panel
    document.getElementById('quoteForm').style.display = 'none';
    document.getElementById('successPanel').classList.add('active');

  } catch (err) {
    console.error('Quote submission error:', err);
    btn.disabled = false;
    btn.textContent = '⚡ SUBMIT QUOTE REQUEST';
    alert('Submission failed. Please call us direct on 0433 264 319 or email jobs@safetytrafficcontrol.com.au');
  }
}

// Expose submitQuote globally so the inline onclick can reach it
window.submitQuote = submitQuote;
