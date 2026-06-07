import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import { CheckCircle2, AlertTriangle, ShieldAlert, Info, X } from 'lucide-react';

export const TameNotification = () => {
  const { notifications } = useSecurity();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full px-4 sm:px-0">
      {notifications.map((notif) => {
        let bgColor = 'bg-slate-900/90 border-slate-700/80 text-slate-100';
        let Icon = Info;
        let iconColor = 'text-blue-400';

        if (notif.type === 'success') {
          bgColor = 'bg-emerald-950/90 border-emerald-800/80 text-emerald-100';
          Icon = CheckCircle2;
          iconColor = 'text-emerald-400';
        } else if (notif.type === 'error') {
          bgColor = 'bg-red-950/90 border-red-900/80 text-red-100';
          Icon = ShieldAlert;
          iconColor = 'text-red-400';
        } else if (notif.type === 'warning') {
          bgColor = 'bg-amber-950/90 border-amber-900/80 text-amber-100';
          Icon = AlertTriangle;
          iconColor = 'text-amber-400';
        }

        return (
          <div
            key={notif.id}
            className={`flex items-start gap-3 p-4 rounded-xl border glassmorphism shadow-2xl animate-slide-up ${bgColor} overflow-hidden relative`}
          >
            <div className="mt-0.5">
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-sm leading-5">{notif.message}</h4>
              {notif.description && (
                <p className="text-xs mt-1 text-gray-300 font-medium leading-relaxed">{notif.description}</p>
              )}
            </div>
            <span className="text-[10px] text-gray-400 select-none">{notif.timestamp}</span>
            
            {/* Accent colored left border */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${
              notif.type === 'success' ? 'bg-emerald-500' :
              notif.type === 'error' ? 'bg-red-500' :
              notif.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
            }`} />
          </div>
        );
      })}
    </div>
  );
};

export default TameNotification;
