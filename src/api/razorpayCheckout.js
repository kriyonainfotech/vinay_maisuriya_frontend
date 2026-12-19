import { apiRequest } from './client';
import checkoutLogo from '../assets/vm-checkout.png?inline';

let scriptLoad;
const bookingAttempts = new Map();

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!scriptLoad) {
    scriptLoad = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        scriptLoad = undefined;
        reject(new Error('Unable to load Razorpay. Submit again to retry checkout.'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptLoad;
}

async function openCheckout(order, booking) {
  await loadCheckout();
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: order.key,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Dr. Vinay Maisuriya',
      image: checkoutLogo,
      description: 'Test payment for ' + booking.serviceType,
      prefill: { name: booking.clientName, email: booking.clientEmail, contact: booking.clientPhone },
      handler: resolve,
      modal: {
        ondismiss: () => reject(new Error('Test checkout closed. Submit the same booking to continue payment.')),
      },
    });
    checkout.open();
  });
}

export async function submitAppointment(booking) {
  const bookingKey = JSON.stringify(booking);
  let attempt = bookingAttempts.get(bookingKey);
  if (!attempt) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    attempt = { id: Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('') };
    bookingAttempts.set(bookingKey, attempt);
  }

  if (!attempt.order) {
    const response = await apiRequest('/appointments', {
      method: 'POST',
      body: JSON.stringify({ ...booking, checkoutAttempt: attempt.id }),
    });
    if (!response.data?.orderId) {
      bookingAttempts.delete(bookingKey);
      return response;
    }
    attempt.order = response.data;
  }

  if (!attempt.payment) attempt.payment = await openCheckout(attempt.order, booking);
  const request = {
    method: 'POST',
    body: JSON.stringify({ ...attempt.payment, appointmentId: attempt.order.appointmentId }),
  };
  for (let retry = 0; ; retry += 1) {
    try {
      const response = await apiRequest('/appointments/verify-payment', request);
      bookingAttempts.delete(bookingKey);
      return response;
    } catch (error) {
      if (error.status !== 425 || retry === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
  }
}
