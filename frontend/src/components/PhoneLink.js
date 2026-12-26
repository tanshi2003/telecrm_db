import { useEffect } from 'react';
import io from 'socket.io-client';
import { BASE_URL } from '../config/api';
import { isApp, openPhoneDialer } from '../utils/callUtils';

// Runs only inside the TeleCRM phone app: opens the dialer when Call is clicked on the PC.
const PhoneLink = () => {
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!isApp() || !token) return undefined;
    const socket = io(BASE_URL, { auth: { token, device: 'phone' } });
    socket.on('dial', ({ number }) => openPhoneDialer(number));
    return () => socket.disconnect();
  }, []);

  return null;
};

export default PhoneLink;
