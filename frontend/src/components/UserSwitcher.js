import React, { useContext, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserPlus, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { accountKey } from '../utils/accounts';
import AccountList from './AccountList';

// Opens from the logout button: switch account, add one, or log out.
const UserSwitcher = ({ onClose }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); opener?.focus?.(); };
  }, [onClose]);

  const addAccount = () => { onClose(); navigate('/login', { state: { adding: true } }); };
  const leave = () => { onClose(); logout(); navigate('/login'); };

  return createPortal(
    <div className="account-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <header>
          <h2 id="account-title">Accounts</h2>
          <button type="button" ref={closeRef} onClick={onClose} aria-label="Close" className="account-remove"><X size={18} /></button>
        </header>
        <AccountList currentKey={accountKey({ role: user?.role, user })} onDone={onClose} />
        <button type="button" className="account-action" onClick={addAccount}><UserPlus size={18} /> Add account</button>
        <button type="button" className="account-action is-logout" onClick={leave}><LogOut size={18} /> Log out{user?.name ? ` ${user.name}` : ''}</button>
      </div>
    </div>,
    document.body
  );
};

export default UserSwitcher;
