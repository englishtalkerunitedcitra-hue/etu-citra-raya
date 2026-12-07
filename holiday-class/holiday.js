/* Holiday Class page only. No personal information is sent to analytics. */
(() => {
  'use strict';
  const WA_NUMBER = '6282210884318';
  const PRICE = 149000;
  const firstBatchStart = Date.parse('2026-12-14T13:30:00+07:00');
  const finalBatchStart = Date.parse('2026-12-17T13:30:00+07:00');
  const $ = id => document.getElementById(id);
  const cardButtons = [...document.querySelectorAll('[data-program]')];
  const timeButtons = [...document.querySelectorAll('[data-time]')];
  const faqItems = [...document.querySelectorAll('.faq-list details')];
  const params = new URLSearchParams(location.search);
  const campaign = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = params.get(key);
    if (value && /^[\w.-]{1,80}$/.test(value)) campaign[key] = value;
  }
  const track = (event, detail = {}) => {
    if (typeof window.gtag === 'function') window.gtag('event', event, { ...campaign, ...detail });
  };
  track('holiday_landing_view');

  let selectedProgram = '';
  let preferredTime = '';
  function message() {
    return [
      'HOLIDAY',
      '',
      'Hello ETU Citra Raya, saya tertarik mendaftarkan ananda untuk Holiday Class 2026.',
      '',
      `Program: ${selectedProgram || 'Mohon rekomendasi'}`,
      'Batch: Mohon konfirmasi pilihan yang tersedia',
      `Jam: ${preferredTime ? `${preferredTime} (preferensi, mohon konfirmasi)` : 'Mohon konfirmasi pilihan yang tersedia'}`,
      'Nama ananda:',
      'Usia:',
      '',
      'Mohon informasi ketersediaan dan proses reservasinya.',
      '',
      'Terima kasih.'
    ].join('\n');
  }
  function updateLink() {
    $('reservation-link').href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message())}`;
  }
  cardButtons.forEach(button => button.addEventListener('click', () => {
    selectedProgram = button.dataset.program;
    cardButtons.forEach(card => card.setAttribute('aria-pressed', String(card === button)));
    $('selected-program').textContent = selectedProgram;
    $('time-preference').hidden = false;
    $('selection-help').textContent = 'Tim ETU akan mengonfirmasi batch dan jam yang tersedia sebelum reservasi.';
    updateLink();
    track('holiday_program_select', { program: selectedProgram === 'Young Starters' ? 'young_starters' : 'young_explorer' });
    $('reservation').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
  }));
  timeButtons.forEach(button => button.addEventListener('click', () => {
    preferredTime = button.dataset.time;
    timeButtons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    $('selected-time').textContent = `${preferredTime} · menunggu konfirmasi`;
    updateLink();
    track('holiday_time_select', { preferred_time: preferredTime });
  }));
  updateLink();
  $('reservation-link').addEventListener('click', () => {
    track('holiday_reservation_click', { program: selectedProgram ? selectedProgram.toLowerCase().replace(' ', '_') : 'unspecified', price: PRICE, currency: 'IDR' });
    track('holiday_whatsapp_click', { destination: 'official_etu_whatsapp' });
  });
  faqItems.forEach((item, index) => item.addEventListener('toggle', () => {
    if (item.open) track('holiday_faq_open', { faq_index: index + 1 });
  }));
  document.querySelector('.gallery-image').addEventListener('click', () => track('holiday_gallery_view', { gallery_item: 'previous_holiday_class' }));

  function updateCountdown() {
    const now = Date.now();
    if (now >= firstBatchStart) {
      $('countdown-caption').textContent = now < finalBatchStart
        ? 'Batch 1 telah dimulai. Tanyakan ketersediaan Batch 2 kepada tim ETU.'
        : 'Seluruh jadwal Holiday Class 2026 telah dimulai. Hubungi ETU untuk program berikutnya.';
      $('countdown').hidden = true;
      if (now >= finalBatchStart) {
        document.querySelector('.announcement span').textContent = 'JADWAL HOLIDAY CLASS 2026 TELAH DIMULAI';
        document.querySelector('.announcement a').textContent = 'Tanya Program →';
      }
      return;
    }
    $('countdown').hidden = false;
    $('countdown-caption').textContent = `Menuju Batch 1 · ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(firstBatchStart)} WIB`;
    let seconds = Math.max(0, Math.floor((firstBatchStart - now) / 1000));
    const days = Math.floor(seconds / 86400);
    seconds %= 86400;
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    seconds %= 60;
    for (const [id, value] of Object.entries({ days, hours, minutes, seconds })) $(id).textContent = String(value).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);
})();

