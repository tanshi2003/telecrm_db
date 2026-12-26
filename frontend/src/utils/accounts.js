// Accounts used on this device, so people can switch without typing the password each time.
const KEY = 'savedAccounts';

export const dashboardPath = (role) => ({
  admin: '/admin',
  manager: '/manager-dashboard',
  caller: '/caller-dashboard',
  field_employee: '/field_employee-dashboard',
}[role?.toLowerCase()] || '/landingpage');

export const roleName = (role = '') => role.split('_').filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase()).join(' ');

// Admins and users are separate tables, so an id alone is not unique.
export const accountKey = ({ role, user }) => `${role}:${user?.id}`;

export const getAccounts = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter((item) => item?.token && item.role && item.user) : [];
  } catch { return []; }
};

const setAccounts = (list) => localStorage.setItem(KEY, JSON.stringify(list));

export const saveAccount = (account) => {
  const list = getAccounts();
  const index = list.findIndex((item) => accountKey(item) === accountKey(account));
  if (index >= 0) list[index] = account; else list.push(account);
  setAccounts(list);
};

export const removeAccount = (key) => setAccounts(getAccounts().filter((item) => accountKey(item) !== key));

export const isExpired = ({ token }) => {
  try {
    const { exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return Boolean(exp) && exp * 1000 <= Date.now();
  } catch { return true; }
};

// Reloads so every page, call connection and timer starts fresh for the new account.
export const openAccount = ({ token, role, user }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('role', role);
  localStorage.setItem('user', JSON.stringify(user));
  window.location.hash = `#${dashboardPath(role)}`;
  window.location.reload();
};
