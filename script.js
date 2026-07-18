const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  mainNav.classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => mainNav.classList.remove("open"));
});

document.getElementById("year").textContent = new Date().getFullYear();

const dateInput = document.getElementById("date");
const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
dateInput.min = today.toISOString().split("T")[0];

const payId = "+61 433 191 579";
const paymentModal = document.getElementById("paymentModal");
const closePaymentModal = document.getElementById("closePaymentModal");
const bookingReference = document.getElementById("bookingReference");
const emailBookingLink = document.getElementById("emailBookingLink");

async function copyPayId(button) {
  try {
    await navigator.clipboard.writeText(payId);
    const originalText = button.textContent;
    button.textContent = "Copied!";
    setTimeout(() => {
      button.textContent = originalText;
    }, 1800);
  } catch {
    alert("PayID: " + payId);
  }
}

document.getElementById("copyPayId").addEventListener("click", function () {
  copyPayId(this.querySelector("span"));
});

document.getElementById("modalCopyPayId").addEventListener("click", function () {
  copyPayId(this);
});

function createBookingReference(name) {
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8);
  const timestamp = Date.now().toString().slice(-6);
  return `RM-${cleanName || "CLIENT"}-${timestamp}`;
}

function openPaymentModal() {
  paymentModal.classList.add("show");
  paymentModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function hidePaymentModal() {
  paymentModal.classList.remove("show");
  paymentModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

closePaymentModal.addEventListener("click", hidePaymentModal);

paymentModal.addEventListener("click", event => {
  if (event.target === paymentModal) hidePaymentModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") hidePaymentModal();
});

document.getElementById("bookingForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const booking = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    topic: document.getElementById("topic").value,
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
    medium: document.getElementById("medium").value,
    message: document.getElementById("message").value.trim()
  };

  const reference = createBookingReference(booking.name);
  booking.reference = reference;
  localStorage.setItem("retroMubinPendingBooking", JSON.stringify(booking));

  bookingReference.textContent = reference;

  const subject = encodeURIComponent(`Paid Booking - ${booking.name} - ${booking.date}`);
  const body = encodeURIComponent(
`Hello Retro Mubin,

I have paid AUD $29 via PayID and would like to confirm my appointment.

Name: ${booking.name}
Email: ${booking.email}
Phone: ${booking.phone}
Consultation topic: ${booking.topic}
Preferred date: ${booking.date}
Preferred time: ${booking.time}
Preferred medium: ${booking.medium}
Payment reference: ${reference}

Short description:
${booking.message || "No description provided."}

Please confirm my appointment after verifying the payment.

Kind regards,
${booking.name}`
  );

  emailBookingLink.href =
    `mailto:bookings@retromubin.com?subject=${subject}&body=${body}`;

  openPaymentModal();
});
