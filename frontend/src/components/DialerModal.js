import React, { useRef, useState } from 'react';
import { FaCopy, FaPhone, FaTimes } from 'react-icons/fa';
import { QRCodeSVG } from 'qrcode.react';
import { canDial, dialOnPhone, isApp, openPhoneDialer, recordCall, recordResult, toDialNumber } from '../utils/callUtils';

const results = [
  { label: 'Interested', status: 'completed', disposition: 'interested' },
  { label: 'Not interested', status: 'completed', disposition: 'not-interested' },
  { label: 'Talked', status: 'completed', disposition: 'completed' },
  { label: 'No answer', status: 'no-answer', disposition: 'no-answer' },
  { label: 'Busy', status: 'busy', disposition: 'busy' },
];

const DialerModal = ({ leads = [], initialLead = null, onClose }) => {
  const [lead, setLead] = useState(initialLead);
  const [number, setNumber] = useState(initialLead?.phone_no || '');
  const [search, setSearch] = useState('');
  const [calling, setCalling] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [phoneState, setPhoneState] = useState('');
  const savedCall = useRef(null);
  // A PC browser in phone preview mode looks like a phone, so the user can switch to their real phone.
  const [useOtherPhone, setUseOtherPhone] = useState(false);
  const onPhone = canDial() && !useOtherPhone;
  const dial = toDialNumber(number);

  const typeNumber = (value) => { setNumber(value.replace(/[^\d+*#]/g, '')); setLead(null); };
  const term = search.trim().toLowerCase();
  const matches = leads.filter((item) => item.phone_no && (!term
    || item.name?.toLowerCase().includes(term) || String(item.phone_no).includes(term)));

  const sendToPhone = async () => {
    setPhoneState('sending');
    try { setPhoneState((await dialOnPhone(dial)) ? 'sent' : 'none'); }
    catch { setPhoneState('none'); }
  };

  const startCall = () => {
    setMessage('');
    setCalling(true);
    // Dial first: saving the call must never block or delay it.
    if (onPhone) {
      if (lead) {
        savedCall.current = recordCall(dial, lead.id);
        savedCall.current.catch(() => {});
      }
      openPhoneDialer(dial);
    } else sendToPhone();
  };

  const saveResult = async (result) => {
    setSaving(true);
    setMessage('');
    try {
      let id = null;
      if (savedCall.current) id = await savedCall.current.catch(() => null);
      if (!id) {
        savedCall.current = recordCall(dial, lead.id);
        id = await savedCall.current;
      }
      await recordResult(id, result);
      onClose();
    } catch (error) {
      setMessage(error.response ? 'The server could not save this call. Try again in a minute.' : 'The result was not saved. Check your internet and try again.');
      setSaving(false);
    }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(dial); setMessage('Number copied.'); }
    catch { setMessage(`Copy this number: ${dial}`); }
  };

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:w-80" role="dialog" aria-label="Call a lead">
      <div className="bg-white rounded-lg p-4 shadow-lg border border-gray-200 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 100px)' }}>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base font-semibold text-gray-800">{lead ? `Call ${lead.name}` : 'Call'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 text-gray-500 hover:text-gray-800"><FaTimes /></button>
        </div>

        {!calling ? (
          <>
            <input type="tel" value={number} onChange={(event) => typeNumber(event.target.value)} placeholder="Enter number" aria-label="Phone number"
              className="w-full p-3 mb-3 text-lg border border-gray-300 rounded" />
            <button type="button" onClick={startCall} disabled={dial.replace(/\D/g, '').length < 3}
              className="w-full p-3 mb-3 flex items-center justify-center gap-2 font-semibold text-white rounded bg-green-600 hover:bg-green-700 disabled:bg-gray-300">
              <FaPhone /> Call
            </button>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your leads" aria-label="Search your leads"
              className="w-full p-2 mb-1 text-sm border border-gray-200 rounded" />
            <div className="max-h-48 overflow-y-auto">
              {matches.map((item) => (
                <button type="button" key={item.id} onClick={() => { setLead(item); setNumber(String(item.phone_no)); }}
                  className={`w-full p-2 text-left text-sm rounded hover:bg-gray-100 ${lead?.id === item.id ? 'bg-blue-50' : ''}`}>
                  <span className="block font-medium text-gray-800">{item.name}</span>
                  <span className="text-gray-600">{item.phone_no}</span>
                </button>
              ))}
              {matches.length === 0 && <p className="py-3 text-sm text-center text-gray-500">No leads found</p>}
            </div>
          </>
        ) : (
          <>
            {onPhone ? (<>
              <button type="button" onClick={() => openPhoneDialer(dial)} className="w-full p-3 mb-3 font-semibold text-green-700 bg-green-50 rounded">
                Open dialer for {dial}
              </button>
              {!isApp() && (
                <button type="button" onClick={() => { setUseOtherPhone(true); sendToPhone(); }} className="w-full mb-3 text-sm font-medium text-blue-700 underline">
                  Dialer did not open? Send to my phone
                </button>
              )}
              </>) : (
              <div className="mb-3 text-center">
                {phoneState === 'sending' && <p className="py-6 text-sm text-gray-600" role="status">Sending to your phone…</p>}
                {phoneState === 'sent' && (
                  <div className="p-4 text-green-800 rounded bg-green-50" role="status">
                    <p className="font-semibold">Check your phone</p>
                    <p className="mt-1 text-sm">{dial} is ready in the dialer. Press call there.</p>
                    <button type="button" onClick={sendToPhone} className="mt-3 text-sm font-medium underline">Send again</button>
                  </div>
                )}
                {phoneState === 'none' && (<>
                <p className="mb-3 text-sm text-gray-600">Open the TeleCRM app on your phone and <button type="button" onClick={sendToPhone} className="font-medium text-blue-700 underline">try again</button>, or scan this with your phone's camera to call {dial}</p>
                <QRCodeSVG value={`tel:${dial}`} size={168} marginSize={2} className="mx-auto" title={`Call ${dial}`} />
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-3 whitespace-nowrap text-sm font-medium text-blue-700">
                  <button type="button" onClick={copy} className="flex items-center gap-1"><FaCopy /> Copy number</button>
                  <a href={`tel:${dial}`}>Use an app on this PC</a>
                </div>
                </>)}
              </div>
            )}

            {lead ? (
              <>
                <p className="mb-2 text-sm font-medium text-gray-700">How did it go?</p>
                <div className="grid grid-cols-2 gap-2">
                  {results.map((result) => (
                    <button type="button" key={result.label} disabled={saving} onClick={() => saveResult(result)}
                      className="p-2 text-sm text-gray-800 border border-gray-300 rounded hover:border-blue-600 disabled:opacity-50">{result.label}</button>
                  ))}
                </div>
              </>
            ) : <p className="text-sm text-gray-500">This number is not one of your leads, so the call is not saved.</p>}
            <button type="button" onClick={() => { setCalling(false); savedCall.current = null; }} className="w-full mt-3 p-2 text-sm text-gray-600">Back</button>
          </>
        )}
        {message && <p className="mt-2 text-sm text-red-700" role="status">{message}</p>}
      </div>
    </div>
  );
};

export default DialerModal;
