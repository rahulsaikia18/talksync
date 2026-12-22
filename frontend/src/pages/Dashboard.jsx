import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Video,
  Keyboard,
  Clock,
  Calendar,
  Globe,
  ArrowRight,
  Users,
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import RevealOnScroll from '../components/common/RevealOnScroll';
import { DashboardCallSvg } from '../components/common/Illustrations';
import { useAuth } from '../context/AuthContext';
import { meetingService } from '../services/meetingService';
import { extractMeetingId, formatDate, formatHumanDuration } from '../utils/formatters';
import { getLanguageName } from '../utils/languages';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [meetings, setMeetings] = useState([]);
  const [stats, setStats] = useState({ totalMeetings: 0, totalDuration: 0 });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [joinInput, setJoinInput] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await meetingService.getHistory();
        setMeetings(res.data.meetings || []);
        setStats(res.data.stats || { totalMeetings: 0, totalDuration: 0 });
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleCreateMeeting = async () => {
    setCreating(true);
    try {
      const res = await meetingService.createMeeting({});
      const meetingId = res.data.meeting.meetingId;
      toast.success('Meeting room created!');
      navigate(`/meeting/${meetingId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const id = extractMeetingId(joinInput);
    if (!id) {
      toast.error('Enter a meeting code or link');
      return;
    }
    navigate(`/meeting/${id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Google Meet style 2-column Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <RevealOnScroll direction="left" className="lg:col-span-6 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-normal text-slate-900 tracking-tight leading-[1.18]">
              Video calls and meetings with live AI translation
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Welcome, <span className="font-medium text-slate-900">{user?.name}</span>. Speak
              naturally in your language while your partner hears you in theirs.
            </p>

            {/* Meet-style inline New Meeting + Enter Code bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleCreateMeeting}
                disabled={creating}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm transition-colors disabled:opacity-60 shrink-0"
              >
                <Video className="h-4 w-4" />
                {creating ? 'Creating...' : 'New meeting'}
              </button>

              <form onSubmit={handleJoinSubmit} className="flex items-center gap-2 flex-1">
                <div className="relative flex-1">
                  <Keyboard className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value)}
                    placeholder="Enter a code or link"
                    className="w-full pl-10 pr-3.5 py-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!joinInput.trim()}
                  className="px-4 py-3 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:text-slate-400 disabled:hover:bg-transparent transition-colors"
                >
                  Join
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-6 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-blue-600" /> 1-on-1 rooms (max 2)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-blue-600" /> Default:{' '}
                <strong className="text-slate-700">{getLanguageName(user?.defaultLanguage)}</strong>
              </span>
            </div>
          </RevealOnScroll>

          {/* Right Summary Card */}
          <RevealOnScroll direction="right" delay={100} className="lg:col-span-6">
            <div className="rounded-2xl border border-[#dadce0] bg-[#f1f3f4] p-6 sm:p-8 space-y-5">
              <DashboardCallSvg />
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Total Meetings</span>
                    <Calendar className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {stats.totalMeetings}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Total Duration</span>
                    <Clock className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {formatHumanDuration(stats.totalDuration)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm pt-2">
                <Link to="/settings" className="text-blue-600 font-medium hover:underline">
                  Configure AI Voice & Language →
                </Link>
                <Link to="/profile" className="text-slate-600 font-medium hover:underline">
                  Profile
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* Recent Meetings */}
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-slate-900">Recent meetings</h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} />
          ) : meetings.length === 0 ? (
            <EmptyState
              icon={Video}
              title="No meetings yet"
              description="Click New meeting above to start a 1-on-1 translated video call."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {meetings.slice(0, 6).map((m) => (
                <div
                  key={m._id}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {m.meetingId}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          m.status === 'ended'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium text-slate-900">{m.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(m.startTime)} • {formatHumanDuration(m.duration)}
                    </p>
                  </div>
                  {m.status !== 'ended' && (
                    <Link
                      to={`/meeting/${m.meetingId}`}
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Rejoin →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
