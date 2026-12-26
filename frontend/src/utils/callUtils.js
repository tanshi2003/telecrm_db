import api from '../config/api';

// Turns a stored number into one a phone can dial. Ten-digit numbers are Indian numbers.
export const toDialNumber = (raw = '') => {
  const text = String(raw || '').trim();
  const digits = text.replace(/\D/g, '');
  if (!digits) return '';
  if (text.startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return digits;
};

export const isApp = () => Boolean(window.ReactNativeWebView);

// Only phones can place a call themselves; computers show a QR code instead.
export const canDial = () => isApp() || /android|iphone|ipad|mobile/i.test(navigator.userAgent);

// In a browser and in the TeleCRM app, a tel: link hands the number to the phone's own dialer.
export const openPhoneDialer = (number) => { window.location.href = `tel:${number}`; };

// Saves the call and returns its id, so the result can be added after hanging up.
export const recordCall = async (number, leadId) => {
  const { data } = await api.post('/calls/initiate', { to: number, leadId });
  return data.callId;
};

export const recordResult = (callId, { status, disposition }) => api.put(`/calls/${callId}/status`, { status, disposition });

// Asks the TeleCRM app on the user's phone to open its dialer. Returns false when the app is not open.
export const dialOnPhone = async (number) => {
  const { data } = await api.post('/calls/dial', { number });
  return data.sent;
};

// All calls saved by the signed-in user, and how many leads they spoke to today.
export const getCallSummary = async () => {
  const { data } = await api.get('/calls/my-summary');
  return { totalCalls: data.data.total_calls, contactedToday: data.data.contacted_today };
};
