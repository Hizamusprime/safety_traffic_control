/* ============================================================
   Safety Traffic Control — main.js
   Supabase direct API integration
   ============================================================ */

const SUPABASE_URL = 'https://obhmgszztpugcvgbuofd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9iaG1nc3p6dHB1Z2N2Z2J1b2ZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyMTcxNTcsImV4cCI6MjA4Nzc5MzE1N30.FnfEHNH1LmH5ey3UMbSfHMLdQ5OZbE8fxoRWa4V_8g4';

// ── Scroll Reveal ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  reveals.forEach(el => observer.observe(el));
});

// ── Quote Form Submission ─────────────────────────────────────
async function submitQuote() {
  const btn = document.getElementById('submitBtn');

  // Required fields
  const requiredIds = ['f_client_name', 'f_email', 'f_phone', 'f_job_type', 'f_location', 'f_start_date'];
  let valid = true;
  requiredIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) { el.style.borderColor = '#dc2626'; valid = false; }
    else { el.style.borderColor = ''; }
  });

  if (!valid) { alert('Please fill in all required fields marked with ★'); return; }

  btn.disabled = true;
  btn.textContent = '⏳ SUBMITTING...';

  // Build payload — matches your Supabase jobs table columns
  const payload = {
    client_name:           document.getElementById('f_client_name').value.trim(),
    abn:                   document.getElementById('f_abn').value.trim() || null,
    client_email:          document.getElementById('f_email').value.trim(),
    client_phone:          document.getElementById('f_phone').value.trim(),
    job_type:              document.getElementById('f_job_type').value,
    location:              document.getElementById('f_location').value.trim(),
    start_date:            document.getElementById('f_start_date').value || null,
    days:                  Number(document.getElementById('f_days').value) || 1,
    start_time:            document.getElementById('f_start_time').value || null,
    finish_time:           document.getElementById('f_finish_time').value || null,
    crew_size:             Number(document.getElementById('f_crew').value) || 2,
    vehicles:              Number(document.getElementById('f_vehicles').value) || 1,
    site_supervisor:       document.getElementById('f_supervisor').value.trim() || null,
    notes:                 document.getElementById('f_notes').value.trim() || null,
    source:                'website',
    status:                'New',
    // Flags inferred from notes
    requires_tpc:          document.getElementById('f_notes').value.toLowerCase().includes('tcp'),
    requires_stop_slow:    document.getElementById('f_job_type').value.includes('stop/slow'),
    induction_required:    document.getElementById('f_notes').value.toLowerCase().includes('induction'),
  };

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'apikey':         SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer':        'return=minimal'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${response.status}`);
    }

    // Show success
    document.getElementById('quoteForm').style.display = 'none';
    document.getElementById('successPanel').classList.add('active');

  } catch (err) {
    console.error('Supabase submission error:', err);
    btn.disabled = false;
    btn.textContent = '⚡ SUBMIT QUOTE REQUEST';
    alert('Submission failed: ' + err.message + '\n\nPlease call us on 0433 264 319');
  }
}

window.submitQuote = submitQuote;