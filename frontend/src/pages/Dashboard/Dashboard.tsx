import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  PiChartLineUpBold,
  PiChatsBold,
  PiCheckCircleBold,
  PiClockBold,
  PiFileBold,
  PiLightningBold,
  PiPlusBold,
  PiRobotBold,
  PiWarningBold,
} from "react-icons/pi";
import { useAuthStore } from "../../store/authStore";
import { errorMessage, getOverview, parseUtc } from "../../api/admin/admin";
import type { Overview } from "../../api/admin/admin";

const heading = "text-lg font-semibold text-gray-900 dark:text-white";
const empty = "py-4 text-sm text-gray-500 dark:text-gray-400";
const action =
  "flex items-center gap-2 rounded-lg bg-brand-500 px-3 py-2 text-sm font-medium text-white hover:bg-brand-600";

const Card = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    {children}
  </motion.div>
);

const StatCard = ({ icon: Icon, label, value }: { icon: IconType; label: string; value: string }) => (
  <Card>
    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/10">
      <Icon className="h-6 w-6 text-brand-600 dark:text-brand-400" />
    </div>
    <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{label}</p>
  </Card>
);

// Whoever creates a workspace is its admin, so this is all a new account needs.
const AdminSetup = () => (
  <Card>
    <h3 className={heading}>Set up your chatbot</h3>
    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
      You are the admin of every workspace you create.
    </p>
    <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-gray-700 dark:text-gray-300">
      {[
        ["/workspaces", "Create a workspace", "for your college or company."],
        ["/knowledge-base", "Add knowledge", "from PDFs, links or notices."],
        ["/integration", "Create a widget", "and paste its code into your website."],
        ["/admin/inbox", "Answer in Human Inbox", "when the bot can't."],
      ].map(([path, action, rest]) => (
        <li key={path}>
          <Link to={path} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            {action}
          </Link>{" "}
          {rest}
        </li>
      ))}
    </ol>
  </Card>
);

const FrequentQuestions = ({ questions }: { questions: Overview["top_questions"] }) => (
  <Card>
    <div className="mb-4 flex items-center justify-between">
      <h3 className={heading}>Most Asked Questions</h3>
      <PiChartLineUpBold className="h-5 w-5 text-gray-400" />
    </div>
    {questions.length === 0 && <p className={empty}>No questions asked yet.</p>}
    <div className="space-y-3">
      {questions.map((question, index) => (
        <div
          key={question.question}
          className="flex items-start gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800"
        >
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            {index + 1}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium text-gray-900 dark:text-white">{question.question}</p>
            <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
              Asked {question.times_asked}x • {question.language}
            </p>
          </div>
        </div>
      ))}
    </div>
    {questions.length > 0 && (
      <Link to="/admin/questions" className="mt-4 inline-block text-sm font-medium text-brand-500 hover:text-brand-600">
        View all
      </Link>
    )}
  </Card>
);

const HumanFallback = ({ waiting, count }: { waiting: Overview["waiting"]; count: number }) => (
  <Card>
    <div className="mb-4 flex items-center justify-between">
      <h3 className={heading}>Requires Human Support{count > 0 && ` (${count})`}</h3>
      <PiWarningBold className="h-5 w-5 text-orange-500" />
    </div>
    {waiting.length === 0 && <p className={empty}>No one is waiting for an answer.</p>}
    <div className="space-y-3">
      {waiting.map((item) => (
        <div
          key={item.log_id}
          className="flex items-start justify-between gap-2 rounded-lg border border-orange-100 bg-orange-50/50 p-3 dark:border-orange-900/50 dark:bg-orange-500/5"
        >
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium text-gray-900 dark:text-white">{item.question}</p>
            <p className="mt-2 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <PiClockBold className="h-3 w-3" />
              {formatDistanceToNow(parseUtc(item.last_asked_at), { addSuffix: true })}
              {item.times_asked > 1 && ` • asked ${item.times_asked}x`}
            </p>
          </div>
          <Link
            to="/admin/inbox"
            className="flex-shrink-0 rounded-md bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600"
          >
            Respond
          </Link>
        </div>
      ))}
    </div>
  </Card>
);

const LanguageDistribution = ({ languages }: { languages: Overview["languages"] }) => (
  <Card>
    <h3 className={`${heading} mb-4`}>Language Distribution</h3>
    {languages.length === 0 && <p className={empty}>No questions asked yet.</p>}
    <div className="space-y-4">
      {languages.map((language) => (
        <div key={language.name}>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">{language.name}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{language.percent}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${language.percent}%` }} />
          </div>
        </div>
      ))}
    </div>
  </Card>
);

const ResponseTimeChart = ({ days }: { days: Overview["response_time_by_day"] }) => {
  const slowest = Math.max(...days.map((day) => day.average_ms ?? 0));
  return (
    <Card>
      <h3 className={`${heading} mb-4`}>Avg Response Time, last 7 days (seconds)</h3>
      {slowest === 0 ? (
        <p className={empty}>No messages in the last 7 days.</p>
      ) : (
        <div className="flex h-48 justify-between gap-2">
          {days.map((day) => (
            <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {day.average_ms === null ? "–" : (day.average_ms / 1000).toFixed(1)}
              </span>
              <div className="flex w-full max-w-16 flex-1 items-end">
                <div
                  className="w-full rounded-t-md bg-brand-500 dark:bg-brand-400"
                  style={{ height: `${((day.average_ms ?? 0) / slowest) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400">{format(parseISO(day.date), "EEE")}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

const RecentSources = ({ sources }: { sources: Overview["recent_sources"] }) => (
  <Card>
    <div className="mb-4 flex items-center justify-between">
      <h3 className={heading}>Knowledge Base</h3>
      <Link to="/knowledge-base" className={action}>
        <PiPlusBold />
        Add Knowledge
      </Link>
    </div>
    {sources.length === 0 && <p className={empty}>Add a PDF, web link or text so the bot can answer questions.</p>}
    <div className="space-y-2">
      {sources.map((source) => (
        <div key={source.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
            <PiFileBold className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{source.title}</p>
            <p className="text-xs capitalize text-gray-500 dark:text-gray-400">
              {source.is_notice ? "Notice" : "Document"} • {source.status}
            </p>
          </div>
        </div>
      ))}
    </div>
  </Card>
);

const Widgets = ({ widgets }: { widgets: Overview["widgets"] }) => (
  <Card>
    <div className="mb-4 flex items-center justify-between">
      <h3 className={heading}>Chatbots</h3>
      <Link to="/integration" className={action}>
        <PiPlusBold />
        Create Bot
      </Link>
    </div>
    {widgets.length === 0 && <p className={empty}>Create a widget to put the chatbot on your website.</p>}
    <div className="grid gap-3">
      {widgets.map((widget) => (
        <div key={widget.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-4 dark:border-gray-800">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/10">
            <PiRobotBold className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{widget.name}</h4>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              {widget.messages.toLocaleString()} messages • {widget.is_active ? "Active" : "Inactive"}
            </p>
          </div>
        </div>
      ))}
    </div>
  </Card>
);

const percent = (value: number | null) => (value === null ? "–" : `${value}%`);

const Dashboard = () => {
  const workspace = useAuthStore((state) => state.currentWorkspace);
  const { data, isLoading, error } = useQuery({
    queryKey: ["overview", workspace?.id],
    queryFn: () => getOverview(workspace!.id),
    enabled: !!workspace,
    refetchInterval: 30000,
  });

  return (
    <main>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {workspace ? `${workspace.name} Dashboard` : "Dashboard"}
        </h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Monitor your chatbot performance and user interactions
        </p>
      </div>

      {!workspace && <AdminSetup />}
      {isLoading && <p className={empty}>Loading dashboard...</p>}
      {error && !data && <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(error)}</p>}

      {data && (
        <>
          <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={PiChatsBold} label="Conversations" value={data.conversations.toLocaleString()} />
            <StatCard icon={PiCheckCircleBold} label="Handled Without a Human" value={percent(data.answered_by_bot_percent)} />
            <StatCard icon={PiLightningBold} label="Answered From Cache" value={percent(data.from_cache_percent)} />
            <StatCard
              icon={PiClockBold}
              label="Avg Response Time"
              value={data.average_response_ms === null ? "–" : `${(data.average_response_ms / 1000).toFixed(1)}s`}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <ResponseTimeChart days={data.response_time_by_day} />
              <LanguageDistribution languages={data.languages} />
              <RecentSources sources={data.recent_sources} />
              <Widgets widgets={data.widgets} />
            </div>
            <div className="space-y-6">
              <HumanFallback waiting={data.waiting} count={data.waiting_count} />
              <FrequentQuestions questions={data.top_questions} />
            </div>
          </div>
        </>
      )}
    </main>
  );
};

export default Dashboard;
