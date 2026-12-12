/* =========================================================
   1. READ DONATION AMOUNT & CURRENCY FROM THE URL
   ========================================================= */
const params = new URLSearchParams(window.location.search);
const amount = params.get('amount') || '25';
const currency = params.get('currency') || 'USD';
const symbol = currency === 'NGN' ? '₦' : '$';
const formattedTotal = `${symbol}${Number(amount).toLocaleString()} ${currency}`;

document.getElementById('displayTotal').textContent = formattedTotal;
document.getElementById('payNowBtn').textContent = `Complete Donation (${formattedTotal})`;

/* =========================================================
   2. SWITCH BETWEEN "TYPE DETAILS" AND "SNAP CARD" TABS
   ========================================================= */
let currentMode = 'manualPanel';
const modeButtons = document.querySelectorAll('.mode-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

modeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    modeButtons.forEach(b => b.classList.remove('active'));
    tabPanels.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    currentMode = btn.dataset.target;
    document.getElementById(currentMode).classList.add('active');
  });
});

/* =========================================================
   3. AUTO-FORMAT CARD NUMBER & EXPIRY DATE AS USER TYPES
   ========================================================= */
const cardNumberInput = document.getElementById('cardNumber');
cardNumberInput.addEventListener('input', (e) => {
  // Remove non-digits and add a space after every 4 numbers
  let digits = e.target.value.replace(/\D/g, '').substring(0, 19);
  e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
});

const cardExpiryInput = document.getElementById('cardExpiry');
cardExpiryInput.addEventListener('input', (e) => {
  // Automatically insert '/' between month and year (MM/YY)
  let digits = e.target.value.replace(/\D/g, '').substring(0, 4);
  if (digits.length >= 3) {
    e.target.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
  } else {
    e.target.value = digits;
  }
});

/* =========================================================
   4. HANDLE CAMERA SNAP & PHOTO PREVIEW
   ========================================================= */
const cardImageInput = document.getElementById('cardImageInput');
const snapDropArea = document.getElementById('snapDropArea');
const previewContainer = document.getElementById('previewContainer');
const cardPreviewImg = document.getElementById('cardPreviewImg');
const retakeBtn = document.getElementById('retakeBtn');

cardImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    cardPreviewImg.src = event.target.result;
    snapDropArea.style.display = 'none';
    previewContainer.style.display = 'block';
  };
  reader.readAsDataURL(file);
});

retakeBtn.addEventListener('click', () => {
  cardImageInput.value = '';
  previewContainer.style.display = 'none';
  snapDropArea.style.display = 'block';
  cardImageInput.click();
});

/* =========================================================
   5. VALIDATE INPUTS WHEN USER CLICKS "COMPLETE DONATION"
   ========================================================= */
const form = document.getElementById('cardPaymentForm');
const statusMessage = document.getElementById('statusMessage');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  statusMessage.style.display = 'none';

  if (currentMode === 'manualPanel') {
    const name = document.getElementById('cardName').value.trim();
    const number = cardNumberInput.value.replace(/\s/g, '');
    const expiry = cardExpiryInput.value.trim();
    const cvv = document.getElementById('cardCvv').value.trim();

    if (!name || number.length < 13 || expiry.length < 5 || cvv.length < 3) {
      alert('Please enter valid cardholder name, card number, expiry date, and CVV.');
      return;
    }
  } else {
    const hasPhoto = cardImageInput.files && cardImageInput.files.length > 0;
    const snapCvv = document.getElementById('snapCvv').value.trim();

    if (!hasPhoto || snapCvv.length < 3) {
      alert('Please snap/upload a clear photo of your card and enter the 3-digit CVV.');
      return;
    }
  }

  statusMessage.textContent = `Thank you! Your ${formattedTotal} card payment details have been submitted.`;
  statusMessage.style.display = 'block';
});