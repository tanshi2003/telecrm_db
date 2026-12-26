import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { accountKey, getAccounts, isExpired, openAccount, removeAccount, roleName } from '../utils/accounts';

const initials = (name = '') => name.split(' ').filter(Boolean).map((word) => word[0]).join('').toUpperCase().slice(0, 2) || 'U';

// The accounts saved on this device. Used in the account window and on the login page.
const AccountList = ({ currentKey, onDone }) => {
  const [accounts, setAccounts] = useState(getAccounts);
  const navigate = useNavigate();

  const choose = (account) => {
    if (accountKey(account) === currentKey && !isExpired(account)) onDone?.(account);
    else if (isExpired(account)) {
      onDone?.();
      navigate('/login', { state: { email: account.user.email, role: account.role } });
    } else openAccount(account);
  };

  const remove = (account) => { removeAccount(accountKey(account)); setAccounts(getAccounts()); };

  return (
    <ul className="account-list">
      {accounts.map((account) => {
        const key = accountKey(account);
        const isCurrent = key === currentKey;
        return (
          <li key={key} className={isCurrent ? 'is-current' : ''}>
            <button type="button" className="account-choice" onClick={() => choose(account)} aria-current={isCurrent || undefined}>
              <span className="account-avatar" aria-hidden="true">{initials(account.user.name)}</span>
              <span className="account-text">
                <strong>{account.user.name || account.user.email}</strong>
                <small>{roleName(account.role)}{account.user.email ? `, ${account.user.email}` : ''}</small>
              </span>
              {isExpired(account) ? <em>Log in again</em> : isCurrent && <Check size={18} aria-label="Current account" />}
            </button>
            {!isCurrent && (
              <button type="button" className="account-remove" onClick={() => remove(account)} aria-label={`Remove ${account.user.name || account.user.email} from this device`}><X size={16} /></button>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default AccountList;
