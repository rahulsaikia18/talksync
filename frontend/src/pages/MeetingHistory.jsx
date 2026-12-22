import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Search, Trash2, Eye, History } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { meetingService } from '../services/meetingService';
import { formatDate, formatTime, formatHumanDuration } from '../utils/formatters';
import { getLanguageName } from '../utils/languages';

export default function MeetingHistory() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await meetingService.getHistory({ search, date, sort });
      setMeetings(res.data.meetings || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, date, sort]);

  useEffect(() => {
    const timer = setTimeout(loadHistory, 250);
    return () => clearTimeout(timer);
  }, [loadHistory]);

  const handleDelete = async (id) => {
    try {
      await meetingService.deleteHistory(id);
      setMeetings((prev) => prev.filter((m) => m._id !== id));
      toast.success('Removed from your meeting history.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Meeting History</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search, filter, and inspect your past 1-on-1 sessions.
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meeting ID or participant..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : meetings.length === 0 ? (
          <EmptyState
            icon={History}
            title="No matching meetings"
            description="Try clearing your filters or start a new meeting from the dashboard."
          />
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
              {meetings.map((m) => (
                <div
                  key={m._id}
                  className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {m.meetingId}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                      {m.status}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-slate-900">
                    {m.participants?.map((p) => p.name).join(', ') || '—'}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center justify-between">
                    <span>
                      {formatDate(m.startTime)} • {formatHumanDuration(m.duration)}
                    </span>
                    <div className="space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedMeeting(m)}
                        aria-label="View meeting details"
                        className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m._id)}
                        aria-label="Delete meeting history"
                        className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-slate-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Meeting ID</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Time</th>
                    <th className="px-5 py-3.5">Duration</th>
                    <th className="px-5 py-3.5">Participants</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {meetings.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-mono text-xs">{m.meetingId}</td>
                      <td className="px-5 py-4">{formatDate(m.startTime)}</td>
                      <td className="px-5 py-4 text-slate-500">
                        {formatTime(m.startTime)} — {m.endTime ? formatTime(m.endTime) : 'Ongoing'}
                      </td>
                      <td className="px-5 py-4">{formatHumanDuration(m.duration)}</td>
                      <td className="px-5 py-4">
                        {m.participants?.map((p) => p.name).join(', ') || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100">
                          {m.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedMeeting(m)}
                          aria-label="View meeting details"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(m._id)}
                          aria-label="Delete meeting history"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      <Modal
        isOpen={Boolean(selectedMeeting)}
        onClose={() => setSelectedMeeting(null)}
        title={`Meeting Details (${selectedMeeting?.meetingId || ''})`}
      >
        {selectedMeeting && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-500">Date</p>
                <p className="font-medium mt-0.5">{formatDate(selectedMeeting.startTime)}</p>
              </div>
              <div>
                <p className="text-slate-500">Duration</p>
                <p className="font-medium mt-0.5">
                  {formatHumanDuration(selectedMeeting.duration)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Start Time</p>
                <p className="font-medium mt-0.5">{formatTime(selectedMeeting.startTime)}</p>
              </div>
              <div>
                <p className="text-slate-500">End Time</p>
                <p className="font-medium mt-0.5">
                  {selectedMeeting.endTime ? formatTime(selectedMeeting.endTime) : 'Active'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Participants</p>
              <div className="space-y-2">
                {selectedMeeting.participants?.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between"
                  >
                    <span className="font-medium">{p.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {getLanguageName(p.speakingLanguage)} → {getLanguageName(p.listeningLanguage)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
