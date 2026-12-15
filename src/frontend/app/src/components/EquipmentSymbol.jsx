import React from 'react';

export const EQUIPMENT_CATALOG = [
  {
    type: 'router',
    label: 'Router',
    defaultPrefix: 'RTR',
    role: 'Layer 3 Packet Routing',
    subtitle: 'Layer 3 Routing & Gateway'
  },
  {
    type: 'switch',
    label: 'Switch',
    defaultPrefix: 'SW',
    role: 'Layer 2 / Layer 3 Switching',
    subtitle: 'VLAN & Trunk Switching'
  },
  {
    type: 'firewall',
    label: 'Firewall',
    defaultPrefix: 'FW',
    role: 'Security Zone Enforcement',
    subtitle: 'Perimeter & Policy Filtering'
  },
  {
    type: 'ap',
    label: 'AP',
    defaultPrefix: 'AP',
    role: 'Wireless Access Point',
    subtitle: 'Radio Edge & Client Access'
  },
  {
    type: 'wac',
    label: 'WAC',
    defaultPrefix: 'WAC',
    role: 'Wireless Access Controller',
    subtitle: 'Central Radio Management'
  },
  {
    type: 'endpoint',
    label: 'Endpoint',
    defaultPrefix: 'HOST',
    role: 'Compute or Terminal Node',
    subtitle: 'Server, Workstation or Test Host'
  },
  {
    type: 'cloud',
    label: 'Cloud / Edge',
    defaultPrefix: 'EDGE',
    role: 'Upstream Network Boundary',
    subtitle: 'WAN / External Transit Segment'
  }
];

export default function EquipmentSymbol({ type, size = 'md', connected = false }) {
  const dim = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';
  const strokeColor = connected ? '#34d399' : '#94a3b8';
  const accentColor = connected ? '#10b981' : '#f59e0b';

  switch (type) {
    case 'router':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <circle cx="24" cy="24" r="18" stroke={strokeColor} strokeWidth="2.6" />
          <path d="M16 18L24 12L32 18" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 30L24 36L16 30" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="24" y1="12" x2="24" y2="21" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="27" x2="24" y2="36" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="12" y1="24" x2="20" y2="24" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="28" y1="24" x2="36" y2="24" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'switch':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <rect x="7" y="11" width="34" height="26" rx="5" stroke={strokeColor} strokeWidth="2.6" />
          <path d="M14 19H33M33 19L29 15M33 19L29 23" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 29H15M15 29L19 25M15 29L19 33" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'firewall':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <rect x="8" y="10" width="32" height="28" rx="4" stroke={strokeColor} strokeWidth="2.6" />
          <line x1="8" y1="19" x2="40" y2="19" stroke={strokeColor} strokeWidth="2.2" />
          <line x1="8" y1="29" x2="40" y2="29" stroke={strokeColor} strokeWidth="2.2" />
          <line x1="20" y1="10" x2="20" y2="19" stroke={accentColor} strokeWidth="2.2" />
          <line x1="28" y1="19" x2="28" y2="29" stroke={accentColor} strokeWidth="2.2" />
          <line x1="20" y1="29" x2="20" y2="38" stroke={accentColor} strokeWidth="2.2" />
        </svg>
      );

    case 'ap':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <circle cx="24" cy="27" r="4.5" stroke={accentColor} strokeWidth="2.6" />
          <path d="M16 20C18.2 17.6 21 16.4 24 16.4C27 16.4 29.8 17.6 32 20" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M11 15C14.6 11.4 19.1 9.5 24 9.5C28.9 9.5 33.4 11.4 37 15" stroke={accentColor} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="31.5" x2="24" y2="39" stroke={strokeColor} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="17" y1="39" x2="31" y2="39" stroke={strokeColor} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'wac':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <rect x="7" y="13" width="34" height="22" rx="4" stroke={strokeColor} strokeWidth="2.6" />
          <circle cx="16" cy="24" r="3" fill={accentColor} />
          <path d="M24 27C25.6 25.4 27.6 24.5 29.8 24.5C32 24.5 34 25.4 35.6 27" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M21.5 23C23.8 20.7 26.7 19.5 29.8 19.5C32.9 19.5 35.8 20.7 38.1 23" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'endpoint':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <rect x="9" y="10" width="30" height="21" rx="3.5" stroke={strokeColor} strokeWidth="2.6" />
          <line x1="24" y1="31" x2="24" y2="38" stroke={strokeColor} strokeWidth="2.6" />
          <line x1="16" y1="38" x2="32" y2="38" stroke={accentColor} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="20.5" r="3" fill={accentColor} />
        </svg>
      );

    case 'cloud':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dim} aria-hidden="true">
          <path
            d="M14 34H35.5C39.642 34 43 30.642 43 26.5C43 22.589 40.006 19.378 36.184 19.031C34.998 14.494 30.877 11.143 25.964 11.143C20.79 11.143 16.494 14.866 15.596 19.782C15.102 19.624 14.576 19.536 14.029 19.536C10.304 19.536 7.286 22.554 7.286 26.279C7.286 30.543 10.324 34 14 34Z"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="3.2" fill={accentColor} />
        </svg>
      );
  }
}