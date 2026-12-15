import React, { useState } from 'react';
import { Terminal, ShieldCheck, X, Unplug, CheckCircle2, AlertCircle } from 'lucide-react';
import EquipmentSymbol from './EquipmentSymbol.jsx';
import { apiService } from '../services/api.js';

const HOST_PATTERN =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$|^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const CLI_USERNAME_PATTERN = /^[a-zA-Z0-9._-]{1,64}$/;
const ALLOWED_TRANSPORTS = new Set(['SSHv2', 'Local Agent', 'Serial Console']);

export default function SshBridgeModal({
  node,
  theme = 'dark',
  onClose,
  onSaveConnection,
  onDisconnect
}) {
  const isDark = theme === 'dark';

  const [hostIp, setHostIp] = useState(node?.sshConfig?.hostIp || '');
  const [port, setPort] = useState(String(node?.sshConfig?.port || '22'));
  const [transport, setTransport] = useState(
    node?.sshConfig?.transport || node?.sshConfig?.protocol || 'SSHv2'
  );
  const [username, setUsername] = useState(node?.sshConfig?.username || '');
  const [secret, setSecret] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!node) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanHost = hostIp.trim();
    const cleanPortStr = port.trim() || '22';
    const portNum = Number(cleanPortStr);
    const cleanUsername = username.trim();
    const cleanTransport = ALLOWED_TRANSPORTS.has(transport) ? transport : 'SSHv2';

    if (!HOST_PATTERN.test(cleanHost)) {
      setErrorMsg('Enter a valid IPv4 address (e.g., 192.168.56.101) or hostname.');
      return;
    }

    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      setErrorMsg('Port must be a valid integer between 1 and 65535.');
      return;
    }

    if (!CLI_USERNAME_PATTERN.test(cleanUsername)) {
      setErrorMsg(
        'CLI username must be 1–64 characters using only letters, numbers, dots, hyphens, or underscores.'
      );
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await apiService.connectDeviceCli(node.id, {
        hostIp: cleanHost,
        port: portNum,
        transport: cleanTransport,
        username: cleanUsername,
        ...(secret ? { secret } : {})
      });

      // Immediately clear sensitive passphrase from memory; never store in UI state
      setSecret('');

      onSaveConnection(node.id, {
        hostIp: cleanHost,
        port: String(portNum),
        transport: cleanTransport,
        protocol: cleanTransport,
        username: cleanUsername
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to bind local CLI bridge to API.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDisconnectClick = async () => {
    if (isSubmitting) return;
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await apiService.disconnectDeviceCli(node.id);
      setSecret('');
      onDisconnect(node.id);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to disconnect CLI bridge.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-colors ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <EquipmentSymbol type={node.type} size="sm" connected={node.cliConnected} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">{node.label}</h3>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    node.cliConnected
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {node.cliConnected ? 'Connected to API' : 'Not Connected'}
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Local CLI Bridge &amp; API Session Parameters
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors ${
              isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'
            }`}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              isDark
                ? 'bg-slate-950/80 border-slate-800 text-slate-300'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <Terminal className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Bind this topology node to a local management address so your local CLI agent can
              sync live link state with the API. Until linked, connector wires attached to this
              device remain red.
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">
                Local Management IP / Host
              </label>
              <input
                type="text"
                maxLength={253}
                disabled={isSubmitting}
                value={hostIp}
                onChange={(e) => setHostIp(e.target.value)}
                placeholder="192.168.56.101"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Port</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                disabled={isSubmitting}
                value={port}
                onChange={(e) => setPort(e.target.value)}
                placeholder="22"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Bridge Protocol</label>
              <select
                disabled={isSubmitting}
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100'
                    : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                <option value="SSHv2">SSHv2 (Direct Shell)</option>
                <option value="Local Agent">Local Collector Tunnel</option>
                <option value="Serial Console">Local Console Bridge</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">CLI Username</label>
              <input
                type="text"
                maxLength={64}
                disabled={isSubmitting}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="netadmin"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Session Secret / Key Passphrase
            </label>
            <input
              type="password"
              autoComplete="off"
              maxLength={256}
              disabled={isSubmitting}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder={
                node.cliConnected
                  ? 'Leave blank to keep existing session secret'
                  : 'Enter local CLI credential'
              }
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder:text-slate-600'
                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          <div
            className={`flex items-center gap-2 text-xs ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Credentials are never stored in browser storage and stay scoped to your active session.</span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {node.cliConnected ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDisconnectClick}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 disabled:opacity-50 transition-colors"
              >
                <Unplug className="w-4 h-4" />
                Disconnect CLI
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                  isDark
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition-colors shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSubmitting
                  ? 'Linking...'
                  : node.cliConnected
                  ? 'Update CLI Link'
                  : 'Connect CLI to API'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}