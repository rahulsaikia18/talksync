import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Video,
  Plus,
  LogIn,
  Clock,
  Calendar,
  Globe,
  User,
  Settings,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Modal from '../components/common/Modal';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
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

  const [joinOpen, setJoinOpen] = useState(false);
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
      toast.error('Please enter a valid meeting ID or link.');
      return;
    }
    setJoinOpen(false);
    navigate(`/meeting/${id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header & Primary Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Start a new 1-on-1 translated meeting or join with an invitation link.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCreateMeeting}
              disabled={creating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Creating...' : 'Create New Meeting'}
            </button>
            <button
              type="button"
              onClick={() => setJoinOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <LogIn className="h-4 w-4" />
              Join Meeting
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Total Meetings</span>
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalMeetings}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Total Meeting Duration</span>
              <Clock className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {formatHumanDuration(stats.totalDuration)}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Default Language</span>
              <Globe className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {getLanguageName(user?.defaultLanguage)}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Quick Access
            </span>
            <div className="mt-3 flex items-center gap-2">
              <Link
                to="/profile"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <User className="h-3.5 w-3.5" /> Profile
              </Link>
              <Link
                to="/settings"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Settings className="h-3.5 w-3.5" /> Settings
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Meetings */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Recent Meetings
            </h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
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
              description="Create your first 1-on-1 translated meeting room to get started."
              action={
                <button
                  type="button"
                  onClick={handleCreateMeeting}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                >
                  Create New Meeting
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {meetings.slice(0, 6).map((m) => (
                <div
                  key={m._id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {m.meetingId}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          m.status === 'ended'
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <h3 className="mt-3 font-semibold text-slate-900 dark:text-white text-sm">
                      {m.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(m.startTime)} • {formatHumanDuration(m.duration)}
                    </p>
                  </div>
                  {m.status !== 'ended' && (
                    <Link
                      to={`/meeting/${m.meetingId}`}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Rejoin Room →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Modal isOpen={joinOpen} onClose={() => setJoinOpen(false)} title="Join a Meeting">
        <form onSubmit={handleJoinSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Meeting ID or Invitation Link
            </label>
            <input
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              placeholder="e.g. a1b-c2d-e3f or https://.../meeting/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setJoinOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Continue to Lobby
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
