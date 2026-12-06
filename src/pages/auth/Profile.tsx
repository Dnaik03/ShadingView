import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function Profile() {
  const { user, role } = useAuth();

  const fullName = user?.user_metadata?.full_name || 'ShadingView User';

  const profileDetails = [
    {
      label: 'Full Name',
      value: user?.user_metadata?.full_name || 'Not provided',
      icon: UserRound,
    },
    {
      label: 'Email Address',
      value: user?.email || 'Not available',
      icon: Mail,
    },
    {
      label: 'Account Role',
      value: role || 'User',
      icon: ShieldCheck,
    },
    {
      label: 'Joined On',
      value: user?.created_at
        ? new Date(user.created_at).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
        : 'Not available',
      icon: CalendarDays,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          View your ShadingView account information.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <UserRound size={30} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {fullName}
            </h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          {profileDetails.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-start gap-3">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                <Icon size={18} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}